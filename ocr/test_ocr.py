"""Unit tests for Hortiplanner OCR preprocessing, row grouping, and HTTP streaming."""

from __future__ import annotations

import io
import json
import threading
import unittest
import urllib.error
import urllib.request
from types import SimpleNamespace
from typing import Any

import numpy as np
from PIL import Image

from recognise import clean_text, detect_content_type, extract_page_rows, recognise_document, words_to_rows
from rectify import downscale, prepare_photo, rectify
from server import MAX_UPLOAD_BYTES, OcrHttpServer


class _StubEngine:
    def __init__(self, txts: list[str], boxes: list[list[list[float]]], word_results: list[Any] | None = None):
        self._txts = txts
        self._boxes = boxes
        self._word_results = word_results

    def __call__(self, _image: np.ndarray, return_word_box: bool = True) -> Any:
        assert return_word_box is True
        return SimpleNamespace(txts=self._txts, boxes=self._boxes, word_results=self._word_results)


def _png_bytes(width: int = 200, height: int = 300, color: tuple[int, int, int] = (255, 255, 255)) -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", (width, height), color).save(buf, format="PNG")
    return buf.getvalue()


class OcrUnitTests(unittest.TestCase):
    def test_detect_content_type(self) -> None:
        self.assertEqual(detect_content_type(b"%PDF-1.7\n"), "application/pdf")
        self.assertEqual(detect_content_type(b"\xff\xd8\xff\xe0"), "image/jpeg")
        self.assertEqual(detect_content_type(_png_bytes()), "image/png")
        self.assertEqual(detect_content_type(b"RIFF\x00\x00\x00\x00WEBP"), "image/webp")
        self.assertIsNone(detect_content_type(b"hello world"))

    def test_clean_text_normalises_punctuation(self) -> None:
        self.assertEqual(clean_text(" \u201cOak\u2013ridge\u201d\u00a0Ltd\u00ad "), '"Oak-ridge" Ltd-')

    def test_words_to_rows_orders_top_to_bottom_and_left_to_right(self) -> None:
        rows = words_to_rows(
            [
                {"text": "Total", "left": 200.0, "right": 240.0, "bottom": 100.0, "size": 10.0},
                {"text": "Qty", "left": 50.0, "right": 70.0, "bottom": 700.0, "size": 10.0},
                {"text": "Item", "left": 10.0, "right": 40.0, "bottom": 701.0, "size": 10.0},
                {"text": "£12.00", "left": 260.0, "right": 300.0, "bottom": 101.0, "size": 10.0},
            ],
            page_number=1,
        )
        self.assertEqual(len(rows), 2)
        self.assertEqual([w["text"] for w in rows[0]["words"]], ["Item", "Qty"])
        self.assertEqual([w["text"] for w in rows[1]["words"]], ["Total", "£12.00"])

    def test_downscale_preserves_small_images_and_caps_large_ones(self) -> None:
        small = np.zeros((400, 300, 3), dtype=np.uint8)
        self.assertEqual(downscale(small, max_long_edge=1750).shape, (400, 300, 3))

        large = np.zeros((3500, 2400, 3), dtype=np.uint8)
        resized = downscale(large, max_long_edge=1750)
        self.assertEqual(max(resized.shape[:2]), 1750)
        self.assertEqual(resized.shape[1], 1200)

    def test_prepare_photo_applies_exif_orientation(self) -> None:
        img = Image.new("RGB", (400, 200), (240, 240, 240))
        exif = img.getexif()
        exif[0x0112] = 6  # Rotate 90 CW -> 200x400 portrait
        buf = io.BytesIO()
        img.save(buf, format="JPEG", exif=exif)

        prepared = prepare_photo(buf.getvalue())
        self.assertEqual(prepared.shape[0], 400)
        self.assertEqual(prepared.shape[1], 200)

    def test_rectify_leaves_flat_page_untouched(self) -> None:
        flat = np.full((300, 200, 3), 255, dtype=np.uint8)
        out = rectify(flat)
        self.assertEqual(out.shape, flat.shape)

    def test_extract_page_rows_converts_quads_to_points(self) -> None:
        engine = _StubEngine(
            txts=["Qty", "10"],
            boxes=[
                [[10, 100], [50, 100], [50, 120], [10, 120]],
                [[10, 200], [40, 200], [40, 220], [10, 220]],
            ],
        )
        image = np.full((842, 595, 3), 255, dtype=np.uint8)
        rows = extract_page_rows(engine, image, page_number=1, page_height_pt=842.0)
        self.assertEqual(len(rows), 2)
        self.assertEqual(rows[0]["words"][0]["text"], "Qty")
        self.assertAlmostEqual(rows[0]["y"], 722.0)
        self.assertEqual(rows[1]["words"][0]["text"], "10")
        self.assertAlmostEqual(rows[1]["y"], 622.0)

    def test_http_server_health_ocr_and_validation(self) -> None:
        engine = _StubEngine(
            txts=["Invoice INV-42"],
            boxes=[[[20, 40], [160, 40], [160, 60], [20, 60]]],
            word_results=[
                [
                    ("Invoice", 0.99, [[20, 40], [90, 40], [90, 60], [20, 60]]),
                    ("INV-42", 0.99, [[100, 40], [160, 40], [160, 60], [100, 60]]),
                ]
            ],
        )
        server = OcrHttpServer(("127.0.0.1", 0), engine)
        port = server.server_address[1]
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{port}/health", timeout=5) as resp:
                self.assertEqual(resp.status, 200)
                self.assertEqual(json.loads(resp.read()), {"status": "ok"})

            req = urllib.request.Request(
                f"http://127.0.0.1:{port}/ocr",
                data=_png_bytes(595, 842),
                headers={"Content-Type": "image/png"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=5) as resp:
                self.assertEqual(resp.status, 200)
                self.assertEqual(resp.headers.get_content_type(), "application/x-ndjson")
                lines = [json.loads(line) for line in resp.read().decode().splitlines() if line.strip()]
            self.assertEqual([line["stage"] for line in lines], ["Reading", "Done"])
            self.assertEqual(lines[0]["page"], 1)
            self.assertEqual(lines[0]["pages"], 1)
            self.assertEqual([w["text"] for w in lines[1]["rows"][0]["words"]], ["Invoice", "INV-42"])

            bad = urllib.request.Request(
                f"http://127.0.0.1:{port}/ocr",
                data=b"not an image",
                method="POST",
            )
            with self.assertRaises(urllib.error.HTTPError) as ctx:
                urllib.request.urlopen(bad, timeout=5)
            self.assertEqual(ctx.exception.code, 415)

            oversized = urllib.request.Request(
                f"http://127.0.0.1:{port}/ocr",
                data=b"x",
                headers={"Content-Length": str(MAX_UPLOAD_BYTES + 1)},
                method="POST",
            )
            with server.job:
                with self.assertRaises(urllib.error.HTTPError) as too_large:
                    urllib.request.urlopen(oversized, timeout=5)
                self.assertEqual(too_large.exception.code, 413)
                with self.assertRaises(urllib.error.HTTPError) as busy:
                    urllib.request.urlopen(req, timeout=5)
                self.assertEqual(busy.exception.code, 503)
        finally:
            server.shutdown()
            server.server_close()

    def test_pdf_selection_reads_only_the_requested_page_with_its_original_number(self) -> None:
        first = Image.new("RGB", (300, 400), "white")
        second = Image.new("RGB", (300, 400), "white")
        pdf = io.BytesIO()
        first.save(pdf, format="PDF", save_all=True, append_images=[second])
        engine = _StubEngine(txts=["Second page"], boxes=[[[20, 40], [160, 40], [160, 60], [20, 60]]])
        progress = []

        pages, rows = recognise_document(
            engine, pdf.getvalue(), "application/pdf", on_page=lambda page, total: progress.append((page, total)), pdf_pages=[2]
        )

        self.assertEqual(pages, 2)
        self.assertEqual(progress, [(2, 2)])
        self.assertEqual([row["page"] for row in rows], [2])


if __name__ == "__main__":
    unittest.main()
