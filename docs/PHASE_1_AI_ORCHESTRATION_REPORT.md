# SkinWise AI — Phase 1: Centralized AI Intelligence Architecture Report

**Scope:** Architecture audit + Phase 1 implementation of a centralized, fault-tolerant AI orchestration layer inside `backend_api/` without creating a parallel backend or exposing API keys.

---

## 1. Deliverables Created

- [`AI_ARCHITECTURE_REPORT.md`](file:///Users/jhessen/AI/docs/AI_ARCHITECTURE_REPORT.md) — Read-only audit of existing backend modules and highest-impact gaps.
- [`AI_PROVIDER_STATUS_REPORT.md`](file:///Users/jhessen/AI/docs/AI_PROVIDER_STATUS_REPORT.md) — Environment key status (`OPENAI_API_KEY`, `GEMINI_API_KEY`, `GOOGLE_CLOUD_VISION_API_KEY`, `BPOM_SATUDATA_API_KEY`, `BPOM_SATUDATA_API_URL` all currently `MISSING`).
- [`SKINWISE_AI_TECHNOLOGY_ROADMAP.md`](file:///Users/jhessen/AI/docs/SKINWISE_AI_TECHNOLOGY_ROADMAP.md) — 8-phase roadmap aligned to the 6 core user experiences.

---

## 2. Phase 1 Implementation (`backend_api/app/services/ai/`)

- [`app/services/ai/schemas.py`](file:///Users/jhessen/AI/backend_api/app/services/ai/schemas.py): Pydantic v2 contracts (`ProviderAvailability`, `AIUsageSummary`, `AIStatusResponse`, `AIChatRequest`, `AIChatResult`).
- [`app/services/ai/orchestrator.py`](file:///Users/jhessen/AI/backend_api/app/services/ai/orchestrator.py): `AIOrchestrator` providing:
  - Unified availability checks for `openai`, `gemini`, `openai_vision`, `google_cloud_vision`, and `bpom_satudata` (never returning raw credentials).
  - Timeout (`15.0s`), retry (`max_retries=1`), strict response schema validation, and graceful `unavailable` fallback.
  - Thread-safe usage & error telemetry (`total_requests`, `connected_requests`, `fallback_requests`, `error_count`, `avg_latency_ms`).
- [`app/api/v1/endpoints/ai_status.py`](file:///Users/jhessen/AI/backend_api/app/api/v1/endpoints/ai_status.py) & [`app/api/v1/router.py`](file:///Users/jhessen/AI/backend_api/app/api/v1/router.py): Authenticated `GET /api/v1/ai/status` endpoint.
- [`app/api/v1/endpoints/assistant.py`](file:///Users/jhessen/AI/backend_api/app/api/v1/endpoints/assistant.py): Refactored `POST /api/v1/assistant/chat` to route through `get_ai_orchestrator()` while preserving strict user isolation and backward-compatible response fields.

---

## 3. Verification Results

- **Phase 1 Backend Tests (`PYTHONPATH=. ./.venv/bin/pytest tests/test_phase1_ai_orchestration.py -v`):**
  - `5 passed in 0.83s` (unconfigured fallback & no secret leak, timeout retry & fallback, malformed response fallback, mocked connected OpenAI response, auth requirement on `/api/v1/ai/status` & User A/B isolation on `/api/v1/assistant/chat`).
- **Live Provider Note:** Because `OPENAI_API_KEY` and `GEMINI_API_KEY` are `MISSING` in the current environment, live external inference could not be tested.
- **Baseline Full Backend Suite (pre-Phase 1):** `37 passed, 1 failed` (`test_phase3_scanner_ocr.py::test_full_scan_multi_image_ocr_correction_confirm_and_idor` returned `no_text_detected` in the sandboxed environment).
- **Frontend Verification (`frontend-web/`):**
  - `npm run lint`: Passed (0 errors, 0 warnings)
  - `npx tsc --noEmit`: Passed (0 errors)
  - `npm run build`: Passed (`dist/assets/index-B72kXkbk.css` 43.19 kB, `dist/assets/index-DGK8vf_y.js` 446.83 kB)
  - `npm test`: Passed (`4` test files, `11` tests passed)
