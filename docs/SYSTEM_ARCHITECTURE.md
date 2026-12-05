# SkinWise AI — Target System Architecture

**Tagline:** *Understand Your Skincare Before You Apply.*  
**Target Architecture:** Decoupled React + TypeScript SPA communicating with a modular Python FastAPI REST backend backed by PostgreSQL (Supabase-compatible) and isolated CV/OCR/LLM service adapters.

---

## 1. High-Level Architecture Diagram

```text
+-----------------------------------------------------------------------------------+
|                        CLIENT (React 18 + TypeScript + Vite)                      |
|  Tailwind CSS Design System (#52796F, #244A40, #84A98C, #F4F1DE, #FAF8F5, #1E2528) |
|  14 Views: Overview | Skin Assessment | Universal Scanner | BPOM Verification |   |
|  Ingredients | Formula Analysis | Comparison | Recommendations | Routine Builder |
|  AI Assistant | My Collection | Skin Progress | Scientific Evidence | Settings    |
+-----------------------------------------+-----------------------------------------+
                                          | HTTPS / JSON (JWT Auth + Typed DTOs)
                                          v
+-----------------------------------------------------------------------------------+
|                          API GATEWAY (FastAPI + Pydantic v2)                      |
|  - Auth & RBAC Middleware (JWT)       - Rate Limiting & Request Size Guards       |
|  - CORS Policy Enforcement            - OpenAPI 3.1 Schema & Validation           |
+----+------------------+------------------+------------------+---------------------+
     |                  |                  |                  |
     v                  v                  v                  v
+---------+      +-------------+    +--------------+   +--------------------+
| Vision  |      | OCR & Scan  |    | Formulation  |   | Regulatory &       |
| Service |      | Pipeline    |    | & Ranking    |   | Evidence Services  |
|---------|      |-------------|    |--------------|   |--------------------|
| OpenCV  |      | PaddleOCR   |    | Deterministic|   | BPOM Official      |
| Quality |      | EasyOCR     |    | HEO / pH /   |   | Adapter + Fallback |
| Gate &  |      | CloudVision |    | Interaction  |   | NIH PubChem REST   |
| Surface |      | Barcode/QR  |    | & Weighted   |   | EU CosIng / CIR    |
| Metrics |      | INCI Norm   |    | Ranker (30/  |   | Evidence Registry  |
+----+----+      +------+------+    | 25/20/15/10) |   +---------+----------+
     |                  |           +------+-------+             |
     |                  |                  |                     |
     v                  v                  v                     v
+-----------------------------------------------------------------------------------+
|                     AI ASSISTANT ADAPTER (Provider-Independent)                   |
|  Gemini / OpenAI / Local Deterministic Fallback (Grounded ONLY in Backend Context)|
+-----------------------------------------+-----------------------------------------+
                                          |
                                          v
+-----------------------------------------------------------------------------------+
|               DATA LAYER (PostgreSQL / Supabase + Alembic Migrations)             |
|  19 Relational Tables + Private Encrypted/Access-Controlled Facial Image Storage  |
+-----------------------------------------------------------------------------------+
```

---

## 2. Target Directory Structure

```text
/Users/jhessen/AI/
├── docs/                       # Phase 0+ architecture, audit, feature matrix, migration docs
├── frontend-web/               # New React + TypeScript + Vite + Tailwind CSS application
│   ├── src/
│   │   ├── components/         # Shared UI primitives (cards, badges, modals, charts, camera)
│   │   ├── features/           # 14 feature modules (assessment, scanner, bpom, formula, ...)
│   │   ├── services/           # Typed API client & auth session management
│   │   ├── store/              # Unified profile, auth, demo-mode, and query state
│   │   └── styles/             # Tailwind tokens matching Clinical Laboratory palette
│   └── tests/                  # Vitest unit tests + Playwright E2E specs
├── backend_api/                # New FastAPI modular backend (migrating logic from backend/)
│   ├── app/
│   │   ├── api/v1/             # Versioned FastAPI routers (auth, skin, scan, bpom, ...)
│   │   ├── core/               # Config, security (JWT/hashing), rate limiting, logging
│   │   ├── models/             # SQLAlchemy ORM models (19 tables)
│   │   ├── schemas/            # Pydantic v2 request/response schemas
│   │   ├── services/           # Business logic adapters (CV, OCR, Formula, Ranker, LLM, BPOM)
│   │   └── migrations/         # Alembic versioned database migrations
│   └── tests/                  # Pytest unit & API integration tests
└── backend/ & js/ & index.html # Preserved legacy app until Phase 8 cutover
```

---

## 3. Core Service Responsibilities

1. **Auth & User Profile Service:** JWT authentication, password hashing, user preferences, skin profile persistence (`user_profiles`), and explicit consent management.
2. **Skin Assessment Service:** Multi-view (front, left, right) OpenCV optical quality gate (luminance, Laplacian focus, LAB color cast, skin ROI coverage) + 6 visual surface appearance descriptors + standardized questionnaire merger. Strictly separates visual observations from user-reported symptoms and instrument limitations.
3. **Universal Scanner & OCR Service:**
   - Multi-engine adapter interface (`PaddleOCRAdapter`, `EasyOCRAdapter`, `VisionAPIAdapter`) with OpenCV preprocessing (deskew, orientation, CLAHE, INCI region localization).
   - Non-destructive verbatim extraction preserving original OCR text, confidence score, normalized INCI name, matching confidence, and verification status.
   - Unknown-product fallback allowing unverified user-saved products without fabricating metadata.
