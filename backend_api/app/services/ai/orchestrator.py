import logging
import os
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
    GeminiDiagnostics,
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

    def _get_setting_value(self, attr: str, default: str = "") -> str:
        val = getattr(self.settings, attr, "")
        cleaned = str(val).strip() if val is not None else ""
        if not cleaned and self._settings_override is None:
            cleaned = os.environ.get(attr, "").strip()
        return cleaned or default

    def _has_key(self, attr: str) -> bool:
        return bool(self._get_setting_value(attr))

    def get_provider_availability(self) -> List[ProviderAvailability]:
        openai_model = self._get_setting_value("OPENAI_MODEL", "gpt-4o-mini")
        gemini_model = self._get_setting_value("GEMINI_MODEL", "gemini-2.5-flash")
        return [
            ProviderAvailability(
                name="openai",
                capability="llm_chat",
                configured=self._has_key("OPENAI_API_KEY"),
                status="configured" if self._has_key("OPENAI_API_KEY") else "unconfigured",
                model=openai_model,
            ),
            ProviderAvailability(
                name="gemini",
                capability="llm_chat",
                configured=self._has_key("GEMINI_API_KEY"),
                status="configured" if self._has_key("GEMINI_API_KEY") else "unconfigured",
                model=gemini_model,
            ),
            ProviderAvailability(
                name="openai_vision",
                capability="vision_analysis",
                configured=self._has_key("OPENAI_API_KEY"),
                status="configured" if self._has_key("OPENAI_API_KEY") else "unconfigured",
                model=openai_model,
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
        gemini_key = self._get_setting_value("GEMINI_API_KEY")
        gemini_model = self._get_setting_value("GEMINI_MODEL", "gemini-2.5-flash")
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
            diagnostics=GeminiDiagnostics(
                gemini_api_key_configured=bool(gemini_key),
                gemini_model=gemini_model,
                provider_status="configured" if gemini_key else "unconfigured",
            ),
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

    @staticmethod
    def _trim_history(req: AIChatRequest, max_turns: int = 12, max_chars: int = 8000) -> List[Dict[str, str]]:
        recent = list(req.history[-max_turns:])
        kept: List[Dict[str, str]] = []
        total = 0
        for item in reversed(recent):
            txt = item.content.strip()
            if not txt:
                continue
            if total + len(txt) > max_chars and kept:
                break
            total += len(txt)
            kept.append({"role": item.role, "content": txt})
        kept.reverse()
        return kept

    def _build_system_prompt(self, req: AIChatRequest) -> str:
        lang_hint = (
            "Respond in natural Bahasa Indonesia unless the user writes in another language."
            if req.language == "id"
            else "Respond in natural English unless the user writes in another language."
        )
        return (
            f"{req.system_instructions}\n"
            f"Language preference: {lang_hint}\n"
            f"Available SkinWise AI context (only use if relevant to the user's question; "
            f"do not assume missing fields): {req.context_summary}"
        )

    def _call_openai(self, req: AIChatRequest, api_key: str, model_name: str) -> str:
        messages: List[Dict[str, str]] = [{"role": "system", "content": self._build_system_prompt(req)}]
        messages.extend(self._trim_history(req))
        messages.append({"role": "user", "content": req.message.strip()})
        with httpx.Client(timeout=self.timeout_seconds) as client:
            resp = client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {api_key}"},
                json={
                    "model": model_name,
                    "messages": messages,
                    "max_tokens": 1000,
                    "temperature": 0.7,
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

    def _call_gemini(self, req: AIChatRequest, api_key: str, model_name: str) -> str:
        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{model_name}:generateContent"
        )
        contents: List[Dict[str, Any]] = []
        for turn in self._trim_history(req):
            contents.append(
                {
                    "role": "model" if turn["role"] == "assistant" else "user",
                    "parts": [{"text": turn["content"]}],
                }
            )
        contents.append({"role": "user", "parts": [{"text": req.message.strip()}]})
        with httpx.Client(timeout=self.timeout_seconds) as client:
            resp = client.post(
                url,
                headers={"x-goog-api-key": api_key},
                json={
                    "systemInstruction": {"parts": [{"text": self._build_system_prompt(req)}]},
                    "contents": contents,
                },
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
        openai_key = self._get_setting_value("OPENAI_API_KEY")
        gemini_key = self._get_setting_value("GEMINI_API_KEY")
        openai_model = self._get_setting_value("OPENAI_MODEL", "gpt-4o-mini")
        gemini_model = self._get_setting_value("GEMINI_MODEL", "gemini-2.5-flash")

        providers_to_try: List[tuple[str, str, str]] = []
        if openai_key:
            providers_to_try.append(("openai", openai_model, openai_key))
        if gemini_key:
            providers_to_try.append(("gemini", gemini_model, gemini_key))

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
                        self._call_openai(req, api_key, model_name)
                        if provider_name == "openai"
                        else self._call_gemini(req, api_key, model_name)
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
