# SkinWise AI — Phase 5 Implementation Plan (Skin Assessment Engine)

**Scope:** Build a structured, versioned, non-diagnostic Skin Assessment Engine inside `backend_api/` and `frontend-web/`, reusing `skin_assessments`, `skin_assessment_images`, `skin_questionnaire_answers`, and `user_profiles` without breaking Phases 1–4.

## Execution Stages
1. **Inspection (Completed):** Verified existing `SkinAssessment`, `SkinAssessmentImage`, `SkinQuestionnaireAnswer`, and `UserProfile` models plus Phase 3 `validate_image_bytes` & `ImagePreprocessor`.
2. **Alembic Migration:** Extend `skin_assessments` & `skin_questionnaire_answers` for versioned 6-step save/resume and add historical `skin_profiles` table.
3. **Questionnaire & Explainable Profile Engine (`backend_api/app/services/assessment/`):**
   - `questionnaire.py`: Versioned `2026.1` 6-step schema (characteristics with "Belum yakin / Tidak tahu" uncertainty option, 12 concerns, 8 goals, skincare habits, ingredient sensitivities, review).
   - `profile_generator.py`: Deterministic, transparent rule-based profile generator (`rule-engine-v1`) outputting primary skin type, secondary characteristics, priorities, ingredient cautions, and per-conclusion answer explanations in Indonesian.
4. **FastAPI Endpoints:** `/api/v1/skin-assessment/*`, `/api/v1/skin-profile*`, and optional secure `/api/v1/skin-assessment/{id}/images` (image quality check + explicit consent + honest "no clinical CV diagnosis model" disclosure).
5. **Frontend 6-Step Wizard & Profile View (`frontend-web/src/features/skin-assessment/`):**
   - `SkinAssessmentWizard`, `AssessmentProgress`, `SkinTypeSelector`, `SkinConcernSelector`, `SkinGoalSelector`, `SkincareHabitForm`, `IngredientSensitivityForm`, `AssessmentReview`, `SkinProfileCard`, `SkinConcernSummary`, `SkinPriorityCard`, `AssessmentHistory`.
6. **Testing & Documentation:** Pytest suite covering questionnaire, save/resume, profile generation, image security/honesty, and IDOR + `docs/PHASE_5_REPORT.md`.
