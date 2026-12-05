# SkinWise AI — Public Exhibition Demo Security Checklist

**Date:** 2026-12-05

---

| Check | Status | Notes |
| --- | --- | --- |
| User data isolation & IDOR protection | **PASS** | Verified across assessments, analyses, scans, routines, progress, collections (`user_id == current_user.id`) |
| Private image URLs blocked from public access | **PASS** | Images require Bearer JWT + ownership check + `resolve_private_storage_path` containment |
| Server-side secrets only | **PASS** | `0` API keys or JWT secrets in `frontend-web/src/` |
| API docs disabled in production | **PASS** | `APP_ENV=production` sets `openapi_url=None`, `docs_url=None` |
| Auth & general rate limiting | **PASS** | `AUTH_RATE_LIMIT_PER_MINUTE=30`, `RATE_LIMIT_PER_MINUTE=120` |
| Image magic-byte, size & pixel-bomb validation | **PASS** | JPEG/PNG/WEBP magic bytes, `10 MB` max, `4096px` / `16M px` cap |
| Security headers (`CSP`, `X-Frame-Options`, `nosniff`, `no-store`) | **PASS** | Applied by `SecurityHeadersMiddleware` + `frontend-web/vercel.json` |
| Demo privacy notice visible to visitors | **PASS** | Added concise non-diagnostic & test-account notice in [`AppShell.tsx`](file:///Users/jhessen/AI/frontend-web/src/components/layout/AppShell.tsx#L41) footer |
| Demo account & file deletion (`DELETE /api/v1/users/me`) | **PASS** | Verified in `test_phase_d_security.py` |
| Online CVE audit (`npm audit` / `pip-audit`) | **BLOCKED** | Requires networked terminal prior to public exhibition |
