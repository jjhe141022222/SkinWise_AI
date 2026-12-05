# SkinWise AI — Phase D Security & Privacy Hardening Report

**Date:** 2026-12-05  
**Audit Reference:** [`SKINWISE_SECURITY_AUDIT.md`](file:///Users/jhessen/AI/docs/SKINWISE_SECURITY_AUDIT.md)  
**Privacy Reference:** [`SKINWISE_PRIVACY_REPORT.md`](file:///Users/jhessen/AI/docs/SKINWISE_PRIVACY_REPORT.md)

---

## 1. Issues Found & Fixed

| ID | Severity | Issue | Fix Implemented |
| --- | --- | --- | --- |
| **H1** | High | Refresh-token reuse did not revoke the user's active token family | Updated [`refresh_access_token`](file:///Users/jhessen/AI/backend_api/app/api/v1/endpoints/auth.py#L78-L105) to revoke all active `RefreshToken` rows for `rt.user_id` when a previously revoked token is replayed |
| **H2** | High | No full account + private file deletion workflow | Added `DELETE /api/v1/users/me` in [`users.py`](file:///Users/jhessen/AI/backend_api/app/api/v1/endpoints/users.py#L54-L108) to delete private uploaded files and all user-owned records + account |
| **H3** | High | Rate limiter lacked trusted-proxy parsing, bounded memory pruning, and stricter `/auth/` limits | Updated [`middleware/security.py`](file:///Users/jhessen/AI/backend_api/app/middleware/security.py) with `extract_client_ip` (`TRUSTED_PROXIES`), `AUTH_RATE_LIMIT_PER_MINUTE=30`, and stale-bucket pruning; updated [`conftest.py`](file:///Users/jhessen/AI/backend_api/tests/conftest.py#L10) for test suite isolation |
| **M1** | Medium | Weak password complexity & active sessions kept after password reset | Added `_validate_password_strength` (letter + digit) in [`schemas.py`](file:///Users/jhessen/AI/backend_api/app/schemas/schemas.py#L6-L31) and active refresh-token revocation in [`confirm_password_reset`](file:///Users/jhessen/AI/backend_api/app/api/v1/endpoints/auth.py#L146-L154) |
| **M2** | Medium | Missing `CSP`, `Permissions-Policy`, `HSTS`, `no-store` on private routes, and prod docs disabled | Updated [`SecurityHeadersMiddleware`](file:///Users/jhessen/AI/backend_api/app/middleware/security.py#L56-L71) and [`main.py`](file:///Users/jhessen/AI/backend_api/app/main.py#L30-L36) |
| **M3** | Medium | Missing image dimension/pixel decompression-bomb limit & canonical path containment | Added `MAX_IMAGE_DIMENSION`, `MAX_IMAGE_PIXELS`, and `resolve_private_storage_path` in [`preprocessing.py`](file:///Users/jhessen/AI/backend_api/app/services/ocr/preprocessing.py) and wired into [`skin_analysis.py`](file:///Users/jhessen/AI/backend_api/app/api/v1/endpoints/skin_analysis.py) and [`skin_assessment.py`](file:///Users/jhessen/AI/backend_api/app/api/v1/endpoints/skin_assessment.py) |
| **M4** | Medium | Gemini key passed in URL query string; `SensitiveDataFilter` missed `Bearer` / `?key=` / args | Updated [`orchestrator.py`](file:///Users/jhessen/AI/backend_api/app/services/ai/orchestrator.py#L150-L162) to use `x-goog-api-key` header and hardened [`logging.py`](file:///Users/jhessen/AI/backend_api/app/core/logging.py) |
| **L1** | Low | Docker container ran as `root`; `.env.example` lacked security variables | Added non-root `appuser` to [`Dockerfile`](file:///Users/jhessen/AI/backend_api/Dockerfile) and documented security vars in [`.env.example`](file:///Users/jhessen/AI/.env.example) |

---

## 2. Issues Remaining & External Requirements

- **Pre-existing OCR Test Failure:** `tests/test_phase3_scanner_ocr.py::test_full_scan_multi_image_ocr_correction_confirm_and_idor` failed both before and after Phase D (`assert 'no_text_detected' == 'completed'`), as synthetic JPEG text is not recognized by the local OCR pipeline in this offline environment.
- **Online Vulnerability Audit (`pip-audit` / `npm audit`):** Not executed against online CVE advisories because the sandbox has no network access; package versions were inspected locally via `pip list`.
- **External Credentials & Production Configuration Required Before Launch:**
  - `SECRET_KEY` (strong random 32+ char key with `APP_ENV=production`)
  - `FRONTEND_ORIGIN` (exact production origin(s))
  - `TRUSTED_PROXIES` (reverse-proxy IP/CIDR when deployed behind Nginx/ALB/Cloudflare)
  - Optional provider keys (`OPENAI_API_KEY`, `GEMINI_API_KEY`, `GOOGLE_CLOUD_VISION_API_KEY`, `BPOM_SATUDATA_API_URL`, `BPOM_SATUDATA_API_KEY`)
  - Legal privacy policy / terms review for regulatory compliance.

---

## 3. Tests Executed After Final Code Edit

- **Backend (`cd backend_api && .venv/bin/python -m pytest -q`):** `54 passed, 1 failed`
  - All `7` new Phase D security tests in [`test_phase_d_security.py`](file:///Users/jhessen/AI/backend_api/tests/test_phase_d_security.py) passed (refresh-token reuse family revocation, password strength, `DELETE /api/v1/users/me` cleanup, security headers, trusted-proxy IP extraction, path-traversal containment, log redaction).
  - `1` pre-existing failure: `tests/test_phase3_scanner_ocr.py::test_full_scan_multi_image_ocr_correction_confirm_and_idor`.
- **Frontend (`cd frontend-web`):**
  - `npm run lint`: Passed (`0` errors, `0` warnings)
  - `npx tsc --noEmit`: Passed (`0` errors)
  - `npm run build`: Passed (`dist/assets/index-wWL-lk8G.css` 39.23 kB, `dist/assets/index-BLqjF74E.js` 474.85 kB)
  - `npm test`: Passed (`7` test files, `19` tests passed)
- **Source Secret Scan:** `0` hardcoded API keys or private keys in `backend_api/app` and `frontend-web/src`.
