import uuid
from datetime import date, datetime
from typing import Any, Dict, List, Optional

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, JSONType, TimestampMixin, utcnow


def new_uuid() -> str:
    return str(uuid.uuid4())


# 1. Users & Auth Tokens
class User(TimestampMixin, Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    role: Mapped[str] = mapped_column(
        String(20),
        CheckConstraint("role IN ('USER', 'ADMIN')"),
        default="USER",
        nullable=False,
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    profile: Mapped[Optional["UserProfile"]] = relationship(
        back_populates="user", uselist=False, cascade="all, delete-orphan"
    )


class RefreshToken(TimestampMixin, Base):
    __tablename__ = "refresh_tokens"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    token_hash: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    revoked_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)


class PasswordResetToken(TimestampMixin, Base):
    __tablename__ = "password_reset_tokens"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    token_hash: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    used_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)


# 2. User Profiles
class UserProfile(TimestampMixin, Base):
    __tablename__ = "user_profiles"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    skin_type: Mapped[str] = mapped_column(String(40), default="Combination", nullable=False)
    concerns_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    sensitivities_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    avoided_ingredients_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    product_preferences_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    price_preference: Mapped[Optional[str]] = mapped_column(String(40), nullable=True)
    camera_consent_given: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    image_storage_consent: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    user: Mapped["User"] = relationship(back_populates="profile")


# 3, 4, 5. Skin Assessments, Private Images & Questionnaire Answers
class SkinAssessment(TimestampMixin, Base):
    __tablename__ = "skin_assessments"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    consent_given: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    consent_timestamp: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    visual_observations_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    ai_interpretation_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    confidence_metadata_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    limitations_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    status: Mapped[str] = mapped_column(String(30), default="in_progress", nullable=False)
    questionnaire_version: Mapped[str] = mapped_column(String(24), default="2026.1", nullable=False)
    current_step: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    primary_skin_type: Mapped[Optional[str]] = mapped_column(String(40), nullable=True)
    assessment_source: Mapped[str] = mapped_column(String(40), default="questionnaire", nullable=False)
    profile_generation_version: Mapped[str] = mapped_column(String(40), default="rule-engine-v1", nullable=False)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)


class SkinAssessmentImage(TimestampMixin, Base):
    __tablename__ = "skin_assessment_images"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    assessment_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("skin_assessments.id", ondelete="CASCADE"), index=True, nullable=False
    )
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    view_angle: Mapped[str] = mapped_column(
        String(16),
        CheckConstraint("view_angle IN ('front', 'left', 'right')"),
        nullable=False,
    )
    private_storage_key: Mapped[str] = mapped_column(String(255), nullable=False)
    mime_type: Mapped[str] = mapped_column(String(64), nullable=False)
    file_size_bytes: Mapped[int] = mapped_column(Integer, nullable=False)
    quality_metrics_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    deleted_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)


class SkinQuestionnaireAnswer(TimestampMixin, Base):
    __tablename__ = "skin_questionnaire_answers"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    assessment_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("skin_assessments.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    oiliness: Mapped[str] = mapped_column(String(30), nullable=False)
    dryness_tightness: Mapped[str] = mapped_column(String(30), nullable=False)
    reported_sensitivity: Mapped[str] = mapped_column(String(30), nullable=False)
    acne_history: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    irritation_history: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    concerns_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    reaction_history_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    selected_skin_type: Mapped[Optional[str]] = mapped_column(String(40), nullable=True)
    secondary_characteristics_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    goals_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    habits_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    sensitivities_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    raw_answers_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)


