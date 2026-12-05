# Phase 9.5 — Security Audit Report

## 1. Verified Security Controls
- **Authentication & Token Integrity**: Argon2id password hashing + HS256 JWT access tokens (`15` min default, `leeway=10`) + SHA-256 hashed refresh tokens with rotation (`test_jwt_auth.py` `3/3` passed).
- **Authorization & IDOR Protection**: Strict `user_id == current_user.id` ownership checks (`403 Forbidden`) verified across scans, BPOM verification records, skin assessments, skin profiles, facial skin analyses, progress records, formula analyses, recommendations, routines, routine logs, and private `USER_SUBMITTED` products.
- **Admin RBAC**: `require_admin` (`ADMIN` role) enforced on `/api/v1/admin/catalog/*`, `/api/v1/admin/bpom/*`, and `record_status="VERIFIED"` creation (`403` for regular users).
- **Private Facial & Scan Image Access**: Stored outside static web roots under `PRIVATE_STORAGE_DIR`, streamed only via authenticated owner-checked endpoints, and deleted from disk on `DELETE`.
- **Middleware & Upload Limits**: `SecurityHeadersMiddleware`, `RequestSizeLimitMiddleware` (`10 MB` cap), `RateLimiterMiddleware` (`120 req/min`), and `CORSMiddleware` (`*` stripped when `APP_ENV=production`).
- **Frontend Bundle Secret Scan**: Verified `grep` across `frontend-web/src/` and rebuilt `frontend-web/dist/` returned **`BUNDLE_CLEAN_NO_SECRETS`** (`0` API keys, `0` admin credentials, `0` signing secrets).
- **Production Secret Guard**: `Settings.validate_secret_key` in `backend_api/app/core/config.py` rejects default or `< 32`-char `SECRET_KEY` when `APP_ENV=production`.
