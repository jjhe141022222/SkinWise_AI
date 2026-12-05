# SkinWise AI — Production Environment Variables Inventory (Phase F)

**Date:** 2026-12-05

---

## 1. Backend Variables (`backend_api/`)

| Variable | Required in Prod? | Status in Workspace | Purpose & Validation |
| --- | --- | --- | --- |
| `APP_ENV` | **Required** | Configured (`development` default; `production` in `render.yaml`) | Controls strict `SECRET_KEY`, HSTS, CORS `*` stripping, and disabling `/docs` & `/openapi.json` |
| `SECRET_KEY` | **Required** | Default dev placeholder locally; `generateValue: true` in `render.yaml` | Must be >= 32 chars and non-default in `production` (enforced by `Settings.validate_secret_key`) |
| `DATABASE_URL` | **Required** | Local SQLite (`dev_skinwise.db`); `fromDatabase` in `render.yaml` | Auto-normalized to `postgresql+psycopg://`; must point to managed PostgreSQL in production |
| `FRONTEND_ORIGIN` | **Required** | Default `http://localhost:5173,http://localhost:3000` | Comma-separated exact HTTPS origin(s) for CORS |
| `TRUSTED_PROXIES` | **Required behind proxy** | Unset (`""`) | Comma-separated reverse-proxy IPs/CIDRs allowed to supply `X-Forwarded-For` |
| `PRIVATE_STORAGE_DIR` | **Required** | `./private_storage` locally; `/tmp/skinwise_private_storage` in `render.yaml` | Must point to a persistent writable directory in production |
| `RATE_LIMIT_PER_MINUTE` | Optional (default `120`) | Configured | General API rate limit per client IP |
| `AUTH_RATE_LIMIT_PER_MINUTE` | Optional (default `30`) | Configured | Stricter brute-force limit on `/api/v1/auth/*` |
| `MAX_REQUEST_BYTES` | Optional (default `10485760`) | Configured | Upload/payload byte cap (10 MB) |
| `MAX_IMAGE_DIMENSION` / `MAX_IMAGE_PIXELS` | Optional (`4096` / `16000000`) | Configured | Image decompression-bomb guards |
| `AUTH_PROVIDER` | Optional (`local`) | Configured (`local`) | `local` JWT or `supabase` (if `supabase`, also set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_JWT_SECRET`) |
| `OPENAI_API_KEY` | Optional (AI Chat/Vision) | **Not configured** | Enables OpenAI LLM/Vision in `AIOrchestrator` |
| `GEMINI_API_KEY` | Optional (AI Chat) | **Not configured** | Enables Gemini fallback in `AIOrchestrator` (`x-goog-api-key`) |
| `GOOGLE_CLOUD_VISION_API_KEY` | Optional (Cloud OCR) | **Not configured** | Enables Google Cloud Vision OCR integration |
| `BPOM_SATUDATA_API_URL` / `BPOM_SATUDATA_API_KEY` | Optional (Live BPOM) | **Not configured** | Enables live BPOM SatuData sync beyond local dataset |

## 2. Frontend Variables (`frontend-web/`)

| Variable | Required in Prod? | Status in Workspace | Purpose |
| --- | --- | --- | --- |
| `VITE_API_BASE_URL` | **Required if cross-origin** | Unset (defaults to relative `/api/v1`) | Public HTTPS base URL of FastAPI backend (never place server secrets in `VITE_*`) |
