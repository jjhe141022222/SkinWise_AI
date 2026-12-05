# SkinWise AI — Public Exhibition Demo Environment Variables

**Date:** 2026-12-05

---

## Backend (Render Free Web Service)

| Variable | Demo Value | Required? | Notes |
| --- | --- | --- | --- |
| `APP_ENV` | `production` | **Yes** | Enforces non-default `SECRET_KEY`, disables `/docs` & `/openapi.json`, enables HSTS |
| `AUTH_PROVIDER` | `local` | **Yes** | Uses built-in Argon2 + HS256 JWT + refresh rotation |
| `SECRET_KEY` | `<random 48-char secret>` | **Yes** | Server-side only; never expose to frontend |
| `DATABASE_URL` | `postgresql://...` (Supabase Free) | **Yes** | Auto-normalized to `postgresql+psycopg://` |
| `FRONTEND_ORIGIN` | `https://<your-vercel-app>.vercel.app` | **Yes** | Exact HTTPS origin (no `*`) |
| `TRUSTED_PROXIES` | Render proxy IP/CIDR (optional) | Recommended | Leave empty unless exact proxy hops are known |
| `PRIVATE_STORAGE_DIR` | `/tmp/skinwise_demo_storage` | **Yes** | Ephemeral on Render Free; use `/var/data/...` if upgraded to paid Disk |
| `AUTH_RATE_LIMIT_PER_MINUTE` | `30` | Optional | Protects `/auth/*` from brute-force/spam |
| `RATE_LIMIT_PER_MINUTE` | `120` | Optional | General API rate limit |
| `OPENAI_API_KEY` | `<your key>` | Optional | Enables live Lumi AI chat; safe honest fallback if unset |
| `GEMINI_API_KEY` | `<your key>` | Optional | Secondary LLM fallback (`x-goog-api-key` header) |
| `GOOGLE_CLOUD_VISION_API_KEY` | `<your key>` | Optional | Enables Cloud Vision OCR in lightweight free container |

## Frontend (Vercel Hobby)

| Variable | Demo Value | Required? | Notes |
| --- | --- | --- | --- |
| `VITE_API_BASE_URL` | `https://<your-render-app>.onrender.com/api/v1` | **Yes** | Public API URL only; never put API secrets in `VITE_*` |
