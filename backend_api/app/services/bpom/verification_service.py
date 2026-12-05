from datetime import datetime, timezone
from typing import Any, Dict, Optional
from sqlalchemy.orm import Session

from app.models.tables import BpomVerificationRecord
from app.services.bpom.audit_service import BpomAuditService
from app.services.bpom.matching_service import BpomMatchingService, normalize_nie, validate_nie_for_category
from app.services.bpom.official_provider import OfficialSatuDataProvider
from app.services.bpom.search_service import BpomSearchService
from app.services.bpom.schemas import BpomVerificationStatus, BpomVerifyRequest
from app.services.bpom.status_service import BpomStatusService


class BpomVerificationService:
    """End-to-end BPOM verification orchestrator with immutable verification history."""

    def __init__(self, db: Session, official_provider: Optional[OfficialSatuDataProvider] = None):
        self.db = db
        self.search_svc = BpomSearchService(db, official_provider=official_provider)
        self.matcher = BpomMatchingService()
        self.status_svc = BpomStatusService()
        self.audit = BpomAuditService()

    def verify(self, req: BpomVerifyRequest, user_id: str) -> Dict[str, Any]:
        norm_nie = normalize_nie(req.registration_number)
        nie_format_valid = validate_nie_for_category(norm_nie, req.category_code) if norm_nie else None

        provider_resp = self.search_svc.lookup(
            registration_number=norm_nie or None,
            product_name=req.product_name,
            brand=req.brand,
            manufacturer=req.manufacturer,
            category=req.category_code,
        )

        method, top_rec, candidates, nie_score, id_score = self.matcher.evaluate_candidates(
            records=provider_resp.records,
            reg_no=norm_nie or None,
            product_name=req.product_name,
            brand=req.brand,
            manufacturer=req.manufacturer,
        )

        status_enum = self.status_svc.determine_status(
            provider_resp=provider_resp,
            matching_method=method,
            top_record=top_rec,
            candidate_count=len(candidates),
            nie_score=nie_score,
            identity_score=id_score,
        )

        now = datetime.now(timezone.utc)
        normalized_result: Dict[str, Any] = {
            "status": status_enum.value,
            "status_label_id": self.status_svc.label_id(status_enum),
            "nie_format_valid": nie_format_valid,
            "official_portal_url": provider_resp.official_portal_url,
            "source_is_stale": provider_resp.is_stale,
            "error_note": provider_resp.error,
            "matched_record": top_rec.model_dump(mode="json") if top_rec else None,
            "disclaimer": (
                "NOT_FOUND does not prove counterfeit; SOURCE_UNAVAILABLE does not imply unregistered."
            ),
        }

        rec = BpomVerificationRecord(
            user_id=user_id,
            scan_id=req.scan_id,
            product_id=req.product_id,
            provider_name=provider_resp.provider_name,
            source_record_id=top_rec.source_record_id if top_rec else None,
            registration_number=top_rec.registration_number if top_rec else (norm_nie or None),
            category_code=req.category_code.value,
            verification_status=status_enum.value,
            matching_method=method,
            identity_match_score=id_score,
            nie_match_score=nie_score,
            ocr_confidence=req.ocr_confidence,
            source_timestamp=provider_resp.source_updated_at,
            retrieved_at=now,
            normalized_result_json=normalized_result,
            candidates_json=candidates,
            original_payload_json=top_rec.raw_payload if top_rec else {},
        )
        self.db.add(rec)
        self.db.flush()

        self.audit.log_event(
            db=self.db,
            verification_id=rec.id,
            actor_user_id=user_id,
            event_type="VERIFICATION_ATTEMPT",
            new_status=status_enum.value,
            details={"provider": provider_resp.provider_name, "matching_method": method},
        )
        self.db.commit()
        self.db.refresh(rec)
        return self.serialize_record(rec)

    @staticmethod
    def serialize_record(rec: BpomVerificationRecord) -> Dict[str, Any]:
        return {
            "verification_id": rec.id,
            "user_id": rec.user_id,
            "scan_id": rec.scan_id,
            "product_id": rec.product_id,
            "provider_name": rec.provider_name,
            "registration_number": rec.registration_number,
            "category_code": rec.category_code,
            "verification_status": rec.verification_status,
            "status_label_id": rec.normalized_result_json.get("status_label_id"),
            "matching_method": rec.matching_method,
            "scores": {
                "ocr_confidence": rec.ocr_confidence,
                "identity_match_score": rec.identity_match_score,
                "nie_match_score": rec.nie_match_score,
            },
            "source_timestamp": rec.source_timestamp,
            "retrieved_at": rec.retrieved_at,
            "matched_record": rec.normalized_result_json.get("matched_record"),
            "candidates": rec.candidates_json,
            "official_portal_url": rec.normalized_result_json.get("official_portal_url", "https://cekbpom.pom.go.id/"),
            "error_note": rec.normalized_result_json.get("error_note"),
            "disclaimer": rec.normalized_result_json.get("disclaimer"),
        }
