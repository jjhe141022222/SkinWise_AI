# SkinWise AI — Phase 4 Implementation Plan (BPOM Verification Engine)

**Scope:** Build a truthful, provider-based Indonesian BPOM verification engine integrated with Phase 1–3 (`frontend-web/` + `backend_api/`), leaving legacy files untouched.

## Execution Stages
1. **Official Source Discovery (Completed):** Confirmed `cekbpom.pom.go.id` is an interactive public portal without an open public REST API, while `satudata.pom.go.id` hosts `"APP - Master Produk"` requiring official API credential registration via Pusdatin BPOM (`satudata@pom.go.id`).
2. **Database & Audit Trail (Alembic Migration):** Add `bpom_verification_records`, `bpom_source_snapshots`, `bpom_sync_jobs`, and `bpom_verification_audits` linked to `users`, `product_scans`, and `products`.
3. **Modular Provider & Matching Services (`backend_api/app/services/bpom/`):**
   - `base.py`, `schemas.py`, `official_provider.py`, `dataset_provider.py`, `fallback_provider.py`, `matching_service.py`, `search_service.py`, `verification_service.py`, `status_service.py`, `sync_service.py`, `audit_service.py`.
   - Category-aware NIE validation (`KO`, `OB`, `OT`, `JA`, `HT`, `FF`, `SK`, `PO`, `OK`).
   - 8 explicit verification statuses (`VERIFIED`, `VERIFIED_BUT_EXPIRED`, `NOT_FOUND`, `POSSIBLE_MATCH`, `UNVERIFIED`, `SOURCE_UNAVAILABLE`, `SOURCE_DATA_STALE`, `MANUAL_REVIEW_REQUIRED`).
4. **FastAPI Endpoints & RBAC:** `/api/v1/bpom/verify`, `/verification/{id}`, `/search`, `/product/{registration_number}`, `/verification-history`, `/verification/{id}/confirm-identity`, `/verification/{id}/retry`, `/source-status`, and admin-only `POST /api/v1/admin/bpom/sync`.
5. **Frontend Integration (`frontend-web/src/features/bpom/` & Scanner):** Reusable BPOM components (`BpomSearchForm`, `BpomVerificationCard`, `BpomStatusBadge`, `BpomProductDetail`, `BpomCandidateList`, `BpomSourceInformation`, `BpomVerificationHistory`, `BpomSourceStatus`), Indonesian status labels, and Phase 3 Scanner -> BPOM trigger.
6. **Testing & Documentation:** Pytest suite using deterministic mocked providers (clearly distinguished from live official-source status) + `docs/PHASE_4_REPORT.md`.