class SkinProfile(TimestampMixin, Base):
    __tablename__ = "skin_profiles"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    assessment_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("skin_assessments.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    primary_skin_type: Mapped[str] = mapped_column(String(40), nullable=False)
    secondary_characteristics_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    main_concerns_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    skincare_goals_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    skincare_priorities_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    recommended_focus_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    ingredient_cautions_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    profile_explanation_json: Mapped[List[Dict[str, Any]]] = mapped_column(JSONType, default=list, nullable=False)
    profile_generation_version: Mapped[str] = mapped_column(String(40), default="rule-engine-v1", nullable=False)
    generated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


# 6, 7, 8. Products, Barcodes, BPOM Registrations
class Product(TimestampMixin, Base):
    __tablename__ = "products"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    slug: Mapped[str] = mapped_column(String(120), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    brand: Mapped[str] = mapped_column(String(140), index=True, nullable=False)
    normalized_brand: Mapped[Optional[str]] = mapped_column(String(140), index=True, nullable=True)
    brand_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("brands.id", ondelete="SET NULL"), index=True, nullable=True
    )
    category: Mapped[str] = mapped_column(String(80), index=True, nullable=False)
    normalized_category: Mapped[Optional[str]] = mapped_column(String(80), index=True, nullable=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    record_status: Mapped[str] = mapped_column(
        String(30),
        CheckConstraint("record_status IN ('VERIFIED', 'UNVERIFIED', 'USER_SUBMITTED', 'DEMO')"),
        default="UNVERIFIED",
        nullable=False,
    )
    verification_state: Mapped[str] = mapped_column(
        String(40), default="IMPORTED", index=True, nullable=False
    )
    bpom_registration_number: Mapped[Optional[str]] = mapped_column(String(64), index=True, nullable=True)
    size_volume: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    price_amount: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    currency: Mapped[Optional[str]] = mapped_column(String(10), nullable=True)
    price_range_idr: Mapped[Optional[str]] = mapped_column(String(80), nullable=True)
    estimated_ph_window: Mapped[Optional[str]] = mapped_column(String(40), nullable=True)
    image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    source_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    official_brand_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    country_or_market: Mapped[Optional[str]] = mapped_column(String(80), nullable=True)
    suitable_skin_types_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    target_concerns_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    data_source: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    data_source_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("data_sources.id", ondelete="SET NULL"), index=True, nullable=True
    )
    collected_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    completeness_score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    is_public: Mapped[bool] = mapped_column(Boolean, default=True, index=True, nullable=False)
    raw_inci_text: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_by_user_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )

    barcodes: Mapped[List["ProductBarcode"]] = relationship(
        back_populates="product", cascade="all, delete-orphan"
    )
    registrations: Mapped[List["ProductRegistration"]] = relationship(
        back_populates="product", cascade="all, delete-orphan"
    )
    ingredients: Mapped[List["ProductIngredient"]] = relationship(
        back_populates="product", cascade="all, delete-orphan"
    )


class ProductBarcode(TimestampMixin, Base):
    __tablename__ = "product_barcodes"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    product_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("products.id", ondelete="CASCADE"), index=True, nullable=False
    )
    barcode_value: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    barcode_type: Mapped[str] = mapped_column(String(24), default="EAN-13", nullable=False)

    product: Mapped["Product"] = relationship(back_populates="barcodes")


class ProductRegistration(TimestampMixin, Base):
    __tablename__ = "product_registrations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    product_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("products.id", ondelete="CASCADE"), index=True, nullable=False
    )
    authority: Mapped[str] = mapped_column(String(30), default="BPOM", nullable=False)
    registration_number: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    registered_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    registered_brand: Mapped[Optional[str]] = mapped_column(String(140), nullable=True)
    verification_status: Mapped[str] = mapped_column(
        String(30),
        CheckConstraint("verification_status IN ('verified', 'not_found', 'mismatch', 'unavailable', 'pending', 'demo')"),
        default="pending",
        nullable=False,
    )
    source_name: Mapped[str] = mapped_column(String(120), default="Pending Official Lookup", nullable=False)
    verified_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    product: Mapped["Product"] = relationship(back_populates="registrations")


