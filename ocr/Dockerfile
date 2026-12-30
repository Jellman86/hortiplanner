# Local OCR sidecar for scanned supplier PDFs and phone photos.
# Runs on the private Docker network with no outbound internet access: models are baked in at build time.
FROM python:3.13-slim-trixie@sha256:168d3a5d10f2152f8e8d77b6843ac82c22a846cfefeef7afdf9aa630404e82a7 AS python-base

# The PyPI wheel includes video libraries. Build only the image operations and the modules required by Python bindings.
FROM python-base AS opencv-build
RUN apt-get update \
    && apt-get install --yes --no-install-recommends cmake g++ ninja-build \
    && rm -rf /var/lib/apt/lists/*
COPY requirements.txt /requirements.txt
RUN opencv_requirement="$(sed -n '/^opencv-python-headless==/p' /requirements.txt)" \
    && test -n "$opencv_requirement" \
    && CMAKE_BUILD_PARALLEL_LEVEL=4 \
       CMAKE_ARGS="-DBUILD_LIST=core,features,imgproc,python3 -DCPU_DISPATCH=AVX2 -DWITH_FFMPEG=OFF -DWITH_IPP=OFF" \
       pip wheel --no-cache-dir --no-deps --no-binary opencv-python-headless --wheel-dir /wheels "$opencv_requirement"

FROM python-base

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    MALLOC_ARENA_MAX=2 \
    HOME=/tmp \
    TMPDIR=/tmp

WORKDIR /app

# OpenVINO and headless OpenCV need libgomp1 and libglib2.0-0 on slim Debian.
# Apply Debian security updates so patched OS packages (such as OpenSSL) ship before upstream Python base rebuilds.
RUN apt-get update \
    && DEBIAN_FRONTEND=noninteractive apt-get upgrade --yes --no-install-recommends \
    && DEBIAN_FRONTEND=noninteractive apt-get install --yes --no-install-recommends libgomp1 libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt ./
RUN --mount=type=bind,from=opencv-build,source=/wheels,target=/wheels \
    pip install --no-cache-dir /wheels/*.whl -r requirements.txt

COPY rectify.py recognise.py server.py test_ocr.py ./

# Download and verify the PP-OCRv6 small ONNX models into site-packages during build, then run unit tests.
RUN python -c "from recognise import create_engine; create_engine()" \
    && python -m unittest discover -s /app -p "test_*.py" -v \
    && rm -f /app/test_ocr.py \
    && adduser --system --uid 10001 --no-create-home --home /tmp --group ocr

USER 10001:10001
LABEL org.opencontainers.image.title="Hortiplanner invoice reader (OCR)" \
      org.opencontainers.image.description="Optional local invoice and photo reader for Hortiplanner. Keeps scanned supplier invoices on your own server." \
      org.opencontainers.image.licenses="AGPL-3.0-or-later" \
      org.opencontainers.image.source="https://github.com/Jellman86/hortiplanner"
EXPOSE 8081
ENTRYPOINT ["python", "/app/server.py"]
