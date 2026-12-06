from datetime import date, datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


def _validate_password_strength(value: str) -> str:
    if not value or not value.strip():
        raise ValueError("Password cannot be blank.")
    has_letter = any(ch.isalpha() for ch in value)
    has_digit = any(ch.isdigit() for ch in value)
    if not (has_letter and has_digit):
        raise ValueError("Password must contain at least one letter and one digit.")
    return value


class UserRegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=2, max_length=120)

    @field_validator("password")
    @classmethod
    def check_password_strength(cls, v: str) -> str:
        return _validate_password_strength(v)


class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class RefreshTokenRequest(BaseModel):
    refresh_token: Optional[str] = Field(default=None, min_length=10)


class PasswordResetRequest(BaseModel):
    email: EmailStr


class PasswordResetConfirmRequest(BaseModel):
    reset_token: str = Field(min_length=10)
    new_password: str = Field(min_length=8, max_length=128)

    @field_validator("new_password")
    @classmethod
    def check_new_password_strength(cls, v: str) -> str:
        return _validate_password_strength(v)


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in_seconds: int


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    email: EmailStr
    full_name: str
    role: str
    is_active: bool


class UserUpdateRequest(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=120)


class ProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    user_id: str
    skin_type: str
    concerns_json: List[str]
    sensitivities_json: List[str]
    avoided_ingredients_json: List[str]
    product_preferences_json: Dict[str, Any]
    price_preference: Optional[str]
    camera_consent_given: bool
    image_storage_consent: bool


class ProfileUpdateRequest(BaseModel):
    skin_type: Optional[str] = Field(default=None, max_length=40)
    concerns_json: Optional[List[str]] = None
    sensitivities_json: Optional[List[str]] = None
    avoided_ingredients_json: Optional[List[str]] = None
    product_preferences_json: Optional[Dict[str, Any]] = None
    price_preference: Optional[str] = Field(default=None, max_length=40)
    camera_consent_given: Optional[bool] = None
    image_storage_consent: Optional[bool] = None


class ProductIngredientOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    ingredient_order: int
    raw_ocr_text: str
    normalized_inci_name: Optional[str]
    ocr_confidence: Optional[float]
    matching_confidence: Optional[float]
    verification_status: str


class ProductCreateRequest(BaseModel):
    slug: str = Field(min_length=2, max_length=120)
    name: str = Field(min_length=2, max_length=255)
    brand: str = Field(min_length=1, max_length=140)
    category: str = Field(min_length=2, max_length=80)
    record_status: str = Field(default="USER_SUBMITTED", pattern="^(VERIFIED|UNVERIFIED|USER_SUBMITTED|DEMO)$")
    price_range_idr: Optional[str] = None
    estimated_ph_window: Optional[str] = None
    barcode_value: Optional[str] = None
    ingredients: List[str] = Field(default_factory=list)


class ProductResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    slug: str
    name: str
    brand: str
    normalized_brand: Optional[str] = None
    category: str
    normalized_category: Optional[str] = None
    description: Optional[str] = None
    record_status: str
    verification_state: str = "IMPORTED"
    bpom_registration_number: Optional[str] = None
    size_volume: Optional[str] = None
    price_amount: Optional[float] = None
    currency: Optional[str] = None
    price_range_idr: Optional[str] = None
    estimated_ph_window: Optional[str] = None
    image_url: Optional[str] = None
    source_url: Optional[str] = None
    official_brand_url: Optional[str] = None
    country_or_market: Optional[str] = None
    suitable_skin_types_json: List[str] = []
    target_concerns_json: List[str] = []
    data_source: Optional[str] = None
    completeness_score: float = 0.0
    is_public: bool = True
    raw_inci_text: Optional[str] = None
    ingredients: List[ProductIngredientOut] = []


class IngredientResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    ingredient_id: str
    inci_name: str
    common_name: str
    ingredient_category: str
    cosmetic_function: str
    benefits: str
    mechanism_of_action: str
    potential_concerns: str
    concentration_information: Optional[str]
    ph_information: Optional[str]
    solubility_information: Optional[str]
    evidence_level: str
    data_source: str
    last_verified_at: datetime


class AssessmentCreateRequest(BaseModel):
    consent_given: bool
    oiliness: str = "Balanced"
    dryness_tightness: str = "None"
    reported_sensitivity: str = "Low"
    acne_history: Optional[str] = None
    irritation_history: Optional[str] = None
    concerns_json: List[str] = Field(default_factory=list)
    reaction_history_json: List[str] = Field(default_factory=list)


class AssessmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    user_id: str
    consent_given: bool
    status: str
    visual_observations_json: Dict[str, Any]
    limitations_json: List[str]
    created_at: datetime


class ScanCreateRequest(BaseModel):
    input_method: str = Field(pattern="^(camera|upload|barcode|qr|manual)$")
    detected_barcode: Optional[str] = None
    raw_text: Optional[str] = None


class ScanResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    user_id: str
    input_method: str
    detected_barcode: Optional[str]
    status: str
    created_at: datetime


class CollectionCreateRequest(BaseModel):
    product_id: Optional[str] = None
    custom_name: str = Field(min_length=1, max_length=255)
    custom_brand: Optional[str] = None
    category: str = "Serum"
    custom_inci_text: Optional[str] = None
    purchase_date: Optional[date] = None
    expiry_date: Optional[date] = None
    pao_months: Optional[int] = Field(default=None, ge=1, le=60)


class CollectionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    user_id: str
    product_id: Optional[str]
    custom_name: str
    custom_brand: Optional[str]
    category: str
    purchase_date: Optional[date]
    expiry_date: Optional[date]
    pao_months: Optional[int]
    is_archived: bool


class RoutineCreateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=140)
    time_of_day: str = Field(pattern="^(AM|PM)$")


class RoutineResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    user_id: str
    name: str
    time_of_day: str
    is_active: bool


class EvidenceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    ingredient_id: Optional[str]
    source_title: str
    author_or_institution: str
    publication_date: Optional[date]
    doi: Optional[str]
    source_url: Optional[str]
    evidence_category: str
    last_reviewed_at: date