# 9, 10, 11, 12. Ingredients, Product Ingredients, Interactions & Evidence
class Ingredient(TimestampMixin, Base):
    __tablename__ = "ingredients"

    ingredient_id: Mapped[str] = mapped_column(String(100), primary_key=True)
    inci_name: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    common_name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    ingredient_category: Mapped[str] = mapped_column(String(120), index=True, nullable=False)
    cosmetic_function: Mapped[str] = mapped_column(Text, nullable=False)
    benefits: Mapped[Text] = mapped_column(Text, nullable=False)
    mechanism_of_action: Mapped[str] = mapped_column(Text, nullable=False)
    potential_concerns: Mapped[str] = mapped_column(Text, nullable=False)
    concentration_information: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    ph_information: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    solubility_information: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    evidence_level: Mapped[str] = mapped_column(String(120), nullable=False)
    data_source: Mapped[str] = mapped_column(String(255), nullable=False)
    data_source_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("data_sources.id", ondelete="SET NULL"), index=True, nullable=True
    )
    last_verified_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)

    synonyms: Mapped[List["IngredientSynonym"]] = relationship(
        back_populates="ingredient", cascade="all, delete-orphan"
    )
    identifiers: Mapped[List["IngredientIdentifier"]] = relationship(
        back_populates="ingredient", cascade="all, delete-orphan"
    )


class ProductIngredient(TimestampMixin, Base):
    __tablename__ = "product_ingredients"
    __table_args__ = (
        UniqueConstraint("product_id", "ingredient_order", name="uq_product_ingredient_order"),
        Index("idx_prod_ing_lookup", "product_id", "ingredient_order"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    product_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("products.id", ondelete="CASCADE"), nullable=False
    )
    ingredient_id: Mapped[Optional[str]] = mapped_column(
        String(100), ForeignKey("ingredients.ingredient_id", ondelete="SET NULL"), nullable=True
    )
    ingredient_order: Mapped[int] = mapped_column(Integer, nullable=False)
    raw_ocr_text: Mapped[str] = mapped_column(String(255), nullable=False)
    normalized_inci_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    ocr_confidence: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    matching_confidence: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    verification_status: Mapped[str] = mapped_column(String(40), default="Verified", nullable=False)

    product: Mapped["Product"] = relationship(back_populates="ingredients")


class IngredientInteraction(TimestampMixin, Base):
    __tablename__ = "ingredient_interactions"
    __table_args__ = (
        UniqueConstraint("ingredient_a_id", "ingredient_b_id", name="uq_ingredient_pair"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    ingredient_a_id: Mapped[str] = mapped_column(
        String(100), ForeignKey("ingredients.ingredient_id", ondelete="CASCADE"), nullable=False
    )
    ingredient_b_id: Mapped[str] = mapped_column(
        String(100), ForeignKey("ingredients.ingredient_id", ondelete="CASCADE"), nullable=False
    )
    interaction_class: Mapped[str] = mapped_column(
        String(40),
        CheckConstraint(
            "interaction_class IN ('established_incompatibility','context_dependent','combined_irritation_risk','supported_synergy','insufficient_evidence')"
        ),
        nullable=False,
    )
    mechanism: Mapped[str] = mapped_column(Text, nullable=False)
    recommendation: Mapped[str] = mapped_column(Text, nullable=False)


class EvidenceReference(TimestampMixin, Base):
    __tablename__ = "evidence_references"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    ingredient_id: Mapped[Optional[str]] = mapped_column(
        String(100), ForeignKey("ingredients.ingredient_id", ondelete="SET NULL"), index=True, nullable=True
    )
    source_title: Mapped[str] = mapped_column(String(300), nullable=False)
    author_or_institution: Mapped[str] = mapped_column(String(200), nullable=False)
    publication_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    doi: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    source_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    evidence_category: Mapped[str] = mapped_column(String(80), nullable=False)
    last_reviewed_at: Mapped[date] = mapped_column(Date, nullable=False)


# 13, 14. Product Scans, Multi-Angle Scan Images & OCR Extractions
class ProductScan(TimestampMixin, Base):
    __tablename__ = "product_scans"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    input_method: Mapped[str] = mapped_column(String(30), nullable=False)
    image_storage_key: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    detected_barcode: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    product_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("products.id", ondelete="SET NULL"), nullable=True
    )
    status: Mapped[str] = mapped_column(String(30), default="pending_ocr", nullable=False)
    product_state: Mapped[str] = mapped_column(
        String(40), default="AWAITING_CONFIRMATION", nullable=False
    )
    error_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)


class ProductScanImage(TimestampMixin, Base):
    __tablename__ = "product_scan_images"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    scan_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("product_scans.id", ondelete="CASCADE"), index=True, nullable=False
    )
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    capture_category: Mapped[str] = mapped_column(
        String(30),
        CheckConstraint(
            "capture_category IN ('front', 'back', 'ingredient_label', 'side', 'barcode', 'additional')"
        ),
        default="ingredient_label",
        nullable=False,
    )
    image_order: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    private_storage_key: Mapped[str] = mapped_column(String(255), nullable=False)
    mime_type: Mapped[str] = mapped_column(String(64), nullable=False)
    file_size_bytes: Mapped[int] = mapped_column(Integer, nullable=False)
    width: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    height: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    quality_report_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    is_deleted: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)


