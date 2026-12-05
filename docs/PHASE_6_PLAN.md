# SkinWise AI — Phase 6 Implementation Plan

**Scope:** Ingredient Intelligence, Formula Analysis, and Explainable Personalized Recommendation Engine inside `backend_api/` and `frontend-web/`, preserving Phases 1–5 and legacy files.

## Stages
1. **Audit & Data Foundation:** Reuse `ingredients`, `products`, `product_ingredients`, `ingredient_interactions`, `evidence_references`, `recommendation_results`, `skin_profiles`, and `product_scans`; add `formula_analyses` and `product_recommendation_runs` via Alembic; expand seed coverage with verified provenance.
2. **Ingredient Intelligence (`app/services/ingredients/`):** Centralize INCI normalization, exact/synonym/disambiguated matching, multi-category classification, evidence provenance, and honest unavailability handling.
3. **Formula Analysis (`app/services/formula/`):** INCI parsing (preserving order, hyphens, numerical prefixes, parentheses, duplicates, unknowns), ingredient function mapping, formula-level profile, controlled interaction rules, and Phase 5 profile personalization.
4. **Recommendation Engine (`app/services/recommendations/`):** Candidate retrieval from DB/confirmed scans, sensitivity/category eligibility filtering, documented 6-dimension deterministic scoring, insufficient-data guard, and transparent explanations.
5. **API & Frontend Integration:** FastAPI `/api/v1/ingredients/*`, `/api/v1/formula/*`, `/api/v1/recommendations/*` wired to `frontend-web/src/features/{ingredients,formula-analysis,recommendations}/`.
6. **Verification:** Pytest unit/integration/IDOR/regression suite + Node.js/Vite build check + `docs/PHASE_6_REPORT.md`.
