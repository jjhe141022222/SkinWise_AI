from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field


class ProviderAvailability(BaseModel):
    name: str
    capability: Literal["llm_chat", "vision_analysis", "ocr_cloud", "bpom_registry"]
    configured: bool
    status: Literal["configured", "unconfigured"]
    model: Optional[str] = None


class AIUsageSummary(BaseModel):
    total_requests: int = 0
    connected_requests: int = 0
    fallback_requests: int = 0
    error_count: int = 0
    avg_latency_ms: float = 0.0


class GeminiDiagnostics(BaseModel):
    gemini_api_key_configured: bool
    gemini_model: str
    provider_status: Literal["configured", "unconfigured"]


class AIStatusResponse(BaseModel):
    overall_status: Literal["ready", "fallback_only"]
    providers: List[ProviderAvailability]
    usage_summary: AIUsageSummary
    diagnostics: Optional[GeminiDiagnostics] = None


class AIChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=4000)


class AIChatRequest(BaseModel):
    user_id: str = Field(..., min_length=1)
    message: str = Field(..., min_length=1, max_length=2000)
    history: List[AIChatMessage] = Field(default_factory=list, max_length=24)
    language: Literal["id", "en"] = Field(default="id")
    context_summary: Dict[str, Any] = Field(default_factory=dict)
    system_instructions: str = Field(
        default=(
            "You are Lumi, SkinWise AI's general conversational AI assistant with deep expertise in skincare, "
            "cosmetic ingredients (INCI), routines, and skin health. "
            "For general questions (writing, brainstorming, translation, study, everyday topics), answer naturally, "
            "helpfully, and directly in the user's language (Indonesian or English) without forcing skincare into unrelated topics. "
            "For skincare and skin health topics: use verified SkinWise AI context when provided, explain clearly for everyday users, "
            "distinguish established facts from possibilities/opinions, never fabricate product ingredients, BPOM status, clinical diagnoses, "
            "or fake citations, and advise consulting a dermatologist or doctor for medical skin concerns."
        )
    )


class AIChatResult(BaseModel):
    provider_status: Literal["connected", "unavailable"]
    provider_name: str
    model: Optional[str] = None
    reply: str
    latency_ms: float = 0.0
    attempts: int = 0
    fallback_used: bool = False
    error_code: Optional[str] = None