class OcrExtraction(TimestampMixin, Base):
    __tablename__ = "ocr_extractions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    scan_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("product_scans.id", ondelete="CASCADE"), index=True, nullable=False
    )
    engine_name: Mapped[str] = mapped_column(String(60), nullable=False)
    raw_text: Mapped[str] = mapped_column(Text, default="", nullable=False)
    detected_heading: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    overall_confidence: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    tokens_json: Mapped[List[Dict[str, Any]]] = mapped_column(JSONType, default=list, nullable=False)
    disputed_tokens_json: Mapped[List[Dict[str, Any]]] = mapped_column(JSONType, default=list, nullable=False)
    user_confirmed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    confirmed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)


# 15. Recommendation Results
class RecommendationResult(TimestampMixin, Base):
    __tablename__ = "recommendation_results"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    product_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("products.id", ondelete="CASCADE"), nullable=False
    )
    compatibility_score: Mapped[float] = mapped_column(Float, nullable=False)
    weights_json: Mapped[Dict[str, float]] = mapped_column(JSONType, default=dict, nullable=False)
    reasons_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    concerns_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    data_completeness: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)


# 16, 17, 18, 19. Routines, Routine Items, Collections, Progress Records
class SkincareRoutine(TimestampMixin, Base):
    __tablename__ = "skincare_routines"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    skin_profile_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("skin_profiles.id", ondelete="SET NULL"), nullable=True
    )
    name: Mapped[str] = mapped_column(String(140), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    time_of_day: Mapped[str] = mapped_column(
        String(10), CheckConstraint("time_of_day IN ('AM', 'PM')"), nullable=False
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    routine_status: Mapped[str] = mapped_column(String(30), default="active", nullable=False)
    routine_version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    source_type: Mapped[str] = mapped_column(String(30), default="manual", nullable=False)
    explanation_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    activated_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    items: Mapped[List["RoutineItem"]] = relationship(
        back_populates="routine", cascade="all, delete-orphan"
    )
    schedules: Mapped[List["RoutineSchedule"]] = relationship(
        back_populates="routine", cascade="all, delete-orphan"
    )
    safety_findings: Mapped[List["RoutineSafetyFinding"]] = relationship(
        back_populates="routine", cascade="all, delete-orphan"
    )


class RoutineItem(TimestampMixin, Base):
    __tablename__ = "routine_items"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    routine_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("skincare_routines.id", ondelete="CASCADE"), index=True, nullable=False
    )
    product_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("products.id", ondelete="CASCADE"), nullable=False
    )
    routine_period: Mapped[str] = mapped_column(String(10), default="AM", nullable=False)
    step_order: Mapped[int] = mapped_column(Integer, nullable=False)
    category: Mapped[str] = mapped_column(String(60), nullable=False)
    frequency: Mapped[str] = mapped_column(String(40), default="Daily", nullable=False)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    custom_schedule_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    selection_reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    layering_reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    routine: Mapped["SkincareRoutine"] = relationship(back_populates="items")


class UserCollection(TimestampMixin, Base):
    __tablename__ = "user_collections"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    product_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("products.id", ondelete="SET NULL"), nullable=True
    )
    custom_name: Mapped[str] = mapped_column(String(255), nullable=False)
    custom_brand: Mapped[Optional[str]] = mapped_column(String(140), nullable=True)
    category: Mapped[str] = mapped_column(String(80), default="Serum", nullable=False)
    custom_inci_text: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    purchase_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    expiry_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    pao_months: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    opened_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    is_archived: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)


