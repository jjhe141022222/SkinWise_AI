# SkinWise AI — Phase 0 Repository Audit

**Audit Date:** 2026-12-05  
**Repository Root:** `/Users/jhessen/AI`  
**Audit Scope:** Complete read-only inspection of current source files, backend services, frontend modules, database schema, security posture, and dependencies prior to executing the Phase 1–8 rebuild.

---

## 1. Executive Summary

The existing SkinWise AI repository is a functional **vanilla ES6 + Python `ThreadingHTTPServer` prototype** (~26,785 lines of source across root HTML/CSS/JS and `backend/`, including the generated `js/app.bundle.js`). It already contains valuable domain logic—specifically OpenCV image preprocessing, PaddleOCR/EasyOCR strict INCI extraction, skin optical surface analysis with epistemic separation, PubChem/Open Beauty Facts lookups, a curated 36-monograph/72-ID ingredient registry (`js/data/ingredients.js`), and 12 Indonesian/global reference products (`js/data/products.js`).

However, the current codebase has **architectural, security, persistence, and feature-completeness gaps** relative to the target production platform:
- **No React / TypeScript / Vite / Tailwind CSS** frontend yet (monolithic `index.html` of 1,600 lines + `js/app.js` of 3,879 lines).
- **No FastAPI / Pydantic / PostgreSQL / Alembic** backend yet (uses stdlib `http.server.ThreadingHTTPServer` and local `sqlite3` with only 2 tables: `products` and `product_ingredients`).
- **No authentication, authorization, or per-user data isolation**, no rate limiting, and optional user LLM keys stored in browser `localStorage`.
- **Several target modules do not yet exist** as dedicated modules: BPOM Verification Engine (currently only 12 hardcoded local BPOM strings inside `products.js`), Routine Builder (AM/PM), Product Expiry / PAO Monitoring, Dedicated Skin Progress Tracker (multi-angle front/left/right capture), Explainable Weighted Recommendation Ranking view, and Dedicated Scientific Evidence Center.

---

## 2. Current Technology Stack

| Layer | Current Implementation | Target Stack (Phase 1–8) |
| :--- | :--- | :--- |
| **Frontend UI** | Static HTML (`index.html`, 1,600 LOC), Vanilla CSS (`css/main.css`, `components.css`, `responsive.css`), Vanilla ES6 Modules (`js/*.js`) + custom bundler (`scripts/build_bundle.py` -> `js/app.bundle.js`) | React + TypeScript + Vite + Tailwind CSS |
| **Backend API** | Python 3.9 stdlib `http.server.ThreadingHTTPServer` (`backend/server.py`, 533 LOC) | Python + FastAPI + Pydantic v2 (`2.13.5` already in `venv`) |
| **Database** | Local SQLite (`backend/data/skinwise_relational.db`) with 2 tables (`products`, `product_ingredients`) + JSON file (`user_profile.json`) + browser `localStorage` | PostgreSQL (Supabase-compatible) + SQLAlchemy/SQLModel + Alembic migrations (19 relational tables) |
| **Computer Vision & OCR** | `opencv-contrib-python` (`4.10.0.84`), `opencv-python-headless` (`5.0.0.93`), `paddleocr` (`3.7.0`), `paddlepaddle` (`3.3.1`), `easyocr` (`1.7.2`), `torch` (`2.8.0`), optional Google Cloud Vision REST, client Tesseract.js CDN | OpenCV + PaddleOCR primary adapter + EasyOCR/Cloud Vision fallback adapters + explicit OCR confidence & manual correction |
| **AI / LLM** | `backend/llm_service.py` (direct `urllib` calls to Gemini / OpenAI REST + deterministic `FormulationAnalyzer` fallback) | Provider-independent LLM service + deterministic scientific rule engine + structured JSON responses |
| **External Scientific APIs** | `backend/pubchem_service.py` (NIH PubChem PUG REST + Open Beauty Facts v2) | Retained & wrapped in FastAPI service layer with caching |
| **Testing** | Ad-hoc scripts (`accuracy_benchmark.py`); no `pytest`, `vitest`, or `playwright` installed in `venv` | Pytest + Vitest + Playwright + API integration tests |

---

## 3. Repository Directory & Asset Inventory

### Active Frontend (Root)
- `index.html` (1,600 lines) — 8-view SPA shell (`overview`, `skin-assessment`, `ingredient-intelligence`, `formula-analysis`, `product-comparison`, `ai-assistant`, `my-collection`, `settings`).
- `css/main.css` (621), `css/components.css` (1,760), `css/responsive.css` (134) — Warm ivory/sage/forest clinical design system.
- `js/app.js` (3,879) — Monolithic application controller handling routing, DOM rendering, events, and API calls.
- `js/analyzer.js` (705), `js/encyclopedia.js` (980), `js/comparator.js` (321), `js/assistant.js` (306), `js/collection.js` (264), `js/profile.js` (126), `js/live_camera.js` (449), `js/api_client.js` (49), `js/icons.js` (71).
- `js/data/ingredients.js` (1,293), `js/data/interactions.js` (224), `js/data/products.js` (247).
- `scripts/build_bundle.py` -> `js/app.bundle.js` (9,058 lines) — `file://` resilience bundle.