4. **BPOM Verification Service:**
   - Dedicated lookup for BPOM notification numbers (`NA`/`NB`/`NC`/`ND`/`NE`), barcodes, QR codes, product name, and brand.
   - Explicit state machine: `verified`, `not_found`, `mismatch`, `unavailable`. Never equates barcode presence with BPOM registration.
5. **Ingredient Intelligence, Formula & Recommendation Engine:**
   - Authoritative backend rule engine for HEO ratios, pH compatibility, solubility, 5-state interaction classification (`established_incompatibility`, `context_dependent`, `combined_irritation_risk`, `supported_synergy`, `insufficient_evidence`), and deterministic weighted ranking (`30%` profile, `25%` concern, `20%` formula, `15%` sensitivity, `10%` routine).
6. **Routine Builder, Collection & Expiry Tracker:**
   - AM/PM routine ordering, conflict/frequency warnings, sunscreen reminders, purchase/expiry/PAO tracking, and archival.
7. **AI Skincare Assistant:**
   - Context-grounded LLM adapter receiving structured backend JSON (user profile, saved collection, formula reports, routines, scientific evidence) with strict anti-hallucination guardrails.

---

## 4. Relational Database Schema (19 Tables)

All tables use primary keys, foreign keys, unique constraints, indexes, and `created_at` / `updated_at` timestamps managed exclusively via Alembic migrations:

1. `users` (`id`, `email` UNIQUE, `password_hash`, `full_name`, `is_active`, `created_at`)
2. `user_profiles` (`id`, `user_id` FK UNIQUE, `skin_type`, `concerns_json`, `sensitivities_json`, `pregnancy_safe_only`, `malassezia_safe_only`, `price_preference`)
3. `skin_assessments` (`id`, `user_id` FK, `consent_given`, `consent_timestamp`, `visual_observations_json`, `ai_interpretation_json`, `limitations_json`, `overall_quality_passed`)
4. `skin_assessment_images` (`id`, `assessment_id` FK, `view_angle` CHECK `front|left|right`, `storage_key`, `quality_metrics_json`, `deleted_at`)
5. `skin_questionnaire_answers` (`id`, `assessment_id` FK, `oiliness`, `dryness_tightness`, `reported_sensitivity`, `acne_history`, `irritation_history`, `product_reaction_history`)
6. `products` (`id`, `name`, `brand`, `category`, `is_verified_catalog`, `is_demo`, `created_by_user_id` FK NULLABLE)
7. `product_barcodes` (`id`, `product_id` FK, `barcode_value` UNIQUE, `barcode_type`)
8. `product_registrations` (`id`, `product_id` FK, `authority` DEFAULT `'BPOM'`, `registration_number` UNIQUE, `registered_name`, `registered_brand`, `verification_status`, `source_name`, `verified_at`)
9. `ingredients` (`ingredient_id` PK, `inci_name` UNIQUE, `common_name`, `ingredient_category`, `cosmetic_function`, `benefits`, `mechanism_of_action`, `potential_concerns`, `concentration_information`, `ph_information`, `solubility_information`, `evidence_level`, `data_source`, `last_verified_at`)
10. `product_ingredients` (`id`, `product_id` FK, `ingredient_id` FK NULLABLE, `ingredient_order`, `raw_ocr_text`, `normalized_inci_name`, `ocr_confidence`, `matching_confidence`, `verification_status`)
11. `ingredient_interactions` (`id`, `ingredient_a_id` FK, `ingredient_b_id` FK, `interaction_class`, `mechanism`, `recommendation`, UNIQUE `(ingredient_a_id, ingredient_b_id)`)
12. `evidence_references` (`id`, `entity_type`, `entity_id`, `source_title`, `author_or_institution`, `publication_date`, `source_url_or_doi`, `evidence_classification`, `last_reviewed_at`)
13. `product_scans` (`id`, `user_id` FK, `input_method`, `image_storage_key`, `detected_barcode`, `product_id` FK NULLABLE, `status`)
14. `ocr_extractions` (`id`, `scan_id` FK, `engine_name`, `raw_text`, `detected_heading`, `overall_confidence`, `tokens_json`, `user_confirmed`)
15. `recommendation_results` (`id`, `user_id` FK, `product_id` FK, `compatibility_score`, `weights_json`, `reasons_json`, `concerns_json`, `data_completeness`)
16. `skincare_routines` (`id`, `user_id` FK, `name`, `time_of_day` CHECK `AM|PM`, `is_active`)
17. `routine_items` (`id`, `routine_id` FK, `collection_item_id` FK NULLABLE, `product_id` FK, `step_order`, `category`, `frequency`, `notes`)
18. `user_collections` (`id`, `user_id` FK, `product_id` FK, `custom_name`, `custom_inci_text`, `purchase_date`, `expiry_date`, `pao_months`, `opened_date`, `is_archived`)
19. `skin_progress_records` (`id`, `user_id` FK, `assessment_id` FK NULLABLE, `recorded_date`, `front_image_key`, `self_reported_changes`, `notes`)
