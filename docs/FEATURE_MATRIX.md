# SkinWise AI — Phase 0 Feature Matrix

Status Legend:
- **WORKING** — Implemented and verified in current codebase.
- **PARTIALLY WORKING** — Core logic exists, but missing target stack, persistence, or target sub-requirements.
- **SIMULATED / DEMO** — Uses curated local fixtures or fallback stubs instead of live external integration.
- **MISSING** — Not yet implemented; must be built in Phases 1–7.

| Module | Current Implementation | Status | Gaps vs. Target Specification | Target Phase |
| :--- | :--- | :--- | :--- | :--- |
| **1. Design System & 14-Item Nav** | Vanilla HTML/CSS 8-view dashboard (`index.html`) | PARTIALLY WORKING | Needs React + TypeScript + Vite + Tailwind CSS rebuild and expansion from 8 to 14 workspace/vault views. | Phase 1 |
| **2. AI Skin Assessment** | `backend/skin_assessment.py` + `js/live_camera.js` | PARTIALLY WORKING | Supports single-frame webcam/upload + OpenCV quality gate + epistemic separation; missing 3-angle (front/left/right) capture flow, DB persistence, and user consent ledger. | Phase 5 |
| **3. Universal Skincare Scanner** | `server.py` (`/api/scan/strict-extract`), `multi_engine_ocr.py`, `js/live_camera.js` | WORKING (Backend) / PARTIAL (UX) | Real PaddleOCR/EasyOCR + OpenCV BarcodeDetector + verbatim INCI verification work; needs React flow, explicit OCR confidence + matching confidence split, and unverified unknown-product DB save. | Phase 3 |
| **4. BPOM Verification Engine** | Barcode input in `js/app.js` checking 12 items in `products.js` + Open Beauty Facts | PARTIALLY WORKING | Only checks 12 hardcoded BPOM strings locally; no official BPOM adapter, no `verified / not_found / mismatch / unavailable` audit log, no dedicated page. | Phase 4 |
| **5. Ingredient Intelligence DB** | `js/data/ingredients.js` (36 monographs / 72 IDs) + `pubchem_service.py` | PARTIALLY WORKING | Needs migration to PostgreSQL `ingredients` & `evidence_references` tables with `concentration_information`, `last_verified_at`, and clear Regulatory vs Experimental vs Clinical vs Marketing separation. | Phase 6 |
| **6. Formula Analysis Engine** | `backend/formulation_analyzer.py` & `js/analyzer.js` (duplicated) | PARTIALLY WORKING | Unify into backend Python service; enforce 5-state interaction taxonomy (do not flag all active pairs as incompatible) and detailed ingredient dossiers. | Phase 6 |
| **7. AI Skincare Recommendations** | 4 static recommended cards on Overview | SIMULATED / PARTIAL | Needs dedicated view + deterministic weighted ranking (`30%` profile, `25%` concern, `20%` formula, `15%` sensitivity, `10%` routine) with missing-data disclosure. | Phase 6 |
| **8. Product Comparison** | `js/comparator.js` | WORKING (Client) | Needs backend-backed comparison including BPOM status, evidence strength, and active/unique/shared breakdown. | Phase 7 |
| **9. Smart Routine Builder** | None | MISSING | Build AM/PM routine generator, product ordering, frequency, irritation warnings, sunscreen reminder, manual edit & DB save. | Phase 7 |
| **10. Skin Progress Tracker** | SVG trend chart in `skin-assessment` (in-memory only) | PARTIALLY WORKING | Needs dedicated view, periodic multi-date photo history, side-by-side visual comparison, and PostgreSQL persistence. | Phase 7 |
| **11. My Collection & Expiry/PAO** | `js/collection.js` (`localStorage`) + SQLite `products` | PARTIALLY WORKING | Missing purchase date, expiry date, PAO tracking, archive toggle, edit details, and routine linkage. | Phase 7 |
| **12. Scientific Evidence Center** | Inline citations inside modals/monographs | PARTIALLY WORKING | Needs dedicated searchable Evidence Center showing title, author/institution, date, URL/DOI, classification, and review date. | Phase 7 |
| **13. AI Skincare Assistant** | `backend/llm_service.py` + `js/assistant.js` | REQUIRES CONFIG | Works with `.env` Gemini/OpenAI keys + local fallback; needs grounding across routines, BPOM, expiry, and removal of frontend `localStorage` API key storage. | Phase 2 & 7 |
| **14. Auth, Security & Migrations** | None | MISSING | Needs JWT auth, user isolation, upload size/MIME validation, rate limiting, and Alembic PostgreSQL migrations. | Phase 2 & 8 |
| **15. Demonstration Mode** | Demo specimen buttons & offline fallback flag | PARTIALLY WORKING | Needs global, clearly labeled `DEMO` mode banner and end-to-end guided demo journey isolated from live BPOM/OCR records. | Phase 1–7 |
