# SkinWise AI — Staging & Local Integration Test Report (Phase G)

**Date:** 2026-12-05

---

## 1. Local Automated Verification (Executed After Final Config Edits)

- **Frontend (`cd frontend-web`):**
  - `npm run lint`: **PASS** (`0` errors, `0` warnings)
  - `npx tsc --noEmit`: **PASS** (`0` errors)
  - `npm run build`: **PASS** (`1.79s`; `82.83 kB` entry + `vendor-react` `164.20 kB` + `vendor-icons` `26.80 kB` + 8 lazy route chunks)
  - `npm test`: **PASS** (`7` files, `19` passed)
- **Backend (`cd backend_api && .venv/bin/python -m pytest -q`):**
  - **`54 passed, 1 failed`**:
    - Registration, login, refresh rotation & reuse revocation, password reset, account deletion (`DELETE /api/v1/users/me`): **PASS**
    - Skin Profile (`SkinAssessment`, `SkinAnalysis`, `Progress`): **PASS**
    - Ingredient Intelligence, Formula Analyzer, Evidence Center: **PASS**
    - Smart Recommendations, Catalog, Comparison, BPOM: **PASS**
    - Skincare Routine & Safety Checks: **PASS**
    - Lumi AI Orchestrator fallback mode: **PASS**
    - Multi-image OCR scan E2E (`test_full_scan_multi_image_ocr_correction_confirm_and_idor`): **FAIL** in sandbox (`no_text_detected` because PaddleOCR/EasyOCR cannot write to `$HOME/.paddlex` / `$HOME/.EasyOCR`).

## 2. Remote Staging Checks (Not Executed — No Cloud Provisioning Yet)
- Remote HTTPS staging URL, live PostgreSQL `alembic upgrade head`, live external LLM/Vision/BPOM calls, and remote browser E2E against staging: **NOT TESTED** (requires explicit approval to provision Render + Vercel staging services and supply external keys).
