# SkinWise AI — Privacy & Data Protection Report (Phase D)

**Date:** 2026-12-05  
**Scope:** User ownership isolation, image storage & deletion, AI data minimization, logging hygiene, and frontend secret exposure.

---

## 1. User Ownership & Private Data Access
- All private user endpoints (`skin_assessment`, `skin_analysis`, `scans`, `routines`, `progress`, `profiles/me`, `users/me`, `collections`, `recommendations`, `assistant`) enforce `Depends(get_current_user)` and filter queries by `user_id == current_user.id`.
- Private image retrieval endpoints (`/skin-assessment/{id}/images/{image_id}/content`, `/skin-analysis/{id}/image`, `/scans/{id}/images/{image_id}/content`) validate record ownership and verify canonical storage-path containment inside `PRIVATE_STORAGE_DIR` via [`resolve_private_storage_path`](file:///Users/jhessen/AI/backend_api/app/services/ocr/preprocessing.py#L17-L28).

## 2. Image Upload & Storage Controls
- Uploads require explicit user consent (`consent_given`) and validate JPEG/PNG/WEBP magic bytes, OpenCV decode integrity, maximum byte size (`MAX_REQUEST_BYTES`), and pixel dimension limits (`MAX_IMAGE_DIMENSION=4096`, `MAX_IMAGE_PIXELS=16_000_000`).
- Private images are stored under per-user subdirectories inside `PRIVATE_STORAGE_DIR` with UUID-prefixed sanitized filenames and `Cache-Control: no-store` response headers.

## 3. Account & Data Deletion Behavior
- **Profile deletion:** `DELETE /api/v1/profiles/me` removes the user's `UserProfile` row.
- **Skin analysis deletion:** `DELETE /api/v1/skin-analysis/{analysis_id}` removes the stored facial image file from disk and marks the record deleted.
- **Full account deletion (Added in Phase D):** `DELETE /api/v1/users/me` in [`users.py`](file:///Users/jhessen/AI/backend_api/app/api/v1/endpoints/users.py#L54-L108) deletes the user's private uploaded images (`SkinAnalysis`, `SkinAssessmentImage`, `ProductScanImage`) from disk, deletes/revokes `RefreshToken`, `PasswordResetToken`, `SkinAssessmentImage`, `SkinProfile`, `SkinAssessment`, `SkinAnalysis`, `ProductScanImage`, `ProductScan`, `SkincareRoutine`, `SkinProgressRecord`, `UserCollection`, `FormulaAnalysis`, `ProductRecommendationRun`, `RecommendationResult`, and `UserProfile` records, and deletes the `User` row.

## 4. AI Data Minimization & Frontend Secret Hygiene
- [`assistant.py`](file:///Users/jhessen/AI/backend_api/app/api/v1/endpoints/assistant.py#L62-L69) sends only minimized skincare summary context (`skin_profile`, `latest_skin_analysis_status`, `active_routines_count`, `progress_records_count`, `catalog_products_available`, `matched_ingredients`)—never raw facial images, emails, passwords, or tokens—to [`AIOrchestrator`](file:///Users/jhessen/AI/backend_api/app/services/ai/orchestrator.py).
- [`orchestrator.py`](file:///Users/jhessen/AI/backend_api/app/services/ai/orchestrator.py#L150-L162) now sends the Gemini API key via the `x-goog-api-key` HTTP header rather than the URL query string.
- [`SensitiveDataFilter`](file:///Users/jhessen/AI/backend_api/app/core/logging.py#L5-L22) redacts `Bearer` tokens, `?key=` query strings, `password`, `authorization`, `api_key`, `secret`, `token`, `refresh_token`, `reset_token`, and `image_base64` across formatted log messages.
- `frontend-web/src/` contains zero server API keys or secrets; access tokens stay in memory (`inMemoryAccessToken` in [`api-client.ts`](file:///Users/jhessen/AI/frontend-web/src/services/api-client.ts)).

## 5. Legal & Regulatory Note
- Technical privacy controls are documented above, **not** legal certification. Formal GDPR/UU PDP/regulatory compliance requires dedicated legal counsel review prior to public launch.
