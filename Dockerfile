# Stage 1: Build React + Vite frontend
FROM node:20-slim AS frontend-builder
WORKDIR /frontend-web
COPY frontend-web/package*.json ./
RUN npm ci
COPY frontend-web/ ./
RUN npm run build

# Stage 2: FastAPI backend + built SPA static assets
FROM python:3.11-slim
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    HOME=/app \
    PADDLE_PDX_CACHE_HOME=/app/.cache/paddlex \
    EASYOCR_MODULE_PATH=/app/.cache/easyocr \
    FRONTEND_DIST_DIR=/app/frontend_dist

RUN apt-get update && apt-get install -y --no-install-recommends \
    libglib2.0-0 \
    libgl1 \
    tesseract-ocr \
    tesseract-ocr-eng \
    && rm -rf /var/lib/apt/lists/*

COPY backend_api/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend_api/ .
COPY --from=frontend-builder /frontend-web/dist /app/frontend_dist

RUN adduser --disabled-password --gecos "" appuser \
    && mkdir -p /app/private_storage /app/.cache/paddlex /app/.cache/easyocr \
    && chown -R appuser:appuser /app

USER appuser

EXPOSE 8000
CMD ["sh", "-c", "alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
