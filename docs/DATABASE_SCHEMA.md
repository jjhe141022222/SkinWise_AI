# SkinWise AI — Phase 2 Database Schema

**Engine:** PostgreSQL 16 (production / Docker) with SQLAlchemy 2.0 & Alembic migrations (`UUID` keys + `JSONB` variants).  
**Total Core Tables:** 19 domain tables + 2 security token tables (`refresh_tokens`, `password_reset_tokens`).

---

## Entity-Relationship Overview

```mermaid
erDiagram
    users ||--|| user_profiles : has
    users ||--o{ skin_assessments : owns
    users ||--o{ product_scans : initiates
    users ||--o{ skincare_routines : manages
    users ||--o{ user_collections : saves
    users ||--o{ skin_progress_records : logs
    users ||--o{ recommendation_results : receives

    skin_assessments ||--o{ skin_assessment_images : stores
    skin_assessments ||--|| skin_questionnaire_answers : includes

    products ||--o{ product_barcodes : identified_by
    products ||--o{ product_registrations : registered_with
    products ||--o{ product_ingredients : contains
    ingredients ||--o{ product_ingredients : mapped_to
    ingredients ||--o{ evidence_references : supported_by
    ingredients ||--o{ ingredient_interactions : pairs_with

    product_scans ||--o{ ocr_extractions : produces
    skincare_routines ||--o{ routine_items : ordered_steps
    products ||--o{ routine_items : referenced_in
```

---

## Table Dictionary

1. `users`: Account identity (`id` UUID PK, unique `email`, Argon2id `password_hash`, `full_name`, `role` CHECK `USER|ADMIN`, `is_active`).
2. `user_profiles`: 1-to-1 with `users` (`skin_type`, `concerns_json`, `sensitivities_json`, `avoided_ingredients_json`, `product_preferences_json`, `price_preference`, `camera_consent_given`, `image_storage_consent`).
3. `skin_assessments`: User-owned assessment session storing consent timestamp, visual observations JSON, AI interpretation JSON, confidence metadata, and limitations.
4. `skin_assessment_images`: Private facial image metadata (`front|left|right` CHECK constraint, `private_storage_key`, `mime_type`, `file_size_bytes`, `quality_metrics_json`, soft `deleted_at`).
5. `skin_questionnaire_answers`: 1-to-1 with `skin_assessments` capturing oiliness, dryness/tightness, reported sensitivity, acne/irritation/reaction history.
6. `products`: Canonical product registry (`slug` UNIQUE, `name`, `brand`, `category`, `record_status` CHECK `VERIFIED|UNVERIFIED|USER_SUBMITTED|DEMO`, `created_by_user_id`).
7. `product_barcodes`: Unique `barcode_value` linked to `products.id` (`EAN-13`, `UPC`, `QR`).
8. `product_registrations`: Regulatory registration tracking (`authority`, unique `registration_number`, `verification_status` CHECK `verified|not_found|mismatch|unavailable|pending|demo`, `verified_at`).
9. `ingredients`: Normalized INCI monograph table (`ingredient_id` PK, unique `inci_name`, `common_name`, `ingredient_category`, `cosmetic_function`, `benefits`, `mechanism_of_action`, `potential_concerns`, `concentration_information`, `ph_information`, `solubility_information`, `evidence_level`, `data_source`, `last_verified_at`).
10. `product_ingredients`: Ordered 1-to-N product-to-INCI join (`UNIQUE(product_id, ingredient_order)` + composite index) preserving `raw_ocr_text`, `normalized_inci_name`, `ocr_confidence`, `matching_confidence`, `verification_status`.
11. `ingredient_interactions`: Pairwise interaction rules (`UNIQUE(ingredient_a_id, ingredient_b_id)`) with 5-class `interaction_class` constraint.
12. `evidence_references`: Traceable literature/regulatory citations (`source_title`, `author_or_institution`, `publication_date`, `doi`, `source_url`, `evidence_category`, `last_reviewed_at`).
13. `product_scans`: User scan sessions (`input_method`, `image_storage_key`, `detected_barcode`, `product_id`, `status`).
14. `ocr_extractions`: Engine-specific OCR extraction audit (`engine_name`, `raw_text`, `detected_heading`, `overall_confidence`, `tokens_json`, `user_confirmed`).
15. `recommendation_results`: Persisted explainable ranking outputs (`compatibility_score`, `weights_json`, `reasons_json`, `concerns_json`, `data_completeness`).
16. `skincare_routines`: User AM/PM routine headers (`time_of_day` CHECK `AM|PM`).
17. `routine_items`: Ordered routine steps linked to `skincare_routines` and `products`.
18. `user_collections`: Personal vault with `purchase_date`, `expiry_date`, `pao_months`, `opened_date`, `is_archived`.
19. `skin_progress_records`: Date-stamped longitudinal user check-ins and private image keys.
- **Auth Support Tables:** `refresh_tokens` (SHA-256 token hash + `expires_at` + `revoked_at` for rotation & revocation) and `password_reset_tokens`.
