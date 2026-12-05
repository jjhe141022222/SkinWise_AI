# SkinWise AI — Explainable Recommendation Engine

**Location:** `backend_api/app/services/recommendations/`

## Documented Deterministic Weights (100 Points Total)
| Dimension | Weight | Calculation Basis |
| :--- | ---: | :--- |
| **Skin Profile Relevance** | 25 | Alignment of product HEO/category/actives with `primary_skin_type`. |
| **Concern Relevance** | 25 | Presence of actives supporting user's `main_concerns`. |
| **Goal Relevance** | 20 | Presence of ingredients supporting `skincare_goals`. |
| **Ingredient Suitability** | 15 | Supporting barrier/soothing/functional balance. |
| **Sensitivity Caution** | 10 | Full score if zero reported sensitivity conflicts; penalized & flagged if triggered. |
| **Data Completeness** | 5 | Share of INCI tokens matched to verified monographs. |

## Honesty & Safety Guardrails
- Weights are **transparent algorithmic design parameters**, not clinically validated medical probabilities.
- High positive scores **never conceal** a user-reported sensitivity warning (`cautions` always surfaced prominently).
- Products with `< 2` INCI tokens or missing critical metadata are flagged `insufficient_data` rather than ranked artificially.
- If a user has no completed Phase 5 `SkinProfile` or no eligible products match, returns an explicit insufficient-data / no-profile status.