class SkinProgressRecord(TimestampMixin, Base):
    __tablename__ = "skin_progress_records"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    assessment_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("skin_assessments.id", ondelete="SET NULL"), nullable=True
    )
    recorded_date: Mapped[date] = mapped_column(Date, default=lambda: utcnow().date(), nullable=False)
    private_image_key: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    self_reported_changes: Mapped[str] = mapped_column(Text, nullable=False)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)


# 20-23. Phase 4: BPOM Verification Records, Snapshots, Sync Jobs & Audit Trail
class BpomSourceSnapshot(TimestampMixin, Base):
    __tablename__ = "bpom_source_snapshots"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    registration_number: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    category_code: Mapped[str] = mapped_column(String(10), index=True, nullable=False)
    product_name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    brand: Mapped[Optional[str]] = mapped_column(String(140), index=True, nullable=True)
    registration_status: Mapped[str] = mapped_column(String(60), nullable=False)
    issued_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    expiration_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    applicant_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    manufacturer_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    dosage_form: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    packaging_info: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    composition_text: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    official_source: Mapped[str] = mapped_column(String(160), nullable=False)
    source_record_id: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    dataset_version: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    source_updated_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    retrieved_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    raw_payload_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)


class BpomSyncJob(TimestampMixin, Base):
    __tablename__ = "bpom_sync_jobs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    triggered_by_user_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    provider_name: Mapped[str] = mapped_column(String(80), nullable=False)
    sync_mode: Mapped[str] = mapped_column(String(24), default="incremental", nullable=False)
    dataset_version: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    status: Mapped[str] = mapped_column(String(30), default="running", nullable=False)
    records_processed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    records_inserted: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    records_updated: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    error_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)


class BpomVerificationRecord(TimestampMixin, Base):
    __tablename__ = "bpom_verification_records"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    scan_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("product_scans.id", ondelete="SET NULL"), index=True, nullable=True
    )
    product_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("products.id", ondelete="SET NULL"), index=True, nullable=True
    )
    provider_name: Mapped[str] = mapped_column(String(80), nullable=False)
    source_record_id: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    registration_number: Mapped[Optional[str]] = mapped_column(String(64), index=True, nullable=True)
    category_code: Mapped[str] = mapped_column(String(10), default="KO", nullable=False)
    verification_status: Mapped[str] = mapped_column(String(40), index=True, nullable=False)
    matching_method: Mapped[str] = mapped_column(String(60), nullable=False)
    identity_match_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    nie_match_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    ocr_confidence: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    source_timestamp: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    retrieved_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    normalized_result_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    candidates_json: Mapped[List[Dict[str, Any]]] = mapped_column(JSONType, default=list, nullable=False)
    original_payload_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)


class BpomVerificationAudit(TimestampMixin, Base):
    __tablename__ = "bpom_verification_audits"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    verification_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("bpom_verification_records.id", ondelete="CASCADE"), index=True, nullable=False
    )
    actor_user_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    event_type: Mapped[str] = mapped_column(String(50), nullable=False)
    previous_status: Mapped[Optional[str]] = mapped_column(String(40), nullable=True)
    new_status: Mapped[str] = mapped_column(String(40), nullable=False)
    details_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)


# 24-25. Phase 6: Persisted Formula Analyses & Recommendation Runs
class FormulaAnalysis(TimestampMixin, Base):
    __tablename__ = "formula_analyses"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    product_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("products.id", ondelete="SET NULL"), nullable=True
    )
    scan_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("product_scans.id", ondelete="SET NULL"), nullable=True
    )
    skin_profile_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("skin_profiles.id", ondelete="SET NULL"), nullable=True
    )
    source_type: Mapped[str] = mapped_column(String(30), default="manual", nullable=False)
    product_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    original_input_text: Mapped[str] = mapped_column(Text, nullable=False)
    normalized_inci_list_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    analysis_result_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    analysis_version: Mapped[str] = mapped_column(String(40), default="formula-engine-v1", nullable=False)


