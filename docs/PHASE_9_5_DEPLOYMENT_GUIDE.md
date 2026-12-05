# Phase 9.5 — Deployment & Local Demo Guide

## 1. Environment Configuration
- **Backend (`backend_api/.env`)**:
  - Copy `backend_api/.env.example` (local dev) or `backend_api/.env.production.example` (production).
  - In production (`APP_ENV=production`): set a strong random `SECRET_KEY` (`>= 32` chars), PostgreSQL `DATABASE_URL`, and HTTPS `FRONTEND_ORIGIN`.
  - Optional AI key (server-side only): `OPENAI_API_KEY=...`
- **Frontend (`frontend-web/.env`)**:
  - Leave `VITE_API_BASE_URL` unset in local Vite dev (proxied to `http://127.0.0.1:8000` via `vite.config.ts`).
  - Set `VITE_API_BASE_URL=https://api.yourdomain.com/api/v1` only when hosting frontend and backend on separate origins.

## 2. Database Migration & Startup Commands
1. **Apply Alembic Migrations** (from `backend_api/`):
   ```bash
   .venv/bin/alembic upgrade head
   ```
   Current head: `d714289e9052` (`phase9_skin_analysis_and_findings`).
2. **Start FastAPI Backend**:
   ```bash
   cd backend_api
   .venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
   ```
   Verify health: `GET http://127.0.0.1:8000/api/v1/health` -> `{"status":"ok","database":"connected",...}`
   Swagger UI: `http://127.0.0.1:8000/api/v1/docs`
3. **Start Frontend (Dev) or Build (Production)**:
   ```bash
   cd frontend-web
   npm run dev        # http://localhost:5173
   npm run build      # outputs static bundle to frontend-web/dist/
   ```

## 3. Troubleshooting
- **`401 Unauthorized` on protected routes**: Click **Sign In** in the top bar to register/login; access tokens are stored in memory only.
- **`inference_unavailable` / `provider_status: "unavailable"`**: Set `OPENAI_API_KEY` in `backend_api/.env` and restart Uvicorn.
