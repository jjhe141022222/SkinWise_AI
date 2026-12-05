# SkinWise AI — AI Provider Status Report

**Audit Date:** 2026-12-05  
**Source:** `backend_api/app/core/config.py` (`get_settings()`)

---

## 1. Environment Credential Status

| Environment Variable | Purpose | Status in Current Environment |
| --- | --- | --- |
| `OPENAI_API_KEY` | OpenAI LLM & Vision (`gpt-4o-mini`) | **MISSING** |
| `GEMINI_API_KEY` | Google Gemini LLM & Vision | **MISSING** |
| `GOOGLE_CLOUD_VISION_API_KEY` | Cloud Vision OCR fallback | **MISSING** |
| `BPOM_SATUDATA_API_KEY` | Official BPOM SatuData API | **MISSING** |
| `BPOM_SATUDATA_API_URL` | Official BPOM SatuData URL | **MISSING** |

---

## 2. Operational Implications & Honest Testing Scope

- **Live External Inference:** Because `OPENAI_API_KEY` and `GEMINI_API_KEY` are currently **unset**, live external LLM and vision inference **cannot be tested** in this environment.
- **Deterministic & Mocked Verification:** All orchestration, timeout/retry, malformed-response handling, fallback behavior, and user-isolation checks are verified with deterministic unit and integration tests using mocked transport responses.
- **Fallback Behavior:** Whenever external keys are missing or unreachable, SkinWise AI returns an explicit `unavailable` / `inference_unavailable` status with live user context attached and zero fabricated AI claims.