class ProductRecommendationRun(TimestampMixin, Base):
    __tablename__ = "product_recommendation_runs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    skin_profile_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("skin_profiles.id", ondelete="SET NULL"), nullable=True
    )
    algorithm_version: Mapped[str] = mapped_column(String(40), default="rec-engine-v1", nullable=False)
    status: Mapped[str] = mapped_column(String(40), default="completed", nullable=False)
    filters_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    results_json: Mapped[List[Dict[str, Any]]] = mapped_column(JSONType, default=list, nullable=False)
    missing_profile_or_data_note: Mapped[Optional[str]] = mapped_column(Text, nullable=True)


# 26-29. Phase 7: Routine Scheduling, Safety Findings & Daily Tracking Logs
class RoutineSchedule(TimestampMixin, Base):
    __tablename__ = "routine_schedules"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    routine_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("skincare_routines.id", ondelete="CASCADE"), index=True, nullable=False
    )
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    period: Mapped[str] = mapped_column(String(10), default="AM", nullable=False)
    days_of_week_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    rest_days_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    custom_rules_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    timezone_name: Mapped[str] = mapped_column(String(64), default="Asia/Jakarta", nullable=False)

    routine: Mapped["SkincareRoutine"] = relationship(back_populates="schedules")


class RoutineSafetyFinding(TimestampMixin, Base):
    __tablename__ = "routine_safety_findings"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    routine_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("skincare_routines.id", ondelete="CASCADE"), index=True, nullable=False
    )
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    rule_id: Mapped[str] = mapped_column(String(80), nullable=False)
    severity: Mapped[str] = mapped_column(String(24), nullable=False)
    affected_products_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    affected_ingredients_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    explanation: Mapped[str] = mapped_column(Text, nullable=False)
    evidence_status: Mapped[str] = mapped_column(String(120), nullable=False)
    recommended_action: Mapped[str] = mapped_column(Text, nullable=False)
    is_resolved: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    routine: Mapped["SkincareRoutine"] = relationship(back_populates="safety_findings")


class RoutineDailyLog(TimestampMixin, Base):
    __tablename__ = "routine_daily_logs"
    __table_args__ = (
        UniqueConstraint("user_id", "routine_id", "scheduled_date", name="uq_routine_daily_log"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    routine_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("skincare_routines.id", ondelete="SET NULL"), index=True, nullable=True
    )
    routine_name_snapshot: Mapped[str] = mapped_column(String(140), nullable=False)
    scheduled_date: Mapped[date] = mapped_column(Date, index=True, nullable=False)
    timezone_name: Mapped[str] = mapped_column(String(64), default="UTC", nullable=False)
    total_steps: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    completed_steps: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    skipped_steps: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    completion_percentage: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    step_logs: Mapped[List["RoutineStepLog"]] = relationship(
        back_populates="daily_log", cascade="all, delete-orphan"
    )


class RoutineStepLog(TimestampMixin, Base):
    __tablename__ = "routine_step_logs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    daily_log_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("routine_daily_logs.id", ondelete="CASCADE"), index=True, nullable=False
    )
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    routine_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("skincare_routines.id", ondelete="SET NULL"), index=True, nullable=True
    )
    routine_step_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("routine_items.id", ondelete="SET NULL"), index=True, nullable=True
    )
    product_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("products.id", ondelete="SET NULL"), nullable=True
    )
    product_name_snapshot: Mapped[str] = mapped_column(String(255), nullable=False)
    category_snapshot: Mapped[str] = mapped_column(String(60), nullable=False)
    routine_period: Mapped[str] = mapped_column(String(10), default="AM", nullable=False)
    scheduled_date: Mapped[date] = mapped_column(Date, index=True, nullable=False)
    completion_status: Mapped[str] = mapped_column(String(20), default="pending", nullable=False)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    user_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    daily_log: Mapped["RoutineDailyLog"] = relationship(back_populates="step_logs")


# 30-31. Phase 8: Catalog Ingestion Jobs & Product Verification Audit
class CatalogIngestionJob(TimestampMixin, Base):
    __tablename__ = "catalog_ingestion_jobs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    triggered_by_user_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    source_name: Mapped[str] = mapped_column(String(160), nullable=False)
    source_type: Mapped[str] = mapped_column(String(40), default="json", nullable=False)
    status: Mapped[str] = mapped_column(String(30), default="completed", nullable=False)
    total_submitted: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    inserted_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    updated_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    duplicate_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    review_required_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    error_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    errors_json: Mapped[List[Dict[str, Any]]] = mapped_column(JSONType, default=list, nullable=False)
    summary_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)


