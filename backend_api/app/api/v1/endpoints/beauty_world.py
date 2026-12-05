from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.tables import User
from app.services.beauty_world.catalog import ALLOWED_DECORATIONS, AVATAR_OPTIONS, ROOM_THEMES
from app.services.beauty_world.schemas import (
    AchievementDto,
    AvatarResponse,
    AvatarUpdateRequest,
    CollectionItemDto,
    EquipItemRequest,
    ExperienceResponse,
    RewardClaimRequest,
    RewardClaimResponse,
    RewardTransactionDto,
    RoomResponse,
    RoomUpdateRequest,
)
from app.services.beauty_world.service import BeautyWorldService

router = APIRouter(prefix="/beauty-world", tags=["beauty-world"])


@router.get("/avatar/options")
def get_avatar_options(current_user: User = Depends(get_current_user)):
    _ = current_user.id
    return {
        "avatar_options": AVATAR_OPTIONS,
        "room_themes": ROOM_THEMES,
        "decorations": ALLOWED_DECORATIONS,
    }


@router.get("/avatar", response_model=AvatarResponse)
def get_my_avatar(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return BeautyWorldService(db).get_or_create_avatar(current_user.id)


@router.put("/avatar", response_model=AvatarResponse)
def update_my_avatar(
    payload: AvatarUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return BeautyWorldService(db).update_avatar(current_user.id, payload)


@router.get("/room", response_model=RoomResponse)
def get_my_room(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return BeautyWorldService(db).get_or_create_room(current_user.id)


@router.put("/room", response_model=RoomResponse)
def update_my_room(
    payload: RoomUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return BeautyWorldService(db).update_room(current_user.id, payload)


@router.post("/room/reset", response_model=RoomResponse)
def reset_my_room(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return BeautyWorldService(db).reset_room(current_user.id)


@router.get("/experience", response_model=ExperienceResponse)
def get_my_experience(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return BeautyWorldService(db).get_experience_summary(current_user.id)


@router.get("/rewards/history", response_model=List[RewardTransactionDto])
def get_my_reward_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return BeautyWorldService(db).get_reward_history(current_user.id)


@router.post("/rewards/claim", response_model=RewardClaimResponse)
def claim_reward(
    payload: RewardClaimRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return BeautyWorldService(db).claim_reward(current_user.id, payload)


@router.get("/achievements", response_model=List[AchievementDto])
def get_my_achievements(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return BeautyWorldService(db).get_achievements(current_user.id)


@router.get("/collection", response_model=List[CollectionItemDto])
def get_my_collection(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return BeautyWorldService(db).get_collection(current_user.id)


@router.post("/collection/equip", response_model=List[CollectionItemDto])
def equip_collection_item(
    payload: EquipItemRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return BeautyWorldService(db).equip_collection_item(current_user.id, payload)
