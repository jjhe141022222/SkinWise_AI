# SkinWise AI — Final Deployment Report & Approval Gate (Phase G)

**Date:** 2026-12-05  
**Final Verdict:** **`READY WITH CONDITIONS`** (Do **NOT** deploy publicly until conditions below are approved & executed)

---

## 1. Hosting Architecture & Estimated Monthly Operating Costs

| Component | Recommended Host | Config File | Est. Monthly Cost (USD) |
| --- | --- | --- | --- |
| **React SPA Frontend** | Vercel / Cloudflare Pages | [`frontend-web/vercel.json`](file:///Users/jhessen/AI/frontend-web/vercel.json) | \$0 (Hobby/Free static tier) |
| **FastAPI Backend Container** | Render Web Service (Starter, 512MB–2GB RAM) | [`render.yaml`](file:///Users/jhessen/AI/render.yaml), [`backend_api/Dockerfile`](file:///Users/jhessen/AI/backend_api/Dockerfile) | ~\$7–\$25 / month (higher if local OCR models loaded in RAM) |
| **Persistent Private Storage** | Render Persistent Disk (5 GB at `/var/data/skinwise_private_storage`) | [`render.yaml`](file:///Users/jhessen/AI/render.yaml#L8-L11) | ~\$1.25 / month (~\$0.25/GB) |
| **Managed PostgreSQL** | Render PostgreSQL (`basic-256mb` w/ backups) | [`render.yaml`](file:///Users/jhessen/AI/render.yaml#L29-L33) | ~\$7 / month |
| **External AI / OCR APIs** | OpenAI / Gemini / Google Cloud Vision (optional) | Env vars | Pay-as-you-go (~\$0 if unconfigured; usage caps recommended) |

*Note: Cost estimates are approximate vendor base tiers; no paid resources have been created.*

## 2. Required Accounts & Credentials
1. **GitHub** (repository source for Render & Vercel auto-deploy)
2. **Render** (Backend Docker Web Service, Persistent Disk, Managed PostgreSQL)
3. **Vercel / Cloudflare Pages** (Frontend SPA hosting + custom domain HTTPS)
4. **Optional API Keys:** `OPENAI_API_KEY`, `GEMINI_API_KEY`, `GOOGLE_CLOUD_VISION_API_KEY`, `BPOM_SATUDATA_API_KEY`

## 3. Exact Deployment Steps (After Your Explicit Approval)
1. Provision Render PostgreSQL (`skinwise-ai-db`) and Render Web Service (`skinwise-ai-api`) from `render.yaml` in **private staging** first.
2. Set `FRONTEND_ORIGIN`, `TRUSTED_PROXIES`, and optional AI/OCR keys in Render environment variables (`APP_ENV=production`, `SECRET_KEY` auto-generated).
3. Verify `alembic upgrade head` succeeds on PostgreSQL and `GET /api/v1/health` returns `{"status": "ok", "database": "connected"}`.
4. Run `npm audit --omit=dev`, `pip-audit`, and OCR label-scan smoke test against staging.
5. Deploy `frontend-web/` to Vercel/Cloudflare Pages with `VITE_API_BASE_URL` set to the backend API URL.
6. Run full staging smoke tests (auth, all 6 core features, uploads, account deletion, themes) before switching DNS/custom domain to public traffic.
