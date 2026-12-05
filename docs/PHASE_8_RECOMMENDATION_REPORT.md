# Phase 8 Recommendation & Comparison Report

## 1. Personalized Recommendation Engine (`recommendation_service.py`)
- **Eligibility & Privacy**: Enforces `apply_product_visibility_filter` so private `USER_SUBMITTED` scans are never visible to other users. Excludes `<= 1` INCI products (`insufficient_data`) and requires a completed Phase 5 `SkinProfile` (`insufficient_profile`).
- **Filtering & Scoring**:
  - Supports `category`, `brand`, `max_price`, `include_demo`, `verified_only`, and `exclude_active_routine_duplicates`.
  - Computes 6-dimension deterministic 100-point suitability scores (`skin_profile_relevance` 25, `concern_relevance` 25, `goal_relevance` 20, `ingredient_suitability` 15, `sensitivity_caution` 10, `data_completeness` 5).
  - Integrates `evaluate_formula_interactions` cautions, active Phase 7 routine overlap notes (`routine_overlap_note`), cross-brand `alternatives`, and `catalog_coverage` metrics.

## 2. Product Comparison Intelligence (`comparison_service.py`)
- `POST /api/v1/products/compare` compares 2–4 eligible products across brand, category, full INCI list, shared & unique ingredients, functional categories, `SkinProfile` compatibility notes, price/size, completeness score, and verification state, while enforcing `403` IDOR protection on private `USER_SUBMITTED` products.