class ProductVerificationAudit(TimestampMixin, Base):
    __tablename__ = "product_verification_audits"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    product_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("products.id", ondelete="CASCADE"), index=True, nullable=False
    )
    actor_user_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    previous_state: Mapped[Optional[str]] = mapped_column(String(40), nullable=True)
    new_state: Mapped[str] = mapped_column(String(40), nullable=False)
    registration_number: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    verification_source: Mapped[str] = mapped_column(String(160), nullable=False)
    evidence_note: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    verified_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


# 32-33. Phase 9: AI Facial Skin Analysis & Findings
class SkinAnalysis(TimestampMixin, Base):
    __tablename__ = "skin_analyses"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    skin_profile_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("skin_profiles.id", ondelete="SET NULL"), nullable=True
    )
    status: Mapped[str] = mapped_column(String(40), default="pending_image", index=True, nullable=False)
    provider_name: Mapped[str] = mapped_column(String(80), default="opencv_quality_only", nullable=False)
    model_version: Mapped[Optional[str]] = mapped_column(String(80), nullable=True)
    consent_given: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    private_storage_key: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    mime_type: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    file_size_bytes: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    quality_metrics_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    face_bbox_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    limitations_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    insights_json: Mapped[List[Dict[str, Any]]] = mapped_column(JSONType, default=list, nullable=False)
    deleted_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    findings: Mapped[List["SkinAnalysisFinding"]] = relationship(
        back_populates="analysis", cascade="all, delete-orphan"
    )


class SkinAnalysisFinding(TimestampMixin, Base):
    __tablename__ = "skin_analysis_findings"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    analysis_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("skin_analyses.id", ondelete="CASCADE"), index=True, nullable=False
    )
    concern_key: Mapped[str] = mapped_column(String(80), nullable=False)
    observation_source: Mapped[str] = mapped_column(String(40), default="image_model", nullable=False)
    confidence_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    severity_label: Mapped[Optional[str]] = mapped_column(String(40), nullable=True)
    explanation: Mapped[str] = mapped_column(Text, nullable=False)
    suggested_approach: Mapped[str] = mapped_column(Text, nullable=False)
    limitations: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    analysis: Mapped["SkinAnalysis"] = relationship(back_populates="findings")


# 34-39. My Beauty World (Stage 1): Avatar, Beauty Room, XP/Rewards, Achievements & Collection
class UserAvatar(TimestampMixin, Base):
    __tablename__ = "user_avatars"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, index=True, nullable=False
    )
    appearance_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    fashion_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    expression: Mapped[str] = mapped_column(String(40), default="happy", nullable=False)
    pose: Mapped[str] = mapped_column(String(40), default="standing", nullable=False)


class BeautyRoom(TimestampMixin, Base):
    __tablename__ = "beauty_rooms"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, index=True, nullable=False
    )
    theme_id: Mapped[str] = mapped_column(String(60), default="dark_cherry_boudoir", nullable=False)
    color_variant: Mapped[str] = mapped_column(String(40), default="rose_velvet", nullable=False)
    layout_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)


class UserExperience(TimestampMixin, Base):
    __tablename__ = "user_experiences"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, index=True, nullable=False
    )
    total_xp: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    level: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    title: Mapped[str] = mapped_column(String(80), default="Beauty Beginner", nullable=False)


