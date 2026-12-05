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


class AIStatusResponse(BaseModel):
    overall_status: Literal["ready", "fallback_only"]
    providers: List[ProviderAvailability]
    usage_summary: AIUsageSummary


class AIChatRequest(BaseModel):
    user_id: str = Field(..., min_length=1)
    message: str = Field(..., min_length=1, max_length=1500)
    context_summary: Dict[str, Any] = Field(default_factory=dict)
    system_instructions: str = Field(
        default=(
            "You are SkinWise AI Skincare Assistant. Answer concisely using ONLY the provided "
            "user context and never fabricate clinical diagnoses, citations, or BPOM status."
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
