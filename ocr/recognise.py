"""OCR recognition returning Hortiplanner TextRow word coordinates for PDFs and photos."""

from __future__ import annotations

import math
from collections.abc import Callable
from typing import Any

import cv2
import numpy as np
import pypdfium2

from rectify import prepare_photo

MAX_PAGES = 10
SAME_LINE_PT = 3.5
A4_HEIGHT_PT = 842.0
PDF_RENDER_SCALE = 2.0
PDF_MAX_LONG_EDGE = 2000

_CLEAN_MAP = str.maketrans(
    {
        "\u00ad": "-",
        "\u2010": "-",
        "\u2011": "-",
        "\u2013": "-",
        "\u2014": "-",
        "\u2212": "-",
        "\u2018": "'",
        "\u2019": "'",
        "\u201c": '"',
        "\u201d": '"',
        "\u00a0": " ",
    }
)


def clean_text(text: str) -> str:
    """Normalise typography characters to plain ASCII equivalents matching InvoiceText.Clean."""
    return text.translate(_CLEAN_MAP).strip()


def detect_content_type(content: bytes) -> str | None:
    """Detect supported document/image formats from magic bytes."""
    if content.startswith(b"%PDF-"):
        return "application/pdf"
    if content.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if content.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if len(content) >= 12 and content[:4] == b"RIFF" and content[8:12] == b"WEBP":
        return "image/webp"
    return None


def create_engine() -> Any:
    """Create a RapidOCR engine backed by OpenVINO using bundled PP-OCRv6 small models."""
    from rapidocr import EngineType, RapidOCR

    cv2.setNumThreads(2)
    return RapidOCR(
        params={
            "Global.use_cls": False,
            "Det.engine_type": EngineType.OPENVINO,
            "Rec.engine_type": EngineType.OPENVINO,
            "EngineConfig.openvino.inference_num_threads": 2,
            "EngineConfig.openvino.num_streams": 1,
            "EngineConfig.openvino.performance_hint": "LATENCY",
        }
    )


def words_to_rows(
    words: list[dict[str, Any]],
    page_number: int,
    same_line_pt: float = SAME_LINE_PT,
) -> list[dict[str, Any]]:
    """Group bottom-left-origin TextWords into top-to-bottom TextRows sorted left-to-right."""
    rows: list[dict[str, Any]] = []
    for word in sorted(words, key=lambda item: -item["bottom"]):
        found = next((row for row in rows if abs(row["y"] - word["bottom"]) < same_line_pt), None)
        if found is not None:
            found["words"].append(word)
        else:
            rows.append({"page": page_number, "y": word["bottom"], "words": [word]})
    for row in rows:
        row["words"].sort(key=lambda item: item["left"])
    return rows


def extract_page_rows(
    engine: Any,
    bgr_image: np.ndarray,
    page_number: int,
    page_height_pt: float = A4_HEIGHT_PT,
) -> list[dict[str, Any]]:
    """Run OCR on a single BGR page image and return Hortiplanner TextRow dicts."""
    result_height = int(bgr_image.shape[0])
    if result_height <= 0:
        return []

    recognised = engine(bgr_image, return_word_box=True)
    if recognised is None or recognised.boxes is None or not recognised.txts:
        return []

    px_to_pt = float(page_height_pt) / result_height
    words: list[dict[str, Any]] = []
    word_results = recognised.word_results or [None] * len(recognised.txts)

    for text, box, word_group in zip(recognised.txts, recognised.boxes, word_results):
        entries = word_group if word_group else [(text, 0.0, box)]
        for raw_word, _, quad in entries:
            cleaned = clean_text(str(raw_word))
            if not cleaned:
                continue
            left = min(float(point[0]) for point in quad)
            right = max(float(point[0]) for point in quad)
            bottom_px = (float(quad[2][1]) + float(quad[3][1])) / 2.0
            top_px = (float(quad[0][1]) + float(quad[1][1])) / 2.0
            size_px = max(bottom_px - top_px, 1.0)
            words.append(
                {
                    "text": cleaned,
                    "left": left * px_to_pt,
                    "right": right * px_to_pt,
                    "bottom": float(page_height_pt) - bottom_px * px_to_pt,
                    "size": size_px * px_to_pt,
                }
            )

    return words_to_rows(words, page_number=page_number)


def recognise_document(
    engine: Any,
    content: bytes,
    content_type: str,
    on_page: Callable[[int, int], None] | None = None,
    pdf_pages: list[int] | None = None,
) -> tuple[int, list[dict[str, Any]]]:
    """Recognise a PDF (up to MAX_PAGES) or photo and return (page_count, rows)."""
    if content_type == "application/pdf":
        document = pypdfium2.PdfDocument(content)
        try:
            page_count = min(len(document), MAX_PAGES)
            rows: list[dict[str, Any]] = []
            seen_pages: set[str] = set()
            selected = range(1, page_count + 1) if pdf_pages is None else (page for page in pdf_pages if page <= page_count)

            for page_number in selected:
                if on_page:
                    on_page(page_number, page_count)

                page = document[page_number - 1]
                try:
                    width, page_height = page.get_size()
                    if not all(math.isfinite(side) and side > 0 for side in (width, page_height)):
                        raise ValueError("Invalid PDF page dimensions")
                    scale = min(PDF_RENDER_SCALE, PDF_MAX_LONG_EDGE / max(width, page_height))
                    bitmap = page.render(scale=scale)
                    try:
                        rendered = bitmap.to_pil().convert("RGB")
                    finally:
                        bitmap.close()
                finally:
                    page.close()

                bgr = cv2.cvtColor(np.asarray(rendered), cv2.COLOR_RGB2BGR)
                page_rows = extract_page_rows(engine, bgr, page_number=page_number, page_height_pt=page_height)
                fingerprint = "\n".join(" ".join(w["text"] for w in row["words"]) for row in page_rows)
                if fingerprint and fingerprint not in seen_pages:
                    seen_pages.add(fingerprint)
                    rows.extend(page_rows)

            return page_count, rows
        finally:
            document.close()

    if on_page:
        on_page(1, 1)
    bgr = prepare_photo(content)
    return 1, extract_page_rows(engine, bgr, page_number=1, page_height_pt=A4_HEIGHT_PT)
