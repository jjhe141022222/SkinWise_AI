# Phase 8A — Recommendation Engine Audit & Data Readiness Report (Read-Only)

**Audit Date:** 2026-12-05  
**Mode:** Strictly Read-Only Audit (zero source code, migration, or database changes)  
**Repository:** `jjhe141022222/SkinWise_AI` (`/Users/jhessen/AI`)

---

## 1. Executive Summary

SkinWise AI already has a working **Phase 6 v1 Recommendation Engine** (`RecommendationService` in `backend_api/app/services/recommendations/recommendation_service.py`) and **Phase 7 Routine Builder** (`RoutineGenerator` + `RoutineSafetyEngine`), backed by FastAPI + SQLAlchemy 2.0 + React/TypeScript/Vite.

However, **the platform is NOT yet commercially ready for production personalized recommendations** due to severe **data scarcity and integration gaps**:
- Active `dev_skinwise.db` contains only **4 products** (**3 `DEMO`**, **1 `USER_SUBMITTED`**, **0 `VERIFIED`**), **13 ingredient monographs**, **3 `evidence_references`**, and **15/32** `product_ingredients` linked (`17` unlinked).
- **Product Comparison** (`frontend-web/src/features/comparison/ProductComparisonPage.tsx`) is **100% mock/DEMO-only** with no backend comparison endpoint.
- `RecommendationsPage.tsx` connects to `/api/v1/recommendations/generate` for ranking, yet its top profile context banner still reads `DEMO_SKIN_PROFILE` from `useAppState()` instead of `GET /api/v1/skin-profile`.
- `RecommendationService` mixes `DEMO` and `USER_SUBMITTED` products in candidate pools, scores only via coarse keyword-based categories, and does not yet incorporate Phase 7 active-routine duplication checks, price/budget preferences, or BPOM verification status.

---

## 2. Actual Architecture Overview

- **Frontend (`frontend-web/`)**: React 18 + TypeScript + Vite + Tailwind CSS; ESLint `0` warnings/errors, `tsc --noEmit` `0` errors, Vite production build verified (`1661` modules); `vitest run` has `0` test files.
- **Backend (`backend_api/`)**: FastAPI + Pydantic v2 + SQLAlchemy 2.0 + Alembic (`4f85679d5431` head); `30` passing Pytest tests across Phases 2–7 + JWT + OCR refinement + Phase 4A integrity.
- **Databases**: SQLite (`dev_skinwise.db`) for local development; PostgreSQL/Supabase intended for production (`alembic` migrations support PostgreSQL JSONB variants).

---

## 3. Skin Profile Data Audit

- **Models (`backend_api/app/models/tables.py`)**:
  - `SkinAssessment` (lines 89–113): `id`, `user_id`, `consent_given`, `primary_skin_type`, `status`, `questionnaire_version` (`2026.1`), `completed_at`.
  - `SkinQuestionnaireAnswer` (lines 137–156): `oiliness`, `dryness_tightness`, `reported_sensitivity`, `acne_history`, `irritation_history`, `concerns_json`, `reaction_history_json`, `selected_skin_type`, `secondary_characteristics_json`, `goals_json`, `habits_json`, `sensitivities_json`.
  - `SkinProfile` (lines 159–178): `id`, `user_id`, `assessment_id` (unique FK), `primary_skin_type`, `secondary_characteristics_json`, `main_concerns_json`, `skincare_goals_json`, `skincare_priorities_json`, `recommended_focus_json`, `ingredient_cautions_json`, `profile_explanation_json`, `generated_at`.
- **Endpoints & Ownership**:
  - `backend_api/app/api/v1/endpoints/skin_assessment.py` & `skin_profile.py` (`GET /api/v1/skin-profile`, `GET /api/v1/skin-profile/{profile_id}` with `403` IDOR enforcement).
- **Gaps for Phase 8**:
  - **Missing structured fields**: No explicit `budget_range_idr`, `preferred_categories`, `excluded_ingredients` (separate from free-text `ingredient_cautions_json`), `pregnancy_nursing_flag`, or `climate_sun_exposure` fields on `SkinProfile`.
  - **Live DB count**: Only **1** `skin_profiles` row in `dev_skinwise.db`.

---

## 4. Ingredient Database Audit

- **Verified Counts (`dev_skinwise.db` & `backend_api/app/db/init_db.py`)**:
  - `ingredients`: **13** seeded monographs (NOT 36; the 36 monographs / 72 `id:` occurrences exist only in legacy `js/data/ingredients.js`).
  - `evidence_references`: **3** rows; `ingredient_interactions`: **1** row.
  - Canonical synonym registry: `KNOWN_SYNONYMS` (21 mappings in `backend_api/app/services/ingredients/ingredient_normalizer.py`), shared with `confidence.py` (Phase 4A).
