# SkinWise AI — Technology Roadmap

**Guiding Principle:** Evolve intelligence, accuracy, and reliability across the **6 existing core experiences** (`Skin Profile`, `Product Scanner`, `Ingredient Intelligence`, `Smart Recommendations`, `Skincare Routine`, `Lumi AI Assistant`) without adding primary navigation items or fabricating AI capabilities.

---

## Phase 1 — Centralized AI Intelligence Architecture *(Implemented Next)*
- Centralized `app/services/ai/` orchestration layer (`AIOrchestrator`, `AIProviderRegistry`, Pydantic schemas, timeout/retry, malformed-response protection, usage/latency metrics, and `GET /api/v1/ai/status`).
- Refactor `assistant.py` to route through `AIOrchestrator` with strict user isolation.

## Phase 2 — Lumi AI Brain (Retrieval-Grounded Context)
- Expand context retrieval across Skin Profile, Facial Analysis, Scanner results, Ingredient monographs, Catalog, Recommendations, Routines, Progress, and Scientific Evidence.
- Enforce citation/evidence grounding and explicit uncertainty when evidence is absent.

## Phase 3 — Advanced Skin Analysis
- Enhance `SkinInferenceProvider` with region mapping, lighting/quality comparability checks, confidence/uncertainty reporting, and clear separation of visual observations vs questionnaire data vs non-diagnostic guidance.

## Phase 4 — Intelligent Product Recommendation Engine
- Multi-factor scoring (skin type, concerns, sensitivities, compatibility, budget, routine overlap, catalog completeness, verification status) with transparent explanations and alternatives.

## Phase 5 — Scientific Ingredient Intelligence
- Structured graph/relationships between ingredients, synonyms, functions, mechanisms, compatibility, irritancy, and tiered evidence provenance (`clinical`, `in-vivo`, `in-vitro`, `preliminary`).

## Phase 6 — Scanner Technology
- Further refine OCR segmentation, INCI normalization, barcode matching, manual correction workflow, and authoritative BPOM verification when credentials are configured.

## Phase 7 — Adaptive Skin Progress
- Longitudinal lighting/angle comparability gates, routine-change correlation, reaction logs, and uncertainty warnings.

## Phase 8 — Performance, Privacy & Security
- Query optimization, background job handling, safe caching, image deletion auditability, rate limiting, and AI cost observability.
