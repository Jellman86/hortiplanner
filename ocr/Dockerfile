# Local OCR sidecar for scanned supplier PDFs and phone photos.
# Runs on the private Docker network with no outbound internet access: models are baked in at build time.
FROM python:3.13-slim-trixie@sha256:168d3a5d10f2152f8e8d77b6843ac82c22a846cfefeef7afdf9aa630404e82a7

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    MALLOC_ARENA_MAX=2 \
    HOME=/tmp \
    TMPDIR=/tmp

WORKDIR /app

# OpenVINO and headless OpenCV need libgomp1 and libglib2.0-0 on slim Debian.
RUN apt-get update \
    && apt-get install --yes --no-install-recommends libgomp1 libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY rectify.py recognise.py server.py test_ocr.py ./

# Download and verify the PP-OCRv6 small ONNX models into site-packages during build, then run unit tests.
RUN python -c "from recognise import create_engine; create_engine()" \
    && python -m unittest discover -s /app -p "test_*.py" -v \
    && rm -f /app/test_ocr.py \
    && adduser --system --uid 10001 --no-create-home --home /tmp --group ocr

USER 10001:10001
EXPOSE 8081
ENTRYPOINT ["python", "/app/server.py"]
