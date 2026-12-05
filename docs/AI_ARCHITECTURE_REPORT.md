# SkinWise AI — Architecture Audit Report

**Scope:** Read-only audit of `backend_api/app/` prior to Next-Generation AI & Technology Development.

---

## 1. Existing Architecture Inventory

| Domain | Existing Modules | Current Capabilities |
| --- | --- | --- |
| **Config & Security** | `app/core/config.py`, `security.py`, `dependencies.py`, `middleware/security.py` | Pydantic `Settings` (`.env`), JWT auth, rate-limiting, request size limits, private storage |
| **Assistant** | `app/api/v1/endpoints/assistant.py` | Inline `httpx.Client(timeout=20.0)` call to OpenAI `gpt-4o-mini`; retrieves user `SkinProfile`, `SkinAnalysis`, `SkincareRoutine`, `SkinProgressRecord`, `Product`, and `Ingredient` matches |
| **Skin Analysis** | `app/services/skin_analysis/inference_provider.py`, `image_quality.py`, `insights_engine.py` | `SkinInferenceProvider` ABC (`OpenAIVisionSkinProvider`, `UnconfiguredSkinInferenceProvider`), OpenCV quality & Haar face detection, honest `inference_unavailable` fallback |
| **OCR & Scanner** | `app/services/ocr/*` (`ocr_orchestrator.py`, `paddle_provider.py`, `easy_provider.py`, `confidence.py`, `barcode_service.py`) | Multi-provider OCR orchestration, INCI normalization, confidence scoring, barcode lookup |
| **Ingredients & Formula** | `app/services/ingredients/*`, `app/services/formula/*` | Monograph matching, synonym resolution, INCI parser, interaction & compatibility rules |
| **Recommendations & Catalog** | `app/services/recommendations/*`, `app/services/catalog/*` | Catalog ingestion, eligibility filtering, comparison, scoring |
| **BPOM & Routines** | `app/services/bpom/*`, `app/services/routines/*` | BPOM search/audit/matching/verification services; AM/PM routine builder & safety checks |

---

## 2. Highest-Impact Architectural Gaps Identified

1. **No Centralized AI Orchestration Layer:**
   - `assistant.py` makes a raw inline `httpx.Client` call to OpenAI without shared retry logic, structured response validation, usage/latency telemetry, or unified provider status reporting.
   - `GEMINI_API_KEY` is declared in `app/core/config.py` but not wired into a unified provider registry.
2. **Missing Provider Availability Endpoint:**
   - Frontend and ops cannot query which AI providers (LLM chat, Vision inference, BPOM adapter) are configured and healthy without triggering an analysis/chat call.
3. **Resilience & Malformed Response Handling:**
   - External LLM/vision responses need centralized Pydantic validation, timeout/retry handling, and guaranteed non-crashing fallback when providers return malformed JSON or empty choices.
4. **Telemetry & Usage Monitoring:**
   - No centralized usage/latency/error tracking per request (`provider_name`, `latency_ms`, `fallback_used`, `estimated_tokens`) scoped safely without leaking secrets or PII.
