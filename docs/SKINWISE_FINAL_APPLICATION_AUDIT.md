# SkinWise AI — Phase A: Comprehensive Application Audit & Readiness Report

**Audit Mode:** Strictly Read-Only (no code, database, configuration, or deployment settings modified)  
**Audit Date:** 2026-12-05

---

## 1. Feature-by-Feature Maturity Matrix (6 Core Features + Utilities)

| Feature Group | Frontend Status | Backend & DB Status | Key Gaps / Findings |
| --- | --- | --- | --- |
| **01. Skin Profile** (`/skin-profile`) | Hub + 3 tabs (`SkinAssessmentPage`, `SkinAnalysisPage`, `SkinProgressPage`) wired to backend services | `skin_assessment.py`, `skin_analysis.py`, `skin_profile.py`, `progress.py` implemented with auth & ownership | `OverviewPage` still displays `DEMO_SKIN_PROFILE` / `DEMO_ASSESSMENTS` from `AppStateContext` instead of live authenticated profile/progress; `OPENAI_API_KEY`/`GEMINI_API_KEY` missing so Facial Skin Analysis stays in honest `inference_unavailable` fallback |
| **02. Product Scanner** (`/product-scanner`) | Hub + 3 tabs (`UniversalScannerPage`, `BpomVerificationPage`, `CollectionPage`) | `scans.py`, `barcodes.py`, `bpom.py`, `collections.py` implemented | `CollectionPage` still uses local `DEMO_COLLECTION` from `useAppState()` instead of `/api/v1/collections`; `BPOM_SATUDATA_API_KEY` missing (honest fallback); `test_phase3_scanner_ocr.py::test_full_scan_multi_image_ocr_correction_confirm_and_idor` fails in sandbox (`no_text_detected`) |
| **03. Ingredient Intelligence** (`/ingredient-intelligence`) | Hub + 3 tabs (`IngredientIntelligencePage`, `FormulaAnalysisPage`, `EvidenceCenterPage`) | `ingredients.py`, `formula.py`, `evidence.py` implemented | `EvidenceCenterPage` still reads `DEMO_EVIDENCE_REFERENCES` directly instead of `/api/v1/evidence`; `IngredientIntelligencePage` has demo fallback when unauthenticated/offline |
| **04. Smart Recommendations** (`/smart-recommendations`) | Hub + 3 tabs (`RecommendationsPage`, `CatalogPage`, `ProductComparisonPage`) | `recommendations.py`, `products.py` implemented | `OverviewPage` product preview cards still read `DEMO_PRODUCTS` instead of live catalog/recommendations |
| **05. Skincare Routine** (`/skincare-routine`) | `RoutineBuilderPage` wired to `routine-service.ts` | `routines.py` + safety check + daily logs implemented | `OverviewPage` routine summary still reads `DEMO_ROUTINE_STEPS` from `AppStateContext` |
| **06. Lumi AI Assistant** (`/lumi-assistant`) | Hub + 3 tabs (`AssistantPage`, `LumiBeautyQuestMap`, Feature Guide) | `assistant.py` + `AIOrchestrator` (`ai_status.py`) implemented | `AssistantPage` does not yet display `GET /api/v1/ai/status` provider availability proactively before sending a message; `OPENAI_API_KEY` & `GEMINI_API_KEY` currently unset |
| **Overview & Settings** | Consolidated 8-item sidebar + Lumi splash & delight widgets | `auth.py`, `users.py`, `health.py` implemented | Theme toggle does **not** persist across sessions, lacks **System Default**, and **Light Mode** is broken because `index.css` maps `:root` to Dark Cherry and many components hardcode `#352432`/`#F8EFF5` hexes |

---

## 2. Cross-Cutting Findings: Theme, Security & Performance

### 2.1 Theme System (Critical Gap)
- [`AppStateContext.tsx`](file:///Users/jhessen/AI/frontend-web/src/store/AppStateContext.tsx#L21-L36) initializes `theme` in memory (`'light'`), does not persist to `localStorage`, and does not support `'system'`.
- [`src/styles/index.css`](file:///Users/jhessen/AI/frontend-web/src/styles/index.css#L5-L26) defines identical Dark Cherry colors for both `:root` and `[data-theme="dark"]`, and numerous components use hardcoded `#211923`, `#352432`, `#493044`, `#F8EFF5`, `#DCC9D6` classes instead of CSS variables — blocking Light Mode.

### 2.2 Security & Privacy
- **Strengths:** [`middleware/security.py`](file:///Users/jhessen/AI/backend_api/app/middleware/security.py) enforces `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Cache-Control: no-store` on `/auth/`, request size limits (`10 MB`), and per-IP rate limiting (`120/min`). Auth uses Bearer JWT + `is_active` checks; no secrets exist in `frontend-web/src/`.
- **Risks to Address in Phase D:** In-memory `RateLimiterMiddleware` resets on worker restart and does not account for `X-Forwarded-For` behind reverse proxies; verify private image deletion & cleanup endpoints and dependency vulnerability audit (`pip-audit` / `npm audit`).

### 2.3 Performance & Bundle
- **Frontend Bundle:** Production build produces a single `456.41 kB` JS bundle (`123.98 kB` gzip) because [`App.tsx`](file:///Users/jhessen/AI/frontend-web/src/App.tsx) imports all 6 Hubs eagerly without `React.lazy` route splitting.

### 2.4 Existing Baseline Test Status (Observed)
- **Backend (`pytest -q`):** `47 passed, 1 failed` (`test_phase3_scanner_ocr.py::test_full_scan_multi_image_ocr_correction_confirm_and_idor` returns `no_text_detected` in sandbox without OCR model weights).
- **Frontend (`frontend-web/`):** `npm run lint` (0 warnings), `npx tsc --noEmit` (0 errors), `npm run build` (passed), `vitest run` (`4` files, `12` tests passed).

---

## 3. Prioritized Implementation Order (Phases B–G)

1. **Phase B — Critical Bug Fixes & Live Feature Integrations (Highest Priority):**
   - Wire `CollectionPage` -> `/api/v1/collections`, `EvidenceCenterPage` -> `/api/v1/evidence`, `OverviewPage` -> live authenticated `profileService` / `routineService` / `progressService` / `productService` (with honest Guest Preview fallback), and `AssistantPage` -> `GET /api/v1/ai/status`.
2. **Phase C — Complete Dark Mode, Light Mode & System Default:**
   - Centralize all surface/text/border/interactive tokens into CSS variables for `[data-theme="dark"]` (Dark Cherry) and `[data-theme="light"]` (clean Rose & Lavender light surfaces), replace hardcoded dark hexes across shared/feature components, persist `light | dark | system` in `localStorage`, and verify WCAG AA contrast in both modes.
3. **Phase D — Security Hardening & Privacy:**
   - Proxy-aware rate-limiting headers, dependency/secret audit, image deletion/privacy verification, and CORS/header review -> `SKINWISE_SECURITY_AUDIT.md`.
4. **Phase E — Performance Optimization & Regression Testing:**
   - `React.lazy` + `Suspense` route code-splitting, DB query/index review, and full QA suite -> `SKINWISE_QA_REPORT.md`.
5. **Phase F & G — Production Readiness & Deployment Guide:**
   - Finalize hosting/PostgreSQL/env/backup runbooks (`SKINWISE_PRODUCTION_READINESS.md`, `SKINWISE_DEPLOYMENT_GUIDE.md`) without deploying publicly until explicitly approved.
