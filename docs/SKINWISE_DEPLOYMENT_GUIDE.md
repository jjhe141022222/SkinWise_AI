# SkinWise AI — Production Deployment Guide (Phase F)

**Date:** 2026-12-05  
**Target Architecture:** Static SPA Frontend + Containerized FastAPI Backend + Managed PostgreSQL + Persistent Private Storage

> [!NOTE]
> This guide documents safe deployment steps without deploying any resources automatically.

---

## 1. Recommended Hosting Architecture

| Component | Recommended Setup | Notes |
| --- | --- | --- |
| **React Frontend (`frontend-web/`)** | Static CDN (Vercel / Cloudflare Pages / Netlify) | Build `npm ci && npm run build` -> serve `frontend-web/dist/`. Configure SPA rewrite (`/* -> /index.html`, HTTP 200) for `BrowserRouter` deep links. |
| **FastAPI Backend (`backend_api/`)** | Container service (Render Web Service / Fly.io / Cloud Run) | Uses [`backend_api/Dockerfile`](file:///Users/jhessen/AI/backend_api/Dockerfile) (non-root `appuser`, `alembic upgrade head && uvicorn ...`). Run 1 worker if using in-memory rate limiting, or add Redis for multi-worker. |
| **PostgreSQL Database** | Managed PostgreSQL 15+ (paid tier with automated daily backups) | Upgrade `render.yaml` `plan: free` before real-user launch; set `DATABASE_URL` (`postgresql+psycopg://...`). |
| **Private Image Storage** | Persistent Disk mount (e.g. `/var/data/skinwise_private_storage`) or S3-compatible bucket | Replace `/tmp/skinwise_private_storage` in `render.yaml` so uploaded facial/scan images survive container restarts. |
| **OCR / AI Processing** | Writable container cache (`HOME=/tmp` or pre-baked OCR model layer) + optional Cloud Vision / LLM keys | If using local PaddleOCR/EasyOCR in Docker, add them to `requirements.txt` and ensure sufficient RAM (2+ GB) and writable cache dir. |

---

## 2. Pre-Deployment Verification Checklist

1. Generate a 32+ char random `SECRET_KEY` (`python3 -c "import secrets; print(secrets.token_urlsafe(48))"`).
2. Set `APP_ENV=production`, exact `FRONTEND_ORIGIN` (HTTPS URL of frontend), and `TRUSTED_PROXIES` (proxy IP/CIDR).
3. Run online dependency checks from a networked CI/terminal:
   - `cd frontend-web && npm audit --omit=dev`
   - `cd backend_api && pip-audit -r requirements.txt`
4. Run Alembic against staging/production PostgreSQL:
   - `cd backend_api && alembic upgrade head`
   - Verify `GET /api/v1/health` returns `{"status": "ok", "database": "connected", "environment": "production"}`.
5. Run OCR smoke test with writable cache directory (`HOME=/tmp/ocr_home` or preloaded weights) to verify `test_full_scan_multi_image_ocr_correction_confirm_and_idor` passes end-to-end.

---

## 3. Rollback Procedure

1. Roll back container image / deployment to the previous healthy release tag.
2. If a schema migration introduced an issue, take a DB snapshot first, then run `alembic downgrade -1` (or restore from the pre-deploy PostgreSQL snapshot).
3. Re-verify `GET /api/v1/health` and core login/assessment/scanner flows.