### Legacy / Duplicated Directory (`frontend/`)
- `frontend/js/api.js`, `frontend/js/components/formulation.js`, `frontend/js/components/scanner.js`, `frontend/js/data/ingredients.js`, `frontend/js/data/interactions.js`, `frontend/js/data/sample_products.js`.
- **Finding:** `frontend/` is an orphaned earlier prototype not referenced by `index.html` or `backend/server.py`. Its data files duplicate `js/data/*.js` and should be archived/removed only after confirming no unique records remain.

### Backend (`backend/`)
- `server.py` (533) — HTTP routing (8 GET routes, 11 POST routes) + static asset serving with CORS `*` and `no-store`.
- `database.py` (232) — SQLite adapter (`products`, `product_ingredients`) and `user_profile.json` persistence; checks `SUPABASE_URL` / `SUPABASE_ANON_KEY` env vars.
- `skin_assessment.py` (437) — OpenCV optical quality gate + 8 surface appearance metrics + strict 4-part epistemic separation (`1_visual_observations`, `2_user_reported_information`, `3_ai_generated_interpretation`, `4_measurement_based_limitations`) + in-memory `progress_history` (lost on server restart).
- `multi_engine_ocr.py` (498), `image_processing.py` (298), `ingredient_region_detector.py` (482), `exact_ocr_extractor.py` (267), `inci_validator.py` (347), `completeness_checker.py` (83), `multi_image_stitcher.py` (104), `data_integrity.py` (102), `ocr_service.py` (197).
- `formulation_analyzer.py` (328), `llm_service.py` (367), `pubchem_service.py` (163), `accuracy_benchmark.py` (260).
- `backend/data/skinwise_relational.db`, `backend/data/user_profile.json`, `backend/data/IMG_8641.jpg`.

### Operational Artifacts
- `cloudflared` (binary in root), `start_server.sh`, `.env.example`, `.gitignore`.

---

## 4. Duplication & Architectural Debt

1. **Dual Logic Between JS and Python:** `js/analyzer.js` and `backend/formulation_analyzer.py` duplicate HEO classification, compatibility scoring, and synergy/conflict rules independently. In the rebuild, deterministic formula analysis and ranking must live authoritatively in backend Python services with typed JSON schemas consumed by the React frontend.
2. **Orphaned `frontend/` Folder:** Duplicates components and data files from an earlier iteration.
3. **In-Memory Volatile State:** `SkinConditionAssessor.progress_history` in `skin_assessment.py`, `OCR_FAST_CACHE` in `server.py`, and `PubChemAndBarcodeService` caches are RAM-only and lost on restart; user collections and chat logs live only in browser `localStorage` (`js/collection.js`).
4. **Monolithic `app.js` & `index.html`:** Mixing view templates, state, and DOM imperative queries makes adding 14 views (including Routine Builder, BPOM Verification, Expiry Tracking, and Scientific Evidence) brittle without React + TypeScript component boundaries.

---

## 5. Security, Privacy & Configuration Audit

| Area | Current State | Risk / Gap | Required Phase 2/8 Remediation |
| :--- | :--- | :--- | :--- |
| **API Keys in Frontend** | `js/collection.js` (`KEYS.LLM_CONFIG`) and `js/app.js` store optional user-entered `apiKey` in `localStorage` and send `api_key` in JSON request bodies to `/api/assistant/chat` and `/api/llm/test-connection`. No hardcoded vendor keys exist in source. | Medium — XSS or shared device could read `localStorage` API keys; per Section 18, keys must never live in frontend storage. | Store provider keys exclusively in server-side `.env` / secrets vault (or encrypted server-side session config). |
| **Authentication & Authorization** | None. All `/api/*` endpoints are unauthenticated single-tenant routes. | High — Multi-user privacy, facial image protection, and user collections cannot be isolated. | Implement JWT/session authentication, password hashing, and row-level ownership checks in FastAPI. |
| **CORS & Rate Limiting** | `Access-Control-Allow-Origin: *` on all routes; zero rate limiting. | Medium — Open to cross-site abuse and costly OCR/LLM endpoint flooding. | Restrict CORS to configured origins and add FastAPI rate limiting middleware. |
| **Upload Validation & Size Limits** | `server.py` reads arbitrary `Content-Length` JSON bodies (`base64` images) without strict byte-size caps or MIME/magic-byte validation. | Medium — Large uploads can exhaust memory. | Enforce strict max file size (e.g., 10 MB), allowed image formats (JPEG/PNG/WEBP), and Pydantic validation. |
| **Facial Image Privacy** | Processed in RAM via `skin_assessment.py`, but lacks user-scoped private storage, explicit timestamped consent ledger, and per-record deletion DB backing. | High — Personal facial images require explicit consent records, private storage, and deletion controls. | Add `skin_assessment_images` table, explicit consent enforcement, private encrypted/local storage, and delete endpoints. |
| **Git Hygiene** | `.env` is properly in `.gitignore`; `backend/data/skinwise_relational.db` and `user_profile.json` are currently tracked/untracked in git status. | Low/Medium — Runtime DB files should not be committed with user data. | Ignore runtime SQLite/user uploads in `.gitignore` and use Alembic migrations for PostgreSQL. |
