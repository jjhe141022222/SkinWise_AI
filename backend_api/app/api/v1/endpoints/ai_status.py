from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user
from app.models.tables import User
from app.services.ai import AIStatusResponse, get_ai_orchestrator

router = APIRouter(prefix="/ai", tags=["ai"])


@router.get("/status", response_model=AIStatusResponse)
def get_ai_provider_status(
    current_user: User = Depends(get_current_user),
):
    """Return configured/unconfigured AI provider availability and safe usage metrics (no secrets)."""
    _ = current_user.id
    return get_ai_orchestrator().get_status()
