"""Perspective straightening and safe decoding for photographed supplier invoices."""

from __future__ import annotations

import io
import cv2
import numpy as np
from PIL import Image, ImageOps

MAX_PHOTO_PIXELS = 40_000_000

# Downscaling photographed pages to ~1750 px on the longer edge hits the accuracy
# and latency sweet spot for PP-OCRv6 small without losing narrow quantity digits.
DEFAULT_MAX_LONG_EDGE = 1750


def rectify(image: np.ndarray) -> np.ndarray:
    """Straighten a photographed page when a clear four-corner sheet outline is visible."""
    if image.ndim != 3 or image.shape[0] < 100 or image.shape[1] < 100:
        return image

    grey = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    _, mask = cv2.threshold(grey, 0, 255, cv2.THRESH_BINARY | cv2.THRESH_OTSU)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((13, 13), dtype=np.uint8))
    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not contours:
        return image

    outline = max(contours, key=cv2.contourArea)
    corners = cv2.approxPolyDP(outline, 0.02 * cv2.arcLength(outline, True), True)
    frame_area = image.shape[0] * image.shape[1]
    area = cv2.contourArea(outline)
    # Skip if there is no clear sheet outline or the sheet already fills the frame.
    if len(corners) != 4 or area < frame_area * 0.45 or area > frame_area * 0.95:
        return image

    points = corners.reshape(4, 2).astype(np.float32)
    sums = points.sum(axis=1)
    deltas = np.diff(points, axis=1).ravel()
    tl = points[sums.argmin()]
    tr = points[deltas.argmin()]
    br = points[sums.argmax()]
    bl = points[deltas.argmax()]

    width = round(max(float(np.linalg.norm(tl - tr)), float(np.linalg.norm(bl - br))))
    height = round(max(float(np.linalg.norm(tl - bl)), float(np.linalg.norm(tr - br))))
    if width < 100 or height < 100:
        return image

    transform = cv2.getPerspectiveTransform(
        np.float32([tl, tr, br, bl]),
        np.float32([[0, 0], [width - 1, 0], [width - 1, height - 1], [0, height - 1]]),
    )
    return cv2.warpPerspective(image, transform, (width, height))


def downscale(image: np.ndarray, max_long_edge: int = DEFAULT_MAX_LONG_EDGE) -> np.ndarray:
    """Downscale an image preserving aspect ratio when its longer side exceeds max_long_edge."""
    height, width = image.shape[:2]
    long_edge = max(height, width)
    if long_edge <= max_long_edge:
        return image
    scale = max_long_edge / long_edge
    return cv2.resize(
        image,
        (max(1, round(width * scale)), max(1, round(height * scale))),
        interpolation=cv2.INTER_AREA,
    )


def prepare_photo(data: bytes, max_long_edge: int = DEFAULT_MAX_LONG_EDGE) -> np.ndarray:
    """Decode JPEG/PNG/WebP bytes with EXIF orientation applied, straighten perspective, and resize."""
    with Image.open(io.BytesIO(data)) as raw:
        if raw.width * raw.height > MAX_PHOTO_PIXELS:
            raise ValueError("Invoice photo is too large to decode")
        upright = ImageOps.exif_transpose(raw)
        rgb = upright.convert("RGB")
        bgr = cv2.cvtColor(np.asarray(rgb), cv2.COLOR_RGB2BGR)
    corrected = rectify(bgr)
    return downscale(corrected, max_long_edge=max_long_edge)
