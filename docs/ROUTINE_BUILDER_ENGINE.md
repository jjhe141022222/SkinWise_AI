# Routine Builder & Layering Engine Architecture

## 1. Routine Generation (`backend_api/app/services/routines/`)
- **Inputs**:
  - Phase 5 `SkinProfile` (`primary_skin_type`, `secondary_characteristics_json`, `main_concerns_json`, `skincare_goals_json`, `ingredient_cautions_json`). If absent, personalized generation is rejected with an actionable prompt to complete the Phase 5 Skin Assessment.
  - Phase 6 `RecommendationService` + `Product` + `ProductIngredient` + `IngredientIntelligenceService`.
- **Categories (Organizational Labels, Not Mandatory Steps)**:
  `Cleanser`, `Toner`, `Essence`, `Serum`, `Treatment`, `Eye Care`, `Moisturizer`, `Sunscreen`, `Facial Oil`, `Sleeping Mask`, `Exfoliant`, `Other`.
  Simple routines (e.g., Cleanser + Moisturizer + Sunscreen in AM; Cleanser + Moisturizer in PM) are valid; optional categories are never forced.

## 2. Configurable Product Layering Engine (`routine_step_engine.py`)
Default ordering considers:
1. Product category role (`Cleanser` -> `Toner` -> `Essence` -> `Exfoliant` -> `Treatment` -> `Serum` -> `Eye Care` -> `Moisturizer` -> `Facial Oil` -> `Sleeping Mask` -> `Sunscreen`).
2. Period context (`Sunscreen` is AM-only by default; `Sleeping Mask` and `Retinol` treatments default to PM).
3. Product-specific instructions or formulation hints where present (`raw_inci_text`, `estimated_ph_window`); products without explicit instructions are flagged with `instructions_status: "unknown"`.
4. Manual reordering is always permitted; deviations from default order produce a clear non-blocking review note rather than claiming reduced efficacy.
