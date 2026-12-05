# Phase 8 API Documentation

## 1. Product Discovery & Comparison (`/api/v1/products`)
- `GET /api/v1/products`: Query parameters `q`, `brand`, `category`, `skin_type`, `concern`, `ingredient`, `max_price`, `verification_state`, `include_demo`, `sort_by` (`newest|price_asc|price_desc|completeness|name`), `limit`, `offset`. Enforces private `USER_SUBMITTED` isolation.
- `GET /api/v1/products/autocomplete?q=...&limit=10`
- `GET /api/v1/products/facets`: Returns `total_visible_products`, `brands`, `categories`, `verification_states`.
- `POST /api/v1/products/compare`: Body `{ "product_ids": ["...", "..."] }` (2–4 IDs). Enforces `403` on private products owned by other users.
- `POST /api/v1/products`: Authenticated product creation (`record_status="VERIFIED"` restricted to `ADMIN`, `403` otherwise); auto-links `ProductIngredient` rows.

## 2. Admin Catalog Management (`/api/v1/admin/catalog`, `ADMIN` role required)
- `POST /api/v1/admin/catalog/ingest`: Bulk JSON/CSV ingestion (`source_name`, `source_type`, `items` / `csv_text`, `update_existing`).
- `GET /api/v1/admin/catalog/stats`: Catalog counts, INCI completeness, verification distribution, and recent `CatalogIngestionJob`s.
- `POST /api/v1/admin/catalog/products/{product_id}/verify`: Transitions `verification_state` (`BPOM_VERIFIED` requires `bpom_registration_number`) and records `ProductVerificationAudit`.
- `POST /api/v1/admin/catalog/enrich-ingredients`: Re-links unlinked `ProductIngredient` rows against `Ingredient`.

## 3. Personalized Recommendations (`/api/v1/recommendations`)
- `POST /api/v1/recommendations/generate`: Accepts `category`, `brand`, `max_price`, `include_demo`, `verified_only`, `exclude_active_routine_duplicates`, `max_limit`. Returns `results`, `excluded_insufficient`, `catalog_coverage`, `alternatives`, and `routine_overlap_note`.
