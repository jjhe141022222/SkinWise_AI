# SkinWise AI — Public Exhibition Demo Readiness Report

**Date:** 2026-12-05  
**Verdict:** **`READY WITH CONDITIONS`** (Audit & preparation complete; no public deployment or paid resources created)

---

## 1. Opening & Lumi Welcome Experience Audit (Preserved)

Inspected [`BrandIntroSplash.tsx`](file:///Users/jhessen/AI/frontend-web/src/components/lumi/BrandIntroSplash.tsx), [`LumiWelcomeModal.tsx`](file:///Users/jhessen/AI/frontend-web/src/components/lumi/LumiWelcomeModal.tsx), and [`LumiGuideContext.tsx`](file:///Users/jhessen/AI/frontend-web/src/components/lumi/LumiGuideContext.tsx):
- **Trigger Mechanism:** `shouldShowInitialSplash()` checks `sessionStorage.getItem('skinwise_splash_seen') !== '1'` and `pathname === '/' || pathname === '/overview'`.
- **Two-Stage Sequence:**
  1. **Brand Reveal (`stage === 'logo'`):** Official `SkinWiseLogo`, glowing pulse (`sw-glow-pulse`), `sw-logo-reveal`, `"Preparing your skincare intelligence workspace…"`, transitioning after `1100ms` (`550ms` returning users, `200ms` reduced-motion).
  2. **Lumi Welcome (`stage === 'lumi'`):** Full `LumiMascot`, `LumiSpeechBubble`, floating ornaments, and `"Start"` / `"Skip Intro"`, which marks `skinwise_splash_seen = '1'` and navigates to `/overview`.
- **Public Deployment Behavior:** Works automatically when visitors open `/` or `/overview` in a new browser tab/session; [`frontend-web/vercel.json`](file:///Users/jhessen/AI/frontend-web/vercel.json) rewrites all routes to `/index.html` so direct URLs and refreshes work cleanly on desktop, tablet, and mobile.

---

## 2. Cheapest Hosting Architecture Viability (`$0` Exhibition Stack)

| Component | Free Option | Compatibility & Honest Limitations |
| --- | --- | --- |
| **Frontend** | **Vercel Hobby (`$0`)** | **Fully compatible** via [`frontend-web/vercel.json`](file:///Users/jhessen/AI/frontend-web/vercel.json) (`/* -> /index.html` SPA rewrite + security headers). |
| **Backend** | **Render Free Web Service (`$0`)** | Compatible via [`render.demo.yaml`](file:///Users/jhessen/AI/render.demo.yaml) & [`Dockerfile`](file:///Users/jhessen/AI/backend_api/Dockerfile). **Caveat:** Sleeps after ~15 min inactivity (30–60s cold start) and has **no persistent disk** (`/tmp/skinwise_demo_storage` is wiped on sleep/redeploy). |
| **Database** | **Supabase Free PostgreSQL (`$0`)** | Compatible (`DATABASE_URL` auto-normalizes to `postgresql+psycopg://` in `config.py`; Alembic head `e9a1c4f2b810`). **Caveat:** Use Session Pooler (port `5432`) or Direct connection for `psycopg3` prepared statements; pauses after 7 days inactivity. |
| **Image Storage** | **Ephemeral `/tmp` (Free) vs Object Storage** | Upload endpoints currently write to local `PRIVATE_STORAGE_DIR` (no S3/Supabase Storage adapter in codebase yet). Uploaded demo photos persist during active container uptime on Render Free, or require a paid Render Disk (~\$8.25/mo) / future object-storage adapter to survive sleeps. |

---

## 3. Six Core Features Readiness Classification

| Feature | Classification | Details |
| --- | --- | --- |
| **1. Skin Profile** | **Working in public deployment** | Single `LumiFeatureWelcomeBanner` + 3 tabs (`Skin Assessment`, `Facial Skin Analysis`, `Skin Progress & Journal`); local preview works, server save works when logged in. Facial photo analysis requires external CV/vision config for non-quality clinical inference. |
| **2. Product Scanner** | **Limited / Requires OCR env** | Barcode lookup, manual INCI parsing, and collection saving work; photo OCR requires writable model cache (`Dockerfile` sets `/app/.cache`) + `easyocr`/`paddleocr` or `GOOGLE_CLOUD_VISION_API_KEY`. |
| **3. Ingredient Intelligence** | **Working in public deployment** | Seeded evidence monographs, INCI explorer, formula analyzer, and Evidence Center work out of the box without external keys. |
| **4. Smart Recommendations** | **Working in public deployment** | Catalog, comparison, and rule-grounded recommendation engine work directly from PostgreSQL catalog & skin profile. |
| **5. Skincare Routine** | **Working in public deployment** | Routine builder, AM/PM schedule, interaction safety checks, and progress logs work with authenticated demo accounts. |
| **6. Lumi AI Assistant** | **Working with configured API credentials** | Returns honest `unavailable` status + attached user context when `OPENAI_API_KEY` / `GEMINI_API_KEY` are unset; switches to live LLM when configured. |

---

## 4. Verification Summary
- **Frontend:** `npm run lint` (`0` warnings), `tsc --noEmit` (`0` errors), `npm run build` (`1.95s`, `82.88 kB` entry + lazy chunks), `npm test` (`7` files, `19` passed).
- **Backend:** `alembic heads` (`e9a1c4f2b810`), `pytest -q` (`54 passed, 1 failed` — only `test_full_scan_multi_image_ocr_correction_confirm_and_idor` failed in offline sandbox due to `$HOME` write restrictions).
- **Cannot Be Completed Locally:** Live PostgreSQL migration test, online `npm audit` / `pip-audit`, and live remote staging smoke tests.
