from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, ConfigDict, Field


class AvatarUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    appearance: Dict[str, str] = Field(default_factory=dict)
    fashion: Dict[str, str] = Field(default_factory=dict)
    expression: Optional[str] = None
    pose: Optional[str] = None


class AvatarResponse(BaseModel):
    id: str
    user_id: str
    appearance: Dict[str, str]
    fashion: Dict[str, str]
    expression: str
    pose: str
    updated_at: datetime


class RoomUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    theme_id: Optional[str] = None
    color_variant: Optional[str] = None
    zones: Optional[Dict[str, List[str]]] = None


class RoomResponse(BaseModel):
    id: str
    user_id: str
    theme_id: str
    color_variant: str
    layout: Dict[str, Any]
    owned_shelf_products: List[Dict[str, Any]]
    updated_at: datetime


class RewardClaimRequest(BaseModel):
    """Strict payload: forbids client-supplied XP amounts."""

    model_config = ConfigDict(extra="forbid")

    action_type: str = Field(..., min_length=2, max_length=60)
    idempotency_key: str = Field(..., min_length=4, max_length=128)
    metadata: Dict[str, Any] = Field(default_factory=dict)


class RewardTransactionDto(BaseModel):
    id: str
    action_type: str
    idempotency_key: str
    xp_awarded: int
    metadata: Dict[str, Any]
    created_at: datetime


class RewardClaimResponse(BaseModel):
    awarded: bool
    duplicate: bool
    reason: Optional[str] = None
    xp_awarded: int
    total_xp: int
    level: int
    title: str
    newly_unlocked_achievements: List[str]
    newly_unlocked_items: List[str]
    transaction: Optional[RewardTransactionDto] = None


class ExperienceResponse(BaseModel):
    total_xp: int
    level: int
    title: str
    next_level_xp: Optional[int]
    xp_rules: Dict[str, Dict[str, Any]]


class AchievementDto(BaseModel):
    achievement_key: str
    category: str
    title: str
    description: str
    unlocked: bool
    unlocked_at: Optional[datetime] = None


class CollectionItemDto(BaseModel):
    item_key: str
    category: str
    label: str
    unlock_level: int
    unlocked: bool
    equipped: bool
    unlocked_at: Optional[datetime] = None


class EquipItemRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    item_key: str = Field(..., min_length=2, max_length=80)
    equipped: bool = True
