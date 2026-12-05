import copy
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.exceptions import AppException, forbidden_error, not_found_error


def bad_request(message: str) -> AppException:
    return AppException(400, "BAD_REQUEST", message)
from app.models.tables import (
    BeautyRoom,
    Product,
    RewardTransaction,
    UserAchievement,
    UserAvatar,
    UserCollection,
    UserCollectionItem,
    UserExperience,
)
from app.services.beauty_world.catalog import (
    ACHIEVEMENTS_CATALOG,
    ALLOWED_DECORATIONS,
    AVATAR_OPTIONS,
    COLLECTION_CATALOG,
    DEFAULT_AVATAR_APPEARANCE,
    DEFAULT_AVATAR_FASHION,
    DEFAULT_ROOM_LAYOUT,
    FORBIDDEN_REWARD_ACTIONS,
    ROOM_THEMES,
    XP_RULES,
    compute_level_info,
)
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


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


class BeautyWorldService:
    """Backend-validated Avatar, Beauty Room, XP/Reward, Achievement, and Collection service."""

    def __init__(self, db: Session) -> None:
        self.db = db

    # ------------------------------------------------------------------
    # Experience & Level Helpers
    # ------------------------------------------------------------------
    def get_or_create_experience(self, user_id: str) -> UserExperience:
        exp = self.db.query(UserExperience).filter(UserExperience.user_id == user_id).first()
        if exp:
            return exp
        exp = UserExperience(user_id=user_id, total_xp=0, level=1, title="Beauty Beginner")
        self.db.add(exp)
        try:
            self.db.commit()
            self.db.refresh(exp)
            return exp
        except IntegrityError:
            self.db.rollback()
            existing = self.db.query(UserExperience).filter(UserExperience.user_id == user_id).first()
            if existing:
                return existing
            raise

    def _sync_level_unlocks(self, user_id: str, level: int) -> List[str]:
        unlocked_keys: List[str] = []
        existing = {
            row.item_key
            for row in self.db.query(UserCollectionItem).filter(UserCollectionItem.user_id == user_id).all()
        }
        for item in COLLECTION_CATALOG:
            key = str(item["item_key"])
            req_lvl = int(item["unlock_level"])
            if level >= req_lvl and key not in existing:
                self.db.add(
                    UserCollectionItem(
                        user_id=user_id,
                        item_key=key,
                        category=str(item["category"]),
                        equipped=False,
                    )
                )
                unlocked_keys.append(key)
        if unlocked_keys:
            try:
                self.db.commit()
            except IntegrityError:
                self.db.rollback()
        return unlocked_keys

    # ------------------------------------------------------------------
    # Avatar
    # ------------------------------------------------------------------
    def get_or_create_avatar(self, user_id: str) -> AvatarResponse:
        avatar = self.db.query(UserAvatar).filter(UserAvatar.user_id == user_id).first()
        if not avatar:
            avatar = UserAvatar(
                user_id=user_id,
                appearance_json=copy.deepcopy(DEFAULT_AVATAR_APPEARANCE),
                fashion_json=copy.deepcopy(DEFAULT_AVATAR_FASHION),
                expression="happy",
                pose="standing",
            )
            self.db.add(avatar)
            try:
                self.db.commit()
                self.db.refresh(avatar)
            except IntegrityError:
                self.db.rollback()
                avatar = self.db.query(UserAvatar).filter(UserAvatar.user_id == user_id).first()
        self._sync_level_unlocks(user_id, self.get_or_create_experience(user_id).level)
        return self._to_avatar_response(avatar)

    def update_avatar(self, user_id: str, payload: AvatarUpdateRequest) -> AvatarResponse:
        avatar = self.db.query(UserAvatar).filter(UserAvatar.user_id == user_id).first()
        if not avatar:
            self.get_or_create_avatar(user_id)
            avatar = self.db.query(UserAvatar).filter(UserAvatar.user_id == user_id).first()

        appearance = dict(avatar.appearance_json or DEFAULT_AVATAR_APPEARANCE)
        for k, v in payload.appearance.items():
            if k not in DEFAULT_AVATAR_APPEARANCE:
                raise bad_request(f"Unsupported appearance field: {k}")
            if v not in AVATAR_OPTIONS[k]:
                raise bad_request(f"Invalid value '{v}' for appearance.{k}")
            appearance[k] = v

        fashion = dict(avatar.fashion_json or DEFAULT_AVATAR_FASHION)
        for k, v in payload.fashion.items():
            if k not in DEFAULT_AVATAR_FASHION:
                raise bad_request(f"Unsupported fashion field: {k}")
            if v not in AVATAR_OPTIONS[k]:
                raise bad_request(f"Invalid value '{v}' for fashion.{k}")
            fashion[k] = v

        if payload.expression is not None:
            if payload.expression not in AVATAR_OPTIONS["expression"]:
                raise bad_request(f"Invalid expression: {payload.expression}")
            avatar.expression = payload.expression

        if payload.pose is not None:
            if payload.pose not in AVATAR_OPTIONS["pose"]:
                raise bad_request(f"Invalid pose: {payload.pose}")
            avatar.pose = payload.pose

        avatar.appearance_json = appearance
        avatar.fashion_json = fashion
        self.db.commit()
        self.db.refresh(avatar)
        return self._to_avatar_response(avatar)

    @staticmethod
    def _to_avatar_response(avatar: UserAvatar) -> AvatarResponse:
        return AvatarResponse(
            id=avatar.id,
            user_id=avatar.user_id,
            appearance=avatar.appearance_json,
            fashion=avatar.fashion_json,
            expression=avatar.expression,
            pose=avatar.pose,
            updated_at=avatar.updated_at,
        )

    # ------------------------------------------------------------------
    # Beauty Room
    # ------------------------------------------------------------------
    def _owned_shelf_products(self, user_id: str) -> List[Dict[str, Any]]:
        rows = (
            self.db.query(UserCollection, Product)
            .join(Product, Product.id == UserCollection.product_id)
            .filter(UserCollection.user_id == user_id, UserCollection.is_archived.is_(False))
            .limit(8)
            .all()
        )
        return [
            {
                "collection_id": col.id,
                "product_id": prod.id,
                "brand": prod.brand,
                "name": prod.name,
                "category": prod.category,
                "status": col.status,
            }
            for col, prod in rows
        ]

    def get_or_create_room(self, user_id: str) -> RoomResponse:
        room = self.db.query(BeautyRoom).filter(BeautyRoom.user_id == user_id).first()
        if not room:
            room = BeautyRoom(
                user_id=user_id,
                theme_id="dark_cherry_boudoir",
                color_variant="rose_velvet",
                layout_json=copy.deepcopy(DEFAULT_ROOM_LAYOUT),
            )
            self.db.add(room)
            try:
                self.db.commit()
                self.db.refresh(room)
            except IntegrityError:
                self.db.rollback()
                room = self.db.query(BeautyRoom).filter(BeautyRoom.user_id == user_id).first()
        return self._to_room_response(room, user_id)

    def update_room(self, user_id: str, payload: RoomUpdateRequest) -> RoomResponse:
        room = self.db.query(BeautyRoom).filter(BeautyRoom.user_id == user_id).first()
        if not room:
            self.get_or_create_room(user_id)
            room = self.db.query(BeautyRoom).filter(BeautyRoom.user_id == user_id).first()

        target_theme = payload.theme_id or room.theme_id
        if target_theme not in ROOM_THEMES:
            raise bad_request(f"Unsupported room theme: {target_theme}")
        theme_meta = ROOM_THEMES[target_theme]
        allowed_variants = list(theme_meta["color_variants"])  # type: ignore[arg-type]

        target_variant = payload.color_variant or (
            room.color_variant if room.color_variant in allowed_variants else allowed_variants[0]
        )
        if target_variant not in allowed_variants:
            raise bad_request(f"Color variant '{target_variant}' not valid for theme '{target_theme}'")

        layout = copy.deepcopy(room.layout_json or DEFAULT_ROOM_LAYOUT)
        if payload.zones is not None:
            validated_zones: Dict[str, List[str]] = {}
            for zone_name, item_keys in payload.zones.items():
                if zone_name not in ("vanity", "decoration"):
                    raise bad_request(f"Unsupported room zone: {zone_name}")
                clean_keys: List[str] = []
                for key in item_keys:
                    if key not in ALLOWED_DECORATIONS:
                        raise bad_request(f"Unsupported decoration item: {key}")
                    if key not in clean_keys:
                        clean_keys.append(key)
                validated_zones[zone_name] = clean_keys[:8]
            layout["zones"] = validated_zones

        room.theme_id = target_theme
        room.color_variant = target_variant
        room.layout_json = layout
        self.db.commit()
        self.db.refresh(room)
        return self._to_room_response(room, user_id)

    def reset_room(self, user_id: str) -> RoomResponse:
        room = self.db.query(BeautyRoom).filter(BeautyRoom.user_id == user_id).first()
        if not room:
            return self.get_or_create_room(user_id)
        room.theme_id = "dark_cherry_boudoir"
        room.color_variant = "rose_velvet"
        room.layout_json = copy.deepcopy(DEFAULT_ROOM_LAYOUT)
        self.db.commit()
        self.db.refresh(room)
        return self._to_room_response(room, user_id)

    def _to_room_response(self, room: BeautyRoom, user_id: str) -> RoomResponse:
        return RoomResponse(
            id=room.id,
            user_id=room.user_id,
            theme_id=room.theme_id,
            color_variant=room.color_variant,
            layout=room.layout_json,
            owned_shelf_products=self._owned_shelf_products(user_id),
            updated_at=room.updated_at,
        )

    # ------------------------------------------------------------------
    # XP & Reward Engine
    # ------------------------------------------------------------------
    def get_experience_summary(self, user_id: str) -> ExperienceResponse:
        exp = self.get_or_create_experience(user_id)
        _, _, next_xp = compute_level_info(exp.total_xp)
        return ExperienceResponse(
            total_xp=exp.total_xp,
            level=exp.level,
            title=exp.title,
            next_level_xp=next_xp,
            xp_rules={
                k: {
                    "xp": r.xp,
                    "one_time": r.one_time,
                    "daily_limit": r.daily_limit,
                    "weekly_limit": r.weekly_limit,
                    "description": r.description,
                }
                for k, r in XP_RULES.items()
            },
        )

    def get_reward_history(self, user_id: str, limit: int = 50) -> List[RewardTransactionDto]:
        rows = (
            self.db.query(RewardTransaction)
            .filter(RewardTransaction.user_id == user_id)
            .order_by(RewardTransaction.created_at.desc())
            .limit(min(limit, 100))
            .all()
        )
        return [
            RewardTransactionDto(
                id=r.id,
                action_type=r.action_type,
                idempotency_key=r.idempotency_key,
                xp_awarded=r.xp_awarded,
                metadata=r.metadata_json,
                created_at=r.created_at,
            )
            for r in rows
        ]

    def claim_reward(self, user_id: str, payload: RewardClaimRequest) -> RewardClaimResponse:
        if payload.action_type in FORBIDDEN_REWARD_ACTIONS:
            raise bad_request(f"Action '{payload.action_type}' is not eligible for XP rewards.")
        rule = XP_RULES.get(payload.action_type)
        if not rule:
            raise bad_request(f"Unknown reward action_type: {payload.action_type}")

        exp = self.get_or_create_experience(user_id)

        # Idempotency check
        existing_tx = (
            self.db.query(RewardTransaction)
            .filter(
                RewardTransaction.user_id == user_id,
                RewardTransaction.idempotency_key == payload.idempotency_key,
            )
            .first()
        )
        if existing_tx:
            return RewardClaimResponse(
                awarded=False,
                duplicate=True,
                reason="idempotent_replay",
                xp_awarded=0,
                total_xp=exp.total_xp,
                level=exp.level,
                title=exp.title,
                newly_unlocked_achievements=[],
                newly_unlocked_items=[],
                transaction=RewardTransactionDto(
                    id=existing_tx.id,
                    action_type=existing_tx.action_type,
                    idempotency_key=existing_tx.idempotency_key,
                    xp_awarded=existing_tx.xp_awarded,
                    metadata=existing_tx.metadata_json,
                    created_at=existing_tx.created_at,
                ),
            )

        # One-time rule check
        if rule.one_time:
            prior_one = (
                self.db.query(RewardTransaction)
                .filter(
                    RewardTransaction.user_id == user_id,
                    RewardTransaction.action_type == rule.action_type,
                )
                .first()
            )
            if prior_one:
                return RewardClaimResponse(
                    awarded=False,
                    duplicate=True,
                    reason="one_time_already_claimed",
                    xp_awarded=0,
                    total_xp=exp.total_xp,
                    level=exp.level,
                    title=exp.title,
                    newly_unlocked_achievements=[],
                    newly_unlocked_items=[],
                )

        # Daily limit check
        now = _utc_now()
        if rule.daily_limit is not None:
            day_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
            today_count = (
                self.db.query(RewardTransaction)
                .filter(
                    RewardTransaction.user_id == user_id,
                    RewardTransaction.action_type == rule.action_type,
                    RewardTransaction.created_at >= day_start,
                )
                .count()
            )
            if today_count >= rule.daily_limit:
                return RewardClaimResponse(
                    awarded=False,
                    duplicate=False,
                    reason="daily_limit_reached",
                    xp_awarded=0,
                    total_xp=exp.total_xp,
                    level=exp.level,
                    title=exp.title,
                    newly_unlocked_achievements=[],
                    newly_unlocked_items=[],
                )

        # Weekly limit check
        if rule.weekly_limit is not None:
            week_start = (now - timedelta(days=now.weekday())).replace(
                hour=0, minute=0, second=0, microsecond=0
            )
            week_count = (
                self.db.query(RewardTransaction)
                .filter(
                    RewardTransaction.user_id == user_id,
                    RewardTransaction.action_type == rule.action_type,
                    RewardTransaction.created_at >= week_start,
                )
                .count()
            )
            if week_count >= rule.weekly_limit:
                return RewardClaimResponse(
                    awarded=False,
                    duplicate=False,
                    reason="weekly_limit_reached",
                    xp_awarded=0,
                    total_xp=exp.total_xp,
                    level=exp.level,
                    title=exp.title,
                    newly_unlocked_achievements=[],
                    newly_unlocked_items=[],
                )

        tx = RewardTransaction(
            user_id=user_id,
            action_type=rule.action_type,
            idempotency_key=payload.idempotency_key,
            xp_awarded=rule.xp,
            metadata_json=payload.metadata,
        )
        self.db.add(tx)
        try:
            self.db.flush()
        except IntegrityError:
            self.db.rollback()
            exp = self.get_or_create_experience(user_id)
            return RewardClaimResponse(
                awarded=False,
                duplicate=True,
                reason="concurrent_duplicate_prevented",
                xp_awarded=0,
                total_xp=exp.total_xp,
                level=exp.level,
                title=exp.title,
                newly_unlocked_achievements=[],
                newly_unlocked_items=[],
            )

        exp.total_xp += rule.xp
        new_level, new_title, _ = compute_level_info(exp.total_xp)
        exp.level = new_level
        exp.title = new_title
        self.db.commit()
        self.db.refresh(tx)
        self.db.refresh(exp)

        newly_items = self._sync_level_unlocks(user_id, exp.level)
        newly_achievements = self._evaluate_achievements(user_id)

        return RewardClaimResponse(
            awarded=True,
            duplicate=False,
            reason=None,
            xp_awarded=rule.xp,
            total_xp=exp.total_xp,
            level=exp.level,
            title=exp.title,
            newly_unlocked_achievements=newly_achievements,
            newly_unlocked_items=newly_items,
            transaction=RewardTransactionDto(
                id=tx.id,
                action_type=tx.action_type,
                idempotency_key=tx.idempotency_key,
                xp_awarded=tx.xp_awarded,
                metadata=tx.metadata_json,
                created_at=tx.created_at,
            ),
        )

    # ------------------------------------------------------------------
    # Achievements & Collection
    # ------------------------------------------------------------------
    def _evaluate_achievements(self, user_id: str) -> List[str]:
        existing = {
            row.achievement_key
            for row in self.db.query(UserAchievement).filter(UserAchievement.user_id == user_id).all()
        }
        unlocked_now: List[str] = []
        for ach in ACHIEVEMENTS_CATALOG:
            key = str(ach["achievement_key"])
            if key in existing:
                continue
            action = str(ach["trigger_action"])
            min_count = int(ach["min_count"])
            count = (
                self.db.query(RewardTransaction)
                .filter(
                    RewardTransaction.user_id == user_id,
                    RewardTransaction.action_type == action,
                )
                .count()
            )
            if count >= min_count:
                self.db.add(UserAchievement(user_id=user_id, achievement_key=key))
                unlocked_now.append(key)
        if unlocked_now:
            try:
                self.db.commit()
            except IntegrityError:
                self.db.rollback()
        return unlocked_now

    def get_achievements(self, user_id: str) -> List[AchievementDto]:
        rows = {
            r.achievement_key: r.unlocked_at
            for r in self.db.query(UserAchievement).filter(UserAchievement.user_id == user_id).all()
        }
        return [
            AchievementDto(
                achievement_key=str(a["achievement_key"]),
                category=str(a["category"]),
                title=str(a["title"]),
                description=str(a["description"]),
                unlocked=str(a["achievement_key"]) in rows,
                unlocked_at=rows.get(str(a["achievement_key"])),
            )
            for a in ACHIEVEMENTS_CATALOG
        ]

    def get_collection(self, user_id: str) -> List[CollectionItemDto]:
        exp = self.get_or_create_experience(user_id)
        self._sync_level_unlocks(user_id, exp.level)
        owned = {
            r.item_key: r
            for r in self.db.query(UserCollectionItem).filter(UserCollectionItem.user_id == user_id).all()
        }
        return [
            CollectionItemDto(
                item_key=str(item["item_key"]),
                category=str(item["category"]),
                label=str(item["label"]),
                unlock_level=int(item["unlock_level"]),
                unlocked=str(item["item_key"]) in owned,
                equipped=bool(owned[str(item["item_key"])].equipped) if str(item["item_key"]) in owned else False,
                unlocked_at=owned[str(item["item_key"])].unlocked_at if str(item["item_key"]) in owned else None,
            )
            for item in COLLECTION_CATALOG
        ]

    def equip_collection_item(self, user_id: str, payload: EquipItemRequest) -> List[CollectionItemDto]:
        valid_keys = {str(i["item_key"]) for i in COLLECTION_CATALOG}
        if payload.item_key not in valid_keys:
            raise not_found_error(f"Collection item '{payload.item_key}'")

        exp = self.get_or_create_experience(user_id)
        self._sync_level_unlocks(user_id, exp.level)

        item = (
            self.db.query(UserCollectionItem)
            .filter(
                UserCollectionItem.user_id == user_id,
                UserCollectionItem.item_key == payload.item_key,
            )
            .first()
        )
        if not item:
            raise forbidden_error("Item is locked and not owned by this user")

        if payload.equipped:
            # Unequip other items in the same category for this user only
            (
                self.db.query(UserCollectionItem)
                .filter(
                    UserCollectionItem.user_id == user_id,
                    UserCollectionItem.category == item.category,
                )
                .update({"equipped": False})
            )
        item.equipped = payload.equipped
        self.db.commit()
        return self.get_collection(user_id)
