# SkinWise AI — Production Readiness Assessment (Phase F)

**Date:** 2026-12-05  
**Overall Readiness Classification:** **`READY WITH CONDITIONS`**

> [!IMPORTANT]
> SkinWise AI's core application, authentication, security hardening (Phase D), route-split Vite build (Phase E), Dark/Light/System theme system (Phase C), and all 6 core features are technically sound and verified locally. However, public production launch **must satisfy the conditions below** before serving real users.

---

## 1. Architecture Readiness Matrix

| Layer | Status | Verified Findings | Conditions / Gaps |
| --- | --- | --- | --- |
| **FastAPI Backend** | Ready with Conditions | `APP_ENV=production` enforces >=32-char non-default `SECRET_KEY`, disables `/docs` & `/openapi.json`, enables HSTS/CSP/Permissions-Policy, strips `*` from CORS, and runs as non-root `appuser` in [`Dockerfile`](file:///Users/jhessen/AI/backend_api/Dockerfile). | `RateLimiterMiddleware` is in-memory per process (safe for 1 worker; multi-worker requires Redis). |
| **React + Vite Frontend** | Ready with Conditions | `npm run lint` (`0` warnings), `npx tsc --noEmit` (`0` errors), `npm run build` (`82.83 kB` entry + lazy route chunks), `npm test` (`7` files, `19` passed). Zero secrets in `frontend-web/src/`. | Requires `VITE_API_BASE_URL` pointing to API origin and SPA fallback rewrite (`/* -> /index.html`) on static host (no `vercel.json` currently exists). |
| **Database & Migrations** | Ready with Conditions | `DATABASE_URL` auto-normalizes `postgres://` / `postgresql://` -> `postgresql+psycopg://`; Alembic has a clean single-head chain (`e9a1c4f2b810`). | Verified only on SQLite locally; **live PostgreSQL migration (`alembic upgrade head`) and smoke tests must be executed before launch**. |
| **Private File Storage** | Not Production-Persistent in `render.yaml` | Path containment (`resolve_private_storage_path`), magic-byte + pixel limits, and `DELETE /api/v1/users/me` file cleanup are verified. | [`render.yaml`](file:///Users/jhessen/AI/render.yaml#L21-L22) currently sets `PRIVATE_STORAGE_DIR=/tmp/skinwise_private_storage` (ephemeral!). Production requires a persistent volume or S3-compatible object storage. |
| **OCR Pipeline** | Ready with Conditions | Validated preprocessing, fallback promotion fix in `ocr_orchestrator.py`, honest `no_text_detected` reporting. | `paddleocr` / `easyocr` are NOT in [`requirements.txt`](file:///Users/jhessen/AI/backend_api/requirements.txt); sandbox blocked `$HOME/.paddlex` / `$HOME/.EasyOCR`. Production Docker needs writable model cache or `GOOGLE_CLOUD_VISION_API_KEY`. |
| **AI Assistant (`Lumi`)** | Ready with Conditions | Minimized user context, `x-goog-api-key` header transport, explicit `unavailable` fallback when unconfigured. | `OPENAI_API_KEY` / `GEMINI_API_KEY` are currently unset locally; live provider calls not verified. |
| **Dependency CVE Scans** | Pending Online Check | Source secret scan found `0` hardcoded keys. | `npm audit` failed offline (`ENOTFOUND registry.npmjs.org`); `pip_audit` is not installed in `.venv`. Must run online before launch. |

---

## 2. Six Core Features & UI Verification

All six core features remain integrated and verified:
1. **Skin Profile** (`SkinProfileHubPage.tsx`: `PageHeader` -> single `LumiFeatureWelcomeBanner` -> `Skin Assessment`, `Facial Skin Analysis`, `Skin Progress & Journal` tabs -> embedded feature pages).
2. **Product Scanner** (`ProductScannerHubPage.tsx`: Scanner, BPOM Verification, Collection).
3. **Ingredient Intelligence** (`IngredientIntelligenceHubPage.tsx`: Ingredient Explorer, Formula Analyzer, Evidence Center).
4. **Smart Recommendations** (`SmartRecommendationsHubPage.tsx`: Recommendations, Catalog, Comparison).
5. **Skincare Routine** (`SkincareRoutineHubPage.tsx`: Routine Builder, AM/PM Schedule, Safety & Logs).
6. **Lumi AI Assistant** (`LumiAssistantHubPage.tsx`: Context-aware chat with honest unconfigured fallback).

Theme system (`Dark Mode`, `Light Mode`, `System Default`) and auth/account deletion (`DELETE /api/v1/users/me`) remain intact.
