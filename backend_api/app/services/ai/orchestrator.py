import logging
import threading
import time
from typing import Any, Dict, List, Optional

import httpx

from app.core.config import Settings, get_settings
from app.services.ai.schemas import (
    AIChatRequest,
    AIChatResult,
    AIStatusResponse,
    AIUsageSummary,
    ProviderAvailability,
)

logger = logging.getLogger("skinwise.ai")


class AIOrchestrator:
    """Centralized, fault-tolerant AI provider orchestration with validation and telemetry."""

    def __init__(
        self,
        settings: Optional[Settings] = None,
        timeout_seconds: float = 15.0,
        max_retries: int = 1,
    ) -> None:
        self._settings_override = settings
        self.timeout_seconds = timeout_seconds
        self.max_retries = max_retries
        self._lock = threading.Lock()
        self._total_requests = 0
        self._connected_requests = 0
        self._fallback_requests = 0
        self._error_count = 0
        self._total_latency_ms = 0.0

    @property
    def settings(self) -> Settings:
        return self._settings_override or get_settings()

    def _has_key(self, attr: str) -> bool:
        val = getattr(self.settings, attr, "")
        return bool(val and str(val).strip())

    def get_provider_availability(self) -> List[ProviderAvailability]:
        return [
            ProviderAvailability(
                name="openai",
                capability="llm_chat",
                configured=self._has_key("OPENAI_API_KEY"),
                status="configured" if self._has_key("OPENAI_API_KEY") else "unconfigured",
                model="gpt-4o-mini",
            ),
            ProviderAvailability(
                name="gemini",
                capability="llm_chat",
                configured=self._has_key("GEMINI_API_KEY"),
                status="configured" if self._has_key("GEMINI_API_KEY") else "unconfigured",
                model="gemini-1.5-flash",
            ),
            ProviderAvailability(
                name="openai_vision",
                capability="vision_analysis",
                configured=self._has_key("OPENAI_API_KEY"),
                status="configured" if self._has_key("OPENAI_API_KEY") else "unconfigured",
                model="gpt-4o-mini",
            ),
            ProviderAvailability(
                name="google_cloud_vision",
                capability="ocr_cloud",
                configured=self._has_key("GOOGLE_CLOUD_VISION_API_KEY"),
                status="configured" if self._has_key("GOOGLE_CLOUD_VISION_API_KEY") else "unconfigured",
                model="vision-v1",
            ),
            ProviderAvailability(
                name="bpom_satudata",
                capability="bpom_registry",
                configured=self._has_key("BPOM_SATUDATA_API_KEY") and self._has_key("BPOM_SATUDATA_API_URL"),
                status=(
                    "configured"
                    if self._has_key("BPOM_SATUDATA_API_KEY") and self._has_key("BPOM_SATUDATA_API_URL")
                    else "unconfigured"
                ),
                model=None,
            ),
        ]

    def get_status(self) -> AIStatusResponse:
        providers = self.get_provider_availability()
        any_llm = any(p.capability == "llm_chat" and p.configured for p in providers)
        with self._lock:
            avg_ms = (
                round(self._total_latency_ms / self._total_requests, 2)
                if self._total_requests > 0
                else 0.0
            )
            usage = AIUsageSummary(
                total_requests=self._total_requests,
                connected_requests=self._connected_requests,
                fallback_requests=self._fallback_requests,
                error_count=self._error_count,
                avg_latency_ms=avg_ms,
            )
        return AIStatusResponse(
            overall_status="ready" if any_llm else "fallback_only",
            providers=providers,
            usage_summary=usage,
        )

    def _record_metrics(self, *, connected: bool, latency_ms: float, errored: bool) -> None:
        with self._lock:
            self._total_requests += 1
            self._total_latency_ms += latency_ms
            if connected:
                self._connected_requests += 1
            else:
                self._fallback_requests += 1
            if errored:
                self._error_count += 1

    def _call_openai(self, req: AIChatRequest, api_key: str) -> str:
        with httpx.Client(timeout=self.timeout_seconds) as client:
            resp = client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {api_key}"},
                json={
                    "model": "gpt-4o-mini",
                    "messages": [
                        {
                            "role": "system",
                            "content": f"{req.system_instructions} Context: {req.context_summary}",
                        },
                        {"role": "user", "content": req.message.strip()},
                    ],
                    "max_tokens": 450,
                },
            )
            resp.raise_for_status()
            data: Dict[str, Any] = resp.json()
        choices = data.get("choices")
        if not isinstance(choices, list) or not choices:
            raise ValueError("Malformed OpenAI response: missing choices")
        content = choices[0].get("message", {}).get("content")
        if not isinstance(content, str) or not content.strip():
            raise ValueError("Malformed OpenAI response: empty message content")
        return content.strip()

    def _call_gemini(self, req: AIChatRequest, api_key: str) -> str:
        url = (
            "https://generativelanguage.googleapis.com/v1beta/models/"
            "gemini-1.5-flash:generateContent"
        )
        prompt = f"{req.system_instructions}\nContext: {req.context_summary}\nUser: {req.message.strip()}"
        with httpx.Client(timeout=self.timeout_seconds) as client:
            resp = client.post(
                url,
                headers={"x-goog-api-key": api_key},
                json={"contents": [{"parts": [{"text": prompt}]}]},
            )
            resp.raise_for_status()
            data: Dict[str, Any] = resp.json()
        candidates = data.get("candidates")
        if not isinstance(candidates, list) or not candidates:
            raise ValueError("Malformed Gemini response: missing candidates")
        parts = candidates[0].get("content", {}).get("parts", [])
        if not parts or not isinstance(parts[0].get("text"), str) or not parts[0]["text"].strip():
            raise ValueError("Malformed Gemini response: empty text")
        return parts[0]["text"].strip()

    def generate_chat_reply(self, req: AIChatRequest) -> AIChatResult:
        start = time.perf_counter()
        openai_key = (getattr(self.settings, "OPENAI_API_KEY", "") or "").strip()
        gemini_key = (getattr(self.settings, "GEMINI_API_KEY", "") or "").strip()

        providers_to_try: List[tuple[str, str, str]] = []
        if openai_key:
            providers_to_try.append(("openai", "gpt-4o-mini", openai_key))
        if gemini_key:
            providers_to_try.append(("gemini", "gemini-1.5-flash", gemini_key))

        if not providers_to_try:
            latency_ms = round((time.perf_counter() - start) * 1000, 2)
            self._record_metrics(connected=False, latency_ms=latency_ms, errored=False)
            return AIChatResult(
                provider_status="unavailable",
                provider_name="unconfigured",
                reply=(
                    "External LLM provider is not configured on this server (OPENAI_API_KEY / GEMINI_API_KEY unset). "
                    "No fabricated AI response was generated. Your live SkinWise context is attached below."
                ),
                latency_ms=latency_ms,
                attempts=0,
                fallback_used=True,
                error_code="provider_unconfigured",
            )

        attempts = 0
        last_error = "provider_unavailable"
        last_provider = providers_to_try[0][0]
        last_model = providers_to_try[0][1]

        for provider_name, model_name, api_key in providers_to_try:
            last_provider = provider_name
            last_model = model_name
            for _ in range(self.max_retries + 1):
                attempts += 1
                try:
                    reply = (
                        self._call_openai(req, api_key)
                        if provider_name == "openai"
                        else self._call_gemini(req, api_key)
                    )
                    latency_ms = round((time.perf_counter() - start) * 1000, 2)
                    self._record_metrics(connected=True, latency_ms=latency_ms, errored=False)
                    return AIChatResult(
                        provider_status="connected",
                        provider_name=provider_name,
                        model=model_name,
                        reply=reply,
                        latency_ms=latency_ms,
                        attempts=attempts,
                        fallback_used=False,
                    )
                except httpx.TimeoutException:
                    last_error = "provider_timeout"
                    logger.warning("AI provider %s timed out (attempt %d)", provider_name, attempts)
                except httpx.HTTPStatusError as exc:
                    last_error = f"provider_http_{exc.response.status_code}"
                    logger.warning("AI provider %s HTTP error: %s", provider_name, exc.response.status_code)
                    break  # Do not hammer on 4xx/5xx status errors
                except (ValueError, KeyError, TypeError) as exc:
                    last_error = "malformed_provider_response"
                    logger.warning("AI provider %s malformed response: %s", provider_name, type(exc).__name__)
                    break
                except Exception as exc:
                    last_error = "provider_request_failed"
                    logger.warning("AI provider %s unexpected error: %s", provider_name, type(exc).__name__)

        latency_ms = round((time.perf_counter() - start) * 1000, 2)
        self._record_metrics(connected=False, latency_ms=latency_ms, errored=True)
        return AIChatResult(
            provider_status="unavailable",
            provider_name=last_provider,
            model=last_model,
            reply=(
                "External AI assistant provider is currently unreachable or returned an invalid response. "
                "Your workspace context is attached, and no synthetic LLM response was generated."
            ),
            latency_ms=latency_ms,
            attempts=attempts,
            fallback_used=True,
            error_code=last_error,
        )


_orchestrator_singleton: Optional[AIOrchestrator] = None


def get_ai_orchestrator() -> AIOrchestrator:
    global _orchestrator_singleton
    if _orchestrator_singleton is None:
        _orchestrator_singleton = AIOrchestrator()
    return _orchestrator_singleton
