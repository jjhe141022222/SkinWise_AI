# SkinWise AI — Performance Audit & Phase D Finding Verification (Phase E)

**Date:** 2026-12-05

---

## 1. Phase D Security Findings Verification

| ID | Original Severity | Finding | Phase E Classification | Verification Evidence |
| --- | --- | --- | --- | --- |
| **H1** | High | Refresh-token reuse detection missing | **Fixed** | Verified in `test_phase_d_security.py::test_refresh_token_reuse_revokes_token_family` |
| **H2** | High | Missing full account & private file deletion workflow | **Fixed** | `DELETE /api/v1/users/me` verified in `test_phase_d_security.py::test_account_deletion_removes_user_tokens_and_private_files` |
| **H3** | High | Rate limiter proxy spoofing, unbounded memory, auth limits | **Fixed** | `extract_client_ip`, `_prune_stale`, and `AUTH_RATE_LIMIT_PER_MINUTE` verified in `middleware/security.py` |
| **M1** | Medium | Weak password complexity & post-reset active sessions | **Fixed** | Verified in `schemas.py` and `auth.py::confirm_password_reset` |
| **M2** | Medium | Incomplete security headers & prod docs exposure | **Fixed** | Verified in `test_phase_d_security.py::test_security_headers_present_and_no_store_on_auth` and `main.py` |
| **M3** | Medium | Image decompression-bomb guard & path containment | **Fixed** | `MAX_IMAGE_DIMENSION`, `MAX_IMAGE_PIXELS`, and `resolve_private_storage_path` verified |
| **M4** | Medium | Gemini key in URL query & log redaction gaps | **Fixed** | `x-goog-api-key` header in `orchestrator.py`; `SensitiveDataFilter` verified in unit test |
| **L1** | Low | Root container user & `.env.example` gaps | **Fixed** | Non-root `appuser` added to `Dockerfile`; security vars documented in `.env.example` |

**Unresolved Critical / High Vulnerabilities Carried Forward:** None (`0`).  
**Remaining External Verification Gap:** Online CVE scans (`npm audit` and `pip-audit`) could not run in this offline sandbox (`ENOTFOUND registry.npmjs.org`; `pip_audit` not installed).

---

## 2. Backend OCR Test Failure Investigation

- **Failing Test:** `tests/test_phase3_scanner_ocr.py::test_full_scan_multi_image_ocr_correction_confirm_and_idor` (`Expected: 'completed'`, `Actual: 'no_text_detected'`).
- **Root Cause Verified:**
  1. **Environment/Sandbox Constraint (Primary):** Direct provider check showed both OCR engines return `available=False` inside the sandbox because cache/model directories outside the workspace are not writable (`PaddleOcrProvider`: `[Errno 1] Operation not permitted: '/Users/jhessen/.paddlex/temp'`; `EasyOcrProvider`: `[Errno 1] Operation not permitted: '/Users/jhessen/.EasyOCR/model'`). Thus `OcrOrchestrator` honestly reports `no_text_detected` without fabricating OCR output.
  2. **Secondary Fallback Bug Found in [`ocr_orchestrator.py`](file:///Users/jhessen/AI/backend_api/app/services/ocr/ocr_orchestrator.py#L54-L65):** When `PaddleOcrProvider` is available (`p_res.available=True`) but returns zero lines (`not p_res.lines`), `OcrOrchestrator` ran `EasyOcrProvider` and appended it only to `secondary_results` without promoting `p_res = e_res`, leaving `combined_raw` empty.

---

## 3. Baseline Performance Audit

- **Frontend Bundle (Before Optimization):**
  - Single monolithic JS bundle: `dist/assets/index-BLqjF74E.js` — **`474.85 kB`** (`127.37 kB` gzip)
  - CSS bundle: `dist/assets/index-wWL-lk8G.css` — **`39.23 kB`** (`7.69 kB` gzip)
  - Root cause: [`App.tsx`](file:///Users/jhessen/AI/frontend-web/src/App.tsx) eagerly imports all 8 page/hub components and [`vite.config.ts`](file:///Users/jhessen/AI/frontend-web/vite.config.ts) does not define vendor `manualChunks`.
- **Backend Query & DB Bottlenecks:**
  - [`assistant.py`](file:///Users/jhessen/AI/backend_api/app/api/v1/endpoints/assistant.py#L58) calls `db.query(Ingredient).all()` on every `/assistant/chat` request, loading full ORM objects when only 4 text columns are needed.
  - [`session.py`](file:///Users/jhessen/AI/backend_api/app/db/session.py#L19-L25) enables `PRAGMA foreign_keys=ON` on SQLite but does not configure `PRAGMA journal_mode=WAL` / `PRAGMA synchronous=NORMAL` for concurrent reads/writes.
