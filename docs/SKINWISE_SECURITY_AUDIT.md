# SkinWise AI — Initial Security Audit (Phase D)

**Date:** 2026-12-05  
**Scope:** FastAPI backend (`backend_api/`), React + TypeScript frontend (`frontend-web/`), database models, file uploads/storage, AI orchestration, middleware, environment templates, and deployment configuration.

---

## 1. Existing Security Controls Verified

- **Password Hashing:** [`security.py`](file:///Users/jhessen/AI/backend_api/app/core/security.py) uses `argon2-cffi` (`PasswordHasher`) and constant-time verification.
- **JWT & Refresh Token Hashing:** Access tokens are short-lived (`15` min default, `HS256`, explicit `type="access"` check); refresh tokens and password-reset tokens are stored as SHA-256 hashes (`hash_token`).
- **Frontend Token Handling:** [`api-client.ts`](file:///Users/jhessen/AI/frontend-web/src/services/api-client.ts) stores `inMemoryAccessToken` in memory rather than `localStorage`; no backend API keys or secrets exist in `frontend-web/src/`.
- **Ownership Isolation:** User-owned resources (`SkinAssessment`, `SkinAnalysis`, `ProductScan`, `SkincareRoutine`, `SkinProgressRecord`, `UserProfile`) filter by `user_id == current_user.id`.
- **Upload Magic-Byte Validation:** [`preprocessing.py`](file:///Users/jhessen/AI/backend_api/app/services/ocr/preprocessing.py) validates JPEG/PNG/WEBP magic bytes and OpenCV decoding.
- **Admin Role Guard:** [`users.py`](file:///Users/jhessen/AI/backend_api/app/api/v1/endpoints/users.py) (`GET /users`) and [`admin_bpom.py`](file:///Users/jhessen/AI/backend_api/app/api/v1/endpoints/admin_bpom.py) require `Depends(require_admin)`.

---

## 2. Vulnerabilities & Gaps Identified (Before Remediation)

### Critical
- None identified in the current codebase (no hardcoded secrets in source, no unauthenticated admin endpoints, no SQL string concatenation).

### High
1. **H1 — Missing Refresh-Token Reuse Detection ([`auth.py`](file:///Users/jhessen/AI/backend_api/app/api/v1/endpoints/auth.py#L78-L96))**
   - Replaying a previously rotated (`revoked_at IS NOT NULL`) refresh token only rejects that single request without revoking the user's active refresh-token family.
2. **H2 — Missing Full Account Deletion & File-Cleanup Workflow ([`users.py`](file:///Users/jhessen/AI/backend_api/app/api/v1/endpoints/users.py), [`profiles.py`](file:///Users/jhessen/AI/backend_api/app/api/v1/endpoints/profiles.py))**
   - `DELETE /api/v1/profiles/me` only deletes the `UserProfile` record. There is no `DELETE /api/v1/users/me` endpoint to delete the user account, revoke active tokens, and clean up private uploaded images and personal records.
3. **H3 — Rate Limiter Trusted-Proxy Handling, Memory Growth, and Auth Brute-Force Limits ([`middleware/security.py`](file:///Users/jhessen/AI/backend_api/app/middleware/security.py#L39-L60))**
   - `RateLimiterMiddleware` uses `request.client.host` without `TRUSTED_PROXIES` / `X-Forwarded-For` support, retains stale IP buckets indefinitely in `self._hits`, and applies the same `120/min` threshold to `/api/v1/auth/*` endpoints.

### Medium
4. **M1 — Password Complexity & Post-Reset Session Revocation ([`schemas.py`](file:///Users/jhessen/AI/backend_api/app/schemas/schemas.py#L6-L28), [`auth.py`](file:///Users/jhessen/AI/backend_api/app/api/v1/endpoints/auth.py#L124-L141))**
   - Registration and password reset only check `min_length=8` without requiring letter+digit complexity.
   - `confirm_password_reset` does not revoke existing active `RefreshToken` rows for the user.
5. **M2 — Incomplete Security Headers & Production Docs Exposure ([`middleware/security.py`](file:///Users/jhessen/AI/backend_api/app/middleware/security.py#L12-L20), [`main.py`](file:///Users/jhessen/AI/backend_api/app/main.py#L30-L36))**
   - Missing `Content-Security-Policy`, `Permissions-Policy`, `Strict-Transport-Security` (in production), and `Cache-Control: no-store` on private user routes.
   - `/api/v1/docs` and `/api/v1/openapi.json` remain enabled when `APP_ENV == "production"`.
6. **M3 — Image Decompression-Bomb Guard & Canonical Storage-Path Containment ([`preprocessing.py`](file:///Users/jhessen/AI/backend_api/app/services/ocr/preprocessing.py#L17-L34), [`skin_analysis.py`](file:///Users/jhessen/AI/backend_api/app/api/v1/endpoints/skin_analysis.py), [`skin_assessment.py`](file:///Users/jhessen/AI/backend_api/app/api/v1/endpoints/skin_assessment.py), [`scans.py`](file:///Users/jhessen/AI/backend_api/app/api/v1/endpoints/scans.py))**
   - `validate_image_bytes` does not cap decoded image dimensions/pixel count (`MAX_IMAGE_PIXELS` / `MAX_IMAGE_DIMENSION`) before processing.
   - Stored file reads/deletes do not explicitly verify `os.path.realpath(key)` stays inside `os.path.realpath(PRIVATE_STORAGE_DIR)`.
7. **M4 — Gemini API Key in Query String & Log Filter Gaps ([`orchestrator.py`](file:///Users/jhessen/AI/backend_api/app/services/ai/orchestrator.py#L150-L159), [`logging.py`](file:///Users/jhessen/AI/backend_api/app/core/logging.py#L5-L15))**
   - `_call_gemini` passes `?key={api_key}` in the URL instead of the `x-goog-api-key` header.
   - `SensitiveDataFilter` only redacts `record.msg` (not formatted `record.getMessage()` / `Bearer` tokens / `?key=` query strings).

### Low
8. **L1 — Container Non-Root User & `.env.example` Completeness ([`Dockerfile`](file:///Users/jhessen/AI/backend_api/Dockerfile), [`.env.example`](file:///Users/jhessen/AI/.env.example))**
   - `Dockerfile` runs as `root`.
   - Root `.env.example` omits backend security settings (`APP_ENV`, `SECRET_KEY`, `FRONTEND_ORIGIN`, `TRUSTED_PROXIES`, `AUTH_RATE_LIMIT_PER_MINUTE`, `PRIVATE_STORAGE_DIR`).

---

## 3. Baseline Test Snapshot (Pre-Hardening)
- Backend `pytest`: `47 passed, 1 failed` (`tests/test_phase3_scanner_ocr.py::test_full_scan_multi_image_ocr_correction_confirm_and_idor`: `assert 'no_text_detected' == 'completed'`).
- Source secret scan (`AIza...`, `sk-...`, private keys): `0` matches in `backend_api/app` and `frontend-web/src`.