- **Matching & Integrity**:
  - Phase 4A fixed the dangling `VERIFIED_SYNONYM` bug in `confidence.py`; unresolved linguistic synonyms (`AQUA`, `ASCORBIC ACID`, `TOCOPHEROL`, `BUTYROSPERMUM PARKII BUTTER`) now honestly return `UNKNOWN` (`matched_ingredient_id: None`).
  - `IngredientIntelligenceService` (`backend_api/app/services/ingredients/ingredient_intelligence.py`) & `GET /api/v1/ingredients/search`, `POST /api/v1/ingredients/analyze` work cleanly.
- **Data Gaps**:
  - Only **13** monographs exist in `ingredients`. All **10** NIVEA ingredients (`C15-19 Alkane`, `Distarch Phosphate`, `Dimethicone`, `Glyceryl Stearate Citrate`, `Isopropyl Palmitate`, `Carbomer`, `Cetearyl Alcohol`, `Sodium Hydroxide`, `Persea Gratissima Oil`, `Vitis Vinifera Seed Oil`) plus `AQUA`, `ASCORBIC ACID`, and `TOCOPHEROL` are missing from `ingredients`.
  - `PARFUM` and `ALCOHOL DENAT.` still carry `evidence_level: "Level 1: Strong Clinical Evidence"` in `init_db.py`, conflating regulatory allergen consensus with clinical efficacy.
  - **Conclusion**: Current 13-monograph database is **not sufficient** for broad commercial recommendations, though its schema and matching integrity are sound. `UNKNOWN` ingredients are properly treated as unverified (`needs_review=True`), not automatically unsafe.

---

## 5. Product Database Audit

- **Models (`backend_api/app/models/tables.py`)**:
  - `Product` (lines 182–211): `id`, `slug` (unique), `name`, `brand`, `category`, `record_status` (`VERIFIED`, `UNVERIFIED`, `USER_SUBMITTED`, `DEMO`), `price_range_idr`, `estimated_ph_window`, `raw_inci_text`, `created_by_user_id`.
  - `ProductBarcode` (lines 214–224), `ProductRegistration` (lines 227–247), `ProductIngredient` (lines 270–291, `UniqueConstraint(product_id, ingredient_order)`).
- **Verified Counts (`dev_skinwise.db`)**:
  - `products`: **4** total (`3` `DEMO`: `skintific-5x-ceramide-demo`, `somethinc-niacinamide-5-demo`, `cosrx-bha-blackhead-demo`; `1` `USER_SUBMITTED`: `scan-a24810f0-5f4` NIVEA Body Lotion; **0 `VERIFIED`**).
  - `product_barcodes`: **1**; `product_registrations`: **1** (`demo`); `product_ingredients`: **32** (`15` linked to `ingredients.ingredient_id`, `17` `NULL`).
- **Gaps**:
  - **No product image field**, no `volume_ml`, no numeric `price_min_idr` / `price_max_idr` for budget filtering, and no `target_skin_types` / `instructions_text`.
  - `POST /api/v1/products` (`backend_api/app/api/v1/endpoints/products.py:68-110`) does not auto-link `ProductIngredient.ingredient_id` and accepts `record_status` from authenticated users without restricting `VERIFIED` to admins.
  - Duplicate prevention exists only on `slug` and `barcode_value` (not `(brand, name)` normalization).

---

## 6. Existing Recommendation Feature Audit

- **Backend (`backend_api/app/services/recommendations/recommendation_service.py` & `endpoints/recommendations.py`)**:
  - **Already implemented**:
    - `POST /api/v1/recommendations/generate`, `GET /api/v1/recommendations`, `GET /api/v1/recommendations/{recommendation_id}` (`403` IDOR protected), persisted in `product_recommendation_runs` (`ProductRecommendationRun`).
    - Requires Phase 5 `SkinProfile` (`insufficient_profile` guard if absent).
    - Excludes products with `<= 1` ingredient token (`insufficient_data`).
    - Deterministic 100-point scoring (`skin_profile_relevance` 25, `concern_relevance` 25, `goal_relevance` 20, `ingredient_suitability` 15, `sensitivity_caution` 10, `data_completeness` 5) + mandatory `cautions` + cosmetic disclaimer.
