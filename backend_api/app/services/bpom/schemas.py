from datetime import date, datetime
from enum import Enum
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class BpomCategoryCode(str, Enum):
    KO = "KO"  # Kosmetika (Priority)
    OB = "OB"  # Obat
    OT = "OT"  # Obat Tradisional
    JA = "JA"  # Jamu
    HT = "HT"  # Obat Herbal Terstandar
    FF = "FF"  # Fitofarmaka
    SK = "SK"  # Suplemen Kesehatan
    PO = "PO"  # Pangan Olahan
    OK = "OK"  # Obat Kuasi


class BpomVerificationStatus(str, Enum):
    VERIFIED = "VERIFIED"
    VERIFIED_BUT_EXPIRED = "VERIFIED_BUT_EXPIRED"
    NOT_FOUND = "NOT_FOUND"
    POSSIBLE_MATCH = "POSSIBLE_MATCH"
    UNVERIFIED = "UNVERIFIED"
    SOURCE_UNAVAILABLE = "SOURCE_UNAVAILABLE"
    SOURCE_DATA_STALE = "SOURCE_DATA_STALE"
    MANUAL_REVIEW_REQUIRED = "MANUAL_REVIEW_REQUIRED"


STATUS_LABELS_ID: Dict[BpomVerificationStatus, str] = {
    BpomVerificationStatus.VERIFIED: "Terverifikasi",
    BpomVerificationStatus.VERIFIED_BUT_EXPIRED: "Terdaftar tetapi kedaluwarsa",
    BpomVerificationStatus.NOT_FOUND: "Tidak ditemukan pada sumber yang diperiksa",
    BpomVerificationStatus.POSSIBLE_MATCH: "Kemungkinan cocok — perlu konfirmasi",
    BpomVerificationStatus.UNVERIFIED: "Belum terverifikasi",
    BpomVerificationStatus.SOURCE_UNAVAILABLE: "Sumber BPOM tidak tersedia",
    BpomVerificationStatus.SOURCE_DATA_STALE: "Data sumber sudah lama",
    BpomVerificationStatus.MANUAL_REVIEW_REQUIRED: "Perlu pemeriksaan manual",
}


class NormalizedBpomRecord(BaseModel):
    registration_number: str
    product_name: str
    brand: Optional[str] = None
    category_code: BpomCategoryCode = BpomCategoryCode.KO
    registration_status: str
    issued_date: Optional[date] = None
    expiration_date: Optional[date] = None
    applicant_name: Optional[str] = None
    manufacturer_name: Optional[str] = None
    dosage_form: Optional[str] = None
    packaging_info: Optional[str] = None
    composition_text: Optional[str] = None
    official_source: str
    official_record_url: Optional[str] = None
    source_record_id: Optional[str] = None
    retrieved_at: datetime
    source_updated_at: Optional[datetime] = None
    raw_payload: Dict[str, Any] = Field(default_factory=dict)


class BpomVerifyRequest(BaseModel):
    registration_number: Optional[str] = Field(default=None, max_length=64)
    product_name: Optional[str] = Field(default=None, max_length=255)
    brand: Optional[str] = Field(default=None, max_length=140)
    manufacturer: Optional[str] = Field(default=None, max_length=255)
    barcode: Optional[str] = Field(default=None, max_length=64)
    category_code: BpomCategoryCode = BpomCategoryCode.KO
    scan_id: Optional[str] = None
    product_id: Optional[str] = None
    ocr_confidence: Optional[float] = Field(default=None, ge=0.0, le=1.0)


class BpomSyncRecordIn(BaseModel):
    registration_number: str
    product_name: str
    brand: Optional[str] = None
    category_code: BpomCategoryCode = BpomCategoryCode.KO
    registration_status: str = "Terbit"
    issued_date: Optional[date] = None
    expiration_date: Optional[date] = None
    applicant_name: Optional[str] = None
    manufacturer_name: Optional[str] = None
    dosage_form: Optional[str] = None
    packaging_info: Optional[str] = None
    composition_text: Optional[str] = None
    source_record_id: Optional[str] = None


class BpomSyncRequest(BaseModel):
    sync_mode: str = Field(default="incremental", pattern="^(incremental|full)$")
    dataset_version: str = Field(default="satudata-snapshot", max_length=64)
    official_source_url: Optional[str] = Field(default="https://satudata.pom.go.id/", max_length=255)
    source_updated_at: Optional[datetime] = None
    records: List[BpomSyncRecordIn] = Field(default_factory=list)
