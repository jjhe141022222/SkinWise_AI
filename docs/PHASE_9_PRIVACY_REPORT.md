# Phase 9 Privacy & Security Report

## 1. Facial Image Privacy Controls
- **Explicit Consent Gate**: `POST /api/v1/skin-analysis/{id}/image` rejects uploads with `400 CONSENT_REQUIRED` unless `consent_given=True` was recorded.
- **Private Storage & Authenticated Streaming**: Images are stored under `PRIVATE_STORAGE_DIR/skin_analyses/<user_id>/` using sanitized filenames and UUID prefixes, never exposed as public static URLs, and streamed only through `GET /api/v1/skin-analysis/{id}/image` with JWT auth + ownership checks.
- **IDOR Protection**: All `SkinAnalysis` and `SkinProgressRecord` endpoints enforce `record.user_id == current_user.id` (`403 Forbidden` otherwise).
- **Retention & Deletion**: `DELETE /api/v1/skin-analysis/{id}` removes the private image file from disk, clears `private_storage_key`, sets `status="deleted"` and `deleted_at`, and excludes deleted records from all queries.
- **No Frontend Secrets**: `OPENAI_API_KEY` is read strictly server-side in `backend_api/app/core/config.py`; zero API keys appear in `frontend-web/`.
