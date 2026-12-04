"""Minimal HTTP service streaming RapidOCR word boxes as NDJSON for Hortiplanner."""

from __future__ import annotations

import json
import logging
import os
import signal
import sys
import threading
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any

from recognise import MAX_PAGES, create_engine, detect_content_type, recognise_document

MAX_UPLOAD_BYTES = 10 * 1024 * 1024
PORT = int(os.environ.get("OCR_PORT", "8081"))

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("hortiplanner-ocr")


class OcrHttpServer(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True

    def __init__(self, address: tuple[str, int], engine: Any):
        self.engine = engine
        # PDFium and the shared recognition engine must only be used by one job at a time.
        self.job = threading.Lock()
        super().__init__(address, OcrHandler)


class OcrHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    timeout = 15
    server: OcrHttpServer

    def log_message(self, format: str, *args: Any) -> None:
        log.info("%s %s", self.address_string(), format % args)

    def _send_json(self, status: HTTPStatus, payload: dict[str, Any]) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Connection", "close")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:  # noqa: N802
        if self.path == "/health":
            self._send_json(HTTPStatus.OK, {"status": "ok"})
            return
        self._send_json(HTTPStatus.NOT_FOUND, {"error": "not_found"})

    def _body_length(self) -> int | None:
        header = self.headers.get("Content-Length")
        if header is None:
            self._send_json(HTTPStatus.LENGTH_REQUIRED, {"error": "length_required"})
            return None
        try:
            length = int(header)
        except ValueError:
            length = 0
        if length <= 0:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "invalid_content_length"})
            return None
        if length > MAX_UPLOAD_BYTES:
            self._send_json(HTTPStatus.REQUEST_ENTITY_TOO_LARGE, {"error": "too_large"})
            return None
        return length

    def do_POST(self) -> None:  # noqa: N802
        if self.path != "/ocr":
            self._send_json(HTTPStatus.NOT_FOUND, {"error": "not_found"})
            return

        length = self._body_length()
        if length is None:
            return

        header = self.headers.get("X-Invoice-Ocr-Pages")
        pdf_pages = None
        if header is not None:
            parts = header.split(",")
            if len(parts) > MAX_PAGES or any(len(part) > 2 or not part.isascii() or not part.isdecimal() for part in parts):
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "invalid_pages"})
                return
            pdf_pages = sorted({int(part) for part in parts})
            if not all(1 <= page <= MAX_PAGES for page in pdf_pages):
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "invalid_pages"})
                return

        if not self.server.job.acquire(blocking=False):
            self._send_json(HTTPStatus.SERVICE_UNAVAILABLE, {"error": "busy"})
            return

        try:
            body = self.rfile.read(length)
            complete = len(body) == length
            content_type = detect_content_type(body) if complete else None
            if content_type is not None:
                self._stream_ocr(body, content_type, pdf_pages)
                return
        finally:
            self.server.job.release()

        if complete:
            self._send_json(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, {"error": "unsupported_media_type"})
        else:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "incomplete_body"})

    def _stream_ocr(self, body: bytes, content_type: str, pdf_pages: list[int] | None) -> None:
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "application/x-ndjson")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Connection", "close")
        self.end_headers()

        def emit(payload: dict[str, Any]) -> None:
            line = (json.dumps(payload, separators=(",", ":")) + "\n").encode("utf-8")
            self.wfile.write(line)
            self.wfile.flush()

        def on_page(page: int, pages: int) -> None:
            emit({"stage": "Reading", "page": page, "pages": pages})

        try:
            pages, rows = recognise_document(self.server.engine, body, content_type, on_page=on_page, pdf_pages=pdf_pages)
        except (BrokenPipeError, ConnectionResetError, TimeoutError):
            return
        except Exception as error:
            log.warning("Failed to recognise uploaded invoice (%s, %s)", content_type, type(error).__name__)
            emit({"stage": "Failed"})
        else:
            emit({"stage": "Done", "pages": pages, "rows": rows})


def main() -> None:
    log.info("Loading RapidOCR OpenVINO models...")
    engine = create_engine()
    server = OcrHttpServer(("0.0.0.0", PORT), engine)
    log.info("Hortiplanner OCR listening on port %d", PORT)

    def shutdown(_signum: int, _frame: Any) -> None:
        threading.Thread(target=server.shutdown, daemon=True).start()

    signal.signal(signal.SIGTERM, shutdown)
    signal.signal(signal.SIGINT, shutdown)
    try:
        server.serve_forever()
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
    sys.exit(0)