class RewardTransaction(Base):
    __tablename__ = "reward_transactions"
    __table_args__ = (
        UniqueConstraint("user_id", "idempotency_key", name="uq_reward_tx_user_idempotency"),
        Index("ix_reward_tx_user_action_created", "user_id", "action_type", "created_at"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    action_type: Mapped[str] = mapped_column(String(60), index=True, nullable=False)
    idempotency_key: Mapped[str] = mapped_column(String(128), nullable=False)
    xp_awarded: Mapped[int] = mapped_column(Integer, nullable=False)
    metadata_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class UserAchievement(Base):
    __tablename__ = "user_achievements"
    __table_args__ = (
        UniqueConstraint("user_id", "achievement_key", name="uq_user_achievement_key"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    achievement_key: Mapped[str] = mapped_column(String(80), nullable=False)
    unlocked_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class UserCollectionItem(Base):
    __tablename__ = "user_collection_items"
    __table_args__ = (
        UniqueConstraint("user_id", "item_key", name="uq_user_collection_item_key"),
        Index("ix_user_collection_user_cat", "user_id", "category"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    item_key: Mapped[str] = mapped_column(String(80), nullable=False)
    category: Mapped[str] = mapped_column(String(40), nullable=False)
    equipped: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    unlocked_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


# Phase 1: Global Skincare Ecosystem Foundation
class DataSource(TimestampMixin, Base):
    __tablename__ = "data_sources"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    code: Mapped[str] = mapped_column(String(80), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(180), nullable=False)
    authority_or_org: Mapped[str] = mapped_column(String(180), nullable=False)
    license_type: Mapped[str] = mapped_column(String(120), nullable=False)
    attribution_text: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    attribution_required: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    base_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    dataset_version: Mapped[Optional[str]] = mapped_column(String(80), nullable=True)
    sync_cadence: Mapped[str] = mapped_column(String(40), default="manual", nullable=False)
    last_synced_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    metadata_json: Mapped[Dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)


class Brand(TimestampMixin, Base):
    __tablename__ = "brands"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    slug: Mapped[str] = mapped_column(String(140), unique=True, index=True, nullable=False)
    canonical_name: Mapped[str] = mapped_column(String(140), index=True, nullable=False)
    normalized_name: Mapped[str] = mapped_column(String(140), unique=True, index=True, nullable=False)
    country_code: Mapped[Optional[str]] = mapped_column(String(10), nullable=True)
    official_website: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    aliases_json: Mapped[List[str]] = mapped_column(JSONType, default=list, nullable=False)
    data_source_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("data_sources.id", ondelete="SET NULL"), index=True, nullable=True
    )
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)


class IngredientSynonym(TimestampMixin, Base):
    __tablename__ = "ingredient_synonyms"
    __table_args__ = (
        UniqueConstraint("ingredient_id", "normalized_text", "language_code", name="uq_ing_synonym_norm_lang"),
        Index("ix_ing_synonym_norm_lookup", "normalized_text", "language_code"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    ingredient_id: Mapped[str] = mapped_column(
        String(100), ForeignKey("ingredients.ingredient_id", ondelete="CASCADE"), index=True, nullable=False
    )
    synonym_text: Mapped[str] = mapped_column(String(255), nullable=False)
    normalized_text: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    synonym_type: Mapped[str] = mapped_column(
        String(40),
        CheckConstraint("synonym_type IN ('inci', 'common', 'botanical', 'trade_name', 'ocr_variant', 'chemical')"),
        default="common",
        nullable=False,
    )
    language_code: Mapped[str] = mapped_column(String(16), default="en", nullable=False)
    data_source_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("data_sources.id", ondelete="SET NULL"), nullable=True
    )

    ingredient: Mapped["Ingredient"] = relationship(back_populates="synonyms")


class IngredientIdentifier(TimestampMixin, Base):
    __tablename__ = "ingredient_identifiers"
    __table_args__ = (
        UniqueConstraint("identifier_type", "normalized_value", name="uq_ing_identifier_type_val"),
        Index("ix_ing_identifier_lookup", "identifier_type", "normalized_value"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    ingredient_id: Mapped[str] = mapped_column(
        String(100), ForeignKey("ingredients.ingredient_id", ondelete="CASCADE"), index=True, nullable=False
    )
    identifier_type: Mapped[str] = mapped_column(
        String(32),
        CheckConstraint("identifier_type IN ('CAS', 'EC', 'COSING_REF', 'PUBCHEM_CID', 'UNII', 'INCHI_KEY')"),
        index=True,
        nullable=False,
    )
    identifier_value: Mapped[str] = mapped_column(String(120), index=True, nullable=False)
    normalized_value: Mapped[str] = mapped_column(String(120), index=True, nullable=False)
    data_source_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("data_sources.id", ondelete="SET NULL"), nullable=True
    )

    ingredient: Mapped["Ingredient"] = relationship(back_populates="identifiers")
