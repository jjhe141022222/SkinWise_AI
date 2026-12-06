from datetime import date
from typing import Optional

from app.services.bpom.base import BpomProviderResponse
from app.services.bpom.schemas import (
    BpomVerificationStatus,
    NormalizedBpomRecord,
    STATUS_LABELS_ID,
)


class BpomStatusService:
    """Determines explicit regulatory verification state without ever inflating uncertain matches."""

    @staticmethod
    def determine_status(
        provider_resp: BpomProviderResponse,
        matching_method: str,
        top_record: Optional[NormalizedBpomRecord],
        candidate_count: int,
        nie_score: float,
        identity_score: float,
    ) -> BpomVerificationStatus:
        if not provider_resp.available:
            return BpomVerificationStatus.SOURCE_UNAVAILABLE

        if provider_resp.is_stale and top_record is not None:
            return BpomVerificationStatus.SOURCE_DATA_STALE

        if top_record is None or candidate_count == 0:
            return BpomVerificationStatus.NOT_FOUND

        reg_status_low = (top_record.registration_status or "").strip().lower()
        is_explicit_inactive_or_revoked = (
            "tidak berlaku" in reg_status_low
            or "kedaluwarsa" in reg_status_low
            or "expired" in reg_status_low
            or "cabut" in reg_status_low
            or "batal" in reg_status_low
            or "beku" in reg_status_low
        )
        is_explicit_active = (
            not is_explicit_inactive_or_revoked
            and reg_status_low in {"berlaku", "terbit", "aktif", "active"}
        )
        is_expired = (
            is_explicit_inactive_or_revoked
            or (top_record.expiration_date is not None and top_record.expiration_date < date.today())
        )

        if matching_method == "exact_nie_name_mismatch":
            return BpomVerificationStatus.MANUAL_REVIEW_REQUIRED

        if matching_method == "exact_registration_number" and nie_score == 1.0:
            if is_expired:
                return BpomVerificationStatus.VERIFIED_BUT_EXPIRED
            if is_explicit_active:
                return BpomVerificationStatus.VERIFIED
            return BpomVerificationStatus.MANUAL_REVIEW_REQUIRED

        if matching_method == "exact_normalized_name_and_brand" and identity_score >= 0.94 and candidate_count == 1:
            if is_expired:
                return BpomVerificationStatus.VERIFIED_BUT_EXPIRED
            if is_explicit_active:
                return BpomVerificationStatus.VERIFIED
            return BpomVerificationStatus.MANUAL_REVIEW_REQUIRED

        if candidate_count >= 1 and identity_score >= 0.45:
            return BpomVerificationStatus.POSSIBLE_MATCH

        return BpomVerificationStatus.NOT_FOUND

    @staticmethod
    def label_id(status: BpomVerificationStatus) -> str:
        return STATUS_LABELS_ID.get(status, "Belum terverifikasi")
