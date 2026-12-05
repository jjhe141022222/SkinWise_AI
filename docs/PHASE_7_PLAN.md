# Phase 7 Plan — Personalized Skincare Routine Builder

## 1. Objective
Transform SkinWise AI into a personalized daily skincare management system inside `backend_api/` and `frontend-web/`, enabling users to generate, customize, validate, schedule, save, activate, and track AM/PM skincare routines grounded in Phase 5 (`SkinProfile`) and Phase 6 (`IngredientIntelligenceService`, `FormulaAnalysisService`, `RecommendationService`).

## 2. Preservation & Reuse Principles
- Preserve all Phase 1–6 functionality and the legacy Vanilla ES6 application untouched.
- Reuse existing `users`, `products`, `product_ingredients`, `ingredients`, `skin_profiles`, `skincare_routines`, and `routine_items` tables.
- Preserve existing Phase 2 `/api/v1/routines` create (`name`, `time_of_day`), list, and delete (`403` IDOR) contracts.
- Use Alembic migrations for all schema extensions and new tables.
- Never fabricate clinical recommendations, medical approvals, or completion history.

## 3. Implementation Stages
1. **Stage 1 — Audit & Plan**: Inspect Phase 5–6 models/services and author Phase 7 documentation.
2. **Stage 2 — Routine Foundation**: Extend `skincare_routines` & `routine_items`, add `routine_schedules`, `routine_safety_findings`, `routine_daily_logs`, and `routine_step_logs` via Alembic; build CRUD & step management.
3. **Stage 3 — Personalized Generation**: Connect Phase 5 `SkinProfile` and Phase 6 `RecommendationService` to generate explainable AM/PM routines with Indonesian rationale.
4. **Stage 4 — Safety, Layering & Frequency**: Build `RoutineStepEngine` (configurable layering), `RoutineSafetyEngine` (conflicts, sensitivity, frequency, severity), and scheduling validation.
5. **Stage 5 — Daily Tracking**: Implement today's AM/PM checklist, completion/skip/undo/notes logging, UTC server timestamps with timezone-aware display, and consistency summaries.
6. **Stage 6 — Frontend**: Implement modular `frontend-web/src/features/routine-builder/` components and `routine-service.ts` connected to FastAPI endpoints.
7. **Stage 7 — Verification**: Run Alembic migrations, full Phase 2–7 Pytest suite, frontend environment check, and write `docs/PHASE_7_REPORT.md`.
