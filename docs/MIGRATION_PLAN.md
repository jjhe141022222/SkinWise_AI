# SkinWise AI — Phased Migration & Rebuild Plan

**Strategy:** Incremental, non-destructive migration. The existing vanilla application (`index.html`, `js/`, `css/`, `backend/`) remains intact and runnable on port `3000` while the target FastAPI + PostgreSQL + React/TypeScript platform is built in dedicated directories (`backend_api/`, `frontend-web/`) and cut over only after Phase 8 verification.

---

## Phase Overview & Gates

### Phase 0 — Repository Audit & Architecture (COMPLETE)
- Deliverables: `docs/REPOSITORY_AUDIT.md`, `docs/SYSTEM_ARCHITECTURE.md`, `docs/FEATURE_MATRIX.md`, `docs/MIGRATION_PLAN.md`.
- Gate: Wait for user confirmation before modifying application architecture.

### Phase 1 — Design System & React/TS Frontend Foundation
- Scaffold `frontend-web/` with Vite + React + TypeScript + Tailwind CSS.
- Configure exact design tokens (`#52796F`, `#244A40`, `#84A98C`, `#F4F1DE`, `#FAF8F5`, `#1E2528`).
- Build responsive AppShell with 14 navigation items (`WORKSPACE` + `INTELLIGENCE & VAULT`), explicit `DEMO` mode badge, and shared UI primitives (cards, badges, modals, camera viewport, charts).
- Verification: `npm run build` + `vitest` component smoke tests + responsive viewport check.

### Phase 2 — FastAPI Backend, PostgreSQL Schema, Auth & Security
- Scaffold `backend_api/` with FastAPI + Pydantic v2 + SQLAlchemy + Alembic.
- Create Alembic migrations for all 19 relational tables and seed `ingredients`, `ingredient_interactions`, `evidence_references`, and `products` (preserving all 36 monographs and 12 catalog products from `js/data/`).
- Implement JWT auth (`/api/v1/auth/register`, `/login`, `/me`), rate limiting, file upload size/MIME guards, and server-only secrets management.
- Verification: `pytest` auth, migration, and CRUD integration tests.

### Phase 3 — Universal Skincare Scanner & Multi-Engine OCR
- Port and modularize `image_processing.py`, `ingredient_region_detector.py`, `exact_ocr_extractor.py`, `multi_engine_ocr.py`, `inci_validator.py`, `completeness_checker.py` into `backend_api/app/services/ocr/`.
- Add `PaddleOCRAdapter`, `EasyOCRAdapter`, `CloudVisionAdapter`, OpenCV `BarcodeDetector` + QR scanner, and unknown-product persistence (`is_verified_catalog=false`).
- Verification: `pytest` OCR pipeline accuracy & API tests + Playwright scanner flow.

### Phase 4 — BPOM Verification Engine
- Build `BPOMVerificationService` supporting official/authorized BPOM data lookups + transparent official lookup fallback when live upstream BPOM is unavailable.
- Implement exact `verified`, `not_found`, `mismatch`, and `unavailable` states with timestamped `product_registrations` records.
- Verification: `pytest` state-machine tests + UI verification flow.

### Phase 5 — Skin Assessment Engine
- Port `skin_assessment.py` into `backend_api/app/services/vision/`.
- Support front/left/right facial view capture, explicit camera permission & consent ledger, optical quality rejection, 6 visual surface descriptors, and questionnaire fusion.
- Store private facial images with access control and instant delete APIs.
- Verification: `pytest` quality-gate & consent tests + Playwright UI flow.

### Phase 6 — Ingredient Intelligence, Formula Analysis & Recommendation Engine
- Expose normalized Ingredient DB & Evidence endpoints (`/api/v1/ingredients`, PubChem proxy).
- Unify Formula Analysis on backend with 5-state interaction classification and full ingredient dossiers.
- Build deterministic weighted Recommendation Engine (`30%` profile, `25%` concern, `20%` formula, `15%` sensitivity, `10%` routine) with missing-data transparency.
- Verification: `pytest` deterministic scoring & interaction classification tests.

### Phase 7 — Comparison, Routine Builder, Collection/Expiry, Progress Tracker, Evidence Center & AI Assistant
- Build AM/PM Routine Builder with conflict/sunscreen alerts.
- Build My Collection with purchase date, expiry date, PAO countdown, and archive controls.
- Build Skin Progress Tracker, Product Comparison, Scientific Evidence Center, and context-grounded AI Assistant.
- Verification: End-to-end journey tests covering the full 9-step user/demo flow.

### Phase 8 — Automated Testing, Security Hardening & Deployment Cutover
- Full Pytest + Vitest + Playwright E2E suite, security audit (zero frontend secrets, auth checks, rate limits), and production startup/deployment scripts.
- Archive legacy `frontend/` directory and cut over root serving to `frontend-web/dist` + `backend_api`.

---

## External Credentials / Services Needed Later
- **PostgreSQL / Supabase URL** (or local PostgreSQL instance for relational storage).
- **Optional LLM Key (`GEMINI_API_KEY` or `OPENAI_API_KEY`)** configured in server `.env` for live AI Assistant responses.
- **Optional `GOOGLE_CLOUD_VISION_API_KEY`** for cloud OCR fallback alongside local PaddleOCR/EasyOCR.
- **Authorized BPOM API / dataset endpoint** (if live automated BPOM queries are enabled; otherwise the engine uses verified local registry + transparent official lookup fallback).