- **Gaps**:
  - Includes `USER_SUBMITTED` and `DEMO` products in the same candidate pool without provenance filtering (`verified_only` / `include_demo` / excluding other users' private `USER_SUBMITTED` scans!).
  - Does not check `BpomVerificationRecord` / `ProductRegistration` status.
  - Does not factor in `Ingredient.evidence_level` or `FormulaAnalysis` interaction warnings.
  - **Frontend (`RecommendationsPage.tsx:37`)**: Still displays `DEMO_SKIN_PROFILE` from `useAppState()` in the header context card instead of fetching `GET /api/v1/skin-profile`.

---

## 7. Routine Builder Integration Audit

- **Implementation (`backend_api/app/services/routines/` & `endpoints/routines.py`)**:
  - `SkincareRoutine` + `RoutineItem` + `RoutineSchedule` + `RoutineSafetyFinding` + `RoutineDailyLog` + `RoutineStepLog` (Alembic `4f85679d5431`).
  - `RoutineGenerator` (`routine_generator.py`) already calls `RecommendationService(self.db).generate_for_user(...)` and feeds candidates through `RoutineStepEngine` (layering) and `RoutineSafetyEngine` (whole-routine conflict/sensitivity/frequency checks).
  - `RoutineBuilderPage.tsx` + `RoutineSafetyPanel.tsx` + `DailyRoutineChecklist.tsx` are connected to FastAPI.
- **Integration Opportunity / Gap**:
  - `RecommendationService` does **not** check the user's existing active `SkincareRoutine` items (`RoutineItem`), so it cannot warn *"You already use a Salicylic Acid exfoliant in your PM routine"* or down-rank redundant categories.

---

## 8. Product Comparison Audit

- **Implementation**: `frontend-web/src/features/comparison/ProductComparisonPage.tsx` ONLY.
- **Backend**: **None** — no comparison model, service, or API endpoint exists in `backend_api/`.
- **Gaps**:
  - `ProductComparisonPage.tsx` reads `DEMO_PRODUCTS` and `DEMO_SKIN_PROFILE` from `useAppState()`, shows hardcoded `heoBalance` percentages, and only computes case-insensitive string overlap on `inciList`.
  - Cannot compare live catalog/scanned products, resolved `Ingredient` monographs, shared/conflicting actives, `price_range_idr`, BPOM status, or personalized `SkinProfile` fit.

---

## 9. Recommendation Engine Readiness Matrix

| Component | Status | Evidence & Justification |
|---|---|---|
| **A. Product eligibility filtering** | **PARTIALLY_READY** | `<= 1` token exclusion exists (`recommendation_service.py`), but `USER_SUBMITTED` / `DEMO` / `VERIFIED` provenance filtering & private-scan isolation are missing. |
| **B. Skin profile compatibility** | **PARTIALLY_READY** | `SkinProfile` & `SKIN_TYPE_PREFERENCES` exist, but budget/exclusions/pregnancy flags are absent and `RecommendationsPage.tsx` header still uses `DEMO_SKIN_PROFILE`. |
| **C. Ingredient compatibility** | **PARTIALLY_READY** | `evaluate_formula_interactions` & `RoutineSafetyEngine` exist, but `RecommendationService` does not invoke them and only 13 monographs exist in `ingredients`. |
| **D. Skin concern relevance** | **PARTIALLY_READY** | `CONCERN_CATEGORY_MAP` works on coarse categories, but needs monograph-level active mapping and >13 seeded ingredients. |
| **E. Sensitivity consideration** | **READY** | `CAUTION_INCI_TOKENS`, `profile.ingredient_cautions_json`, and mandatory `cautions` surfacing are implemented and tested. |
| **F. Weighted product scoring** | **READY** | Deterministic 6-dimension 100-point scoring (`25/25/20/15/10/5`) is implemented and tested. |
| **G. Product ranking** | **READY** | Deterministic sort (`-total_score`, `product_name`) + `max_limit` + `ProductRecommendationRun` persistence work. |
| **H. Recommendation explanations** | **PARTIALLY_READY** | `why_recommended` & `score_breakdown` exist, but lack `excluded_reasons` for filtered-out products and routine-overlap notes. |
| **I. Confidence & insufficient-data** | **READY** | `insufficient_profile` & `insufficient_data` (`<= 1` token) guards and `ingredient_coverage` metrics are implemented. |
| **J. Routine integration** | **PARTIALLY_READY** | `RoutineGenerator` calls `RecommendationService`, but `RecommendationService` is not yet aware of active `SkincareRoutine` items. |
| **K. Product comparison integration** | **NOT_READY** | `ProductComparisonPage.tsx` is 100% mock/DEMO-only; no backend comparison API or personalized diff engine exists. |

---

## 10. Commercial Readiness Risks

1. **Severe Catalog & Monograph Scarcity**: 4 products (`0` `VERIFIED`) and 13 ingredients cannot support real-world Indonesian skincare discovery.
2. **Private `USER_SUBMITTED` Product Leakage Risk**: `RecommendationService` queries `db.query(Product).all()`, which includes other users' `USER_SUBMITTED` scan products (`created_by_user_id != user_id`)!
3. **Mock/Live UI Split**: `RecommendationsPage.tsx` profile banner and `ProductComparisonPage.tsx` still read `DEMO_*` state from `AppStateContext`.
4. **Unverified BPOM & Safety Boundary**: Only `1` `ProductRegistration` (`demo`) exists; recommendations must never imply BPOM approval unless `BpomVerificationRecord` is `verified`.
5. **Missing Price/Budget Normalization**: `price_range_idr` is free-text, preventing reliable budget filtering.
6. **Zero Frontend Automated Tests**: `npm test` (`vitest run`) exits with `No test files found`.

---

## 11. Phase 8B–8H Implementation Roadmap

| Phase | Scope | Key Files / Tables Affected | Dependencies |
|---|---|---|---|
| **8B: Core Data & Eligibility** | Seed verified monographs (`AQUA`, `DIMETHICONE`, 9 NIVEA + core actives) & `VERIFIED` catalog products; filter out other users' private `USER_SUBMITTED` products; restrict `VERIFIED` status on `POST /products` to `ADMIN`. | `init_db.py`, `products.py`, `recommendation_service.py` | Phase 4A |
| **8C: Intelligent Ingredient Compatibility** | Integrate `evaluate_formula_interactions` & `Ingredient.evidence_level` into candidate evaluation; fix `PARFUM`/`ALCOHOL DENAT.` evidence labels. | `recommendation_service.py`, `ingredient_interactions.py`, `init_db.py` | 8B |
| **8D: Personalized Scoring & Ranking** | Add optional numeric `price_min_idr`/`price_max_idr`, budget/category filters, and `bpom_status` provenance badge in `RecommendationService`. | `tables.py` (+ Alembic), `recommendation_service.py`, `recommendations.py` | 8B, 8C |
| **8E: Recommendation Explainability** | Surface `excluded_candidates` reasons, `skin_profile` live fetch in `RecommendationsPage.tsx` (removing `DEMO_SKIN_PROFILE` header). | `recommendation_service.py`, `RecommendationsPage.tsx` | 8D |
| **8F: Adaptive Routine Intelligence** | Check user's active `SkincareRoutine` items in `RecommendationService` to flag duplicate actives/categories and suggest routine slot placement. | `recommendation_service.py`, `routine_generator.py` | 8D, Phase 7 |
| **8G: Product Comparison Intelligence** | Build `POST /api/v1/products/compare` (using `FormulaAnalysisService` + `SkinProfile` + BPOM status) and connect `ProductComparisonPage.tsx` to live API. | New `comparison_service.py`, `products.py`, `ProductComparisonPage.tsx` | 8B, 8E |
| **8H: Validation & Beta Readiness** | Add Vitest frontend tests, load/latency checks, recommendation evaluation fixtures, and privacy/IDOR audit. | `frontend-web/src/**/*.test.tsx`, `backend_api/tests/` | 8B–8G |

---

## 12. Direct Answers to Readiness Questions

1. **Is the current architecture ready for a recommendation engine?**  
   **Architectural foundation: Yes (partially). Commercial data: No.** The FastAPI service layer, `SkinProfile`, `RecommendationService` (v1), `ProductRecommendationRun`, and `RoutineGenerator` are in place, but catalog/monograph data (`4` products, `13` ingredients) and comparison backend are incomplete.
2. **What data is missing?**  
   Verified catalog products (`0` `VERIFIED`), ~23+ missing core/NIVEA ingredient monographs (`AQUA`, `DIMETHICONE`, `C15-19 ALKANE`, `ASCORBIC ACID`, `TOCOPHEROL`, etc.), structured `EvidenceReference` citations (`10/13` lack rows), numeric price fields, and `SkinProfile` exclusion/budget preferences.
3. **Which existing components can be reused?**  
   `SkinProfile` & `/api/v1/skin-profile`, `IngredientIntelligenceService` & `KNOWN_SYNONYMS`, `FormulaAnalysisService` & `evaluate_formula_interactions`, `RecommendationService` (6-dimension scoring + `ProductRecommendationRun`), `RoutineGenerator` & `RoutineSafetyEngine`, and `BpomVerificationRecord`.
4. **What must be fixed before implementing advanced recommendation scoring?**  
   (a) Exclude other users' private `USER_SUBMITTED` products from `RecommendationService` candidate queries (privacy/IDOR fix); (b) Enrich `SEED_INGREDIENTS` & `SEED_PRODUCTS` idempotently; (c) Replace `DEMO_SKIN_PROFILE` in `RecommendationsPage.tsx` with `GET /api/v1/skin-profile`.
5. **What is the safest implementation order?**  
   **Phase 8B** (privacy/eligibility fix + idempotent monograph/product enrichment) → **8C** (ingredient compatibility + evidence cleanup) → **8D/8E** (scoring, budget, live profile UI) → **8F** (routine-aware deduplication) → **8G** (backend comparison endpoint + UI) → **8H** (evaluation & beta tests).
