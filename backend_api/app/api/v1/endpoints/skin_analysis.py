import os
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

import cv2
from fastapi import APIRouter, Depends, File, Query, UploadFile, status
from fastapi.responses import Response
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.dependencies import get_current_user
from app.core.exceptions import AppException, forbidden_error, not_found_error
from app.db.session import get_db
from app.models.tables import SkinAnalysis, SkinAnalysisFinding, SkinProfile, User
from app.services.ocr.preprocessing import resolve_private_storage_path, sanitize_filename
from app.services.recommendations.recommendation_service import RecommendationService
from app.services.skin_analysis import (
    assess_facial_image,
    generate_personalized_insights,
    get_skin_inference_provider,
)

router = APIRouter(prefix="/skin-analysis", tags=["skin-analysis"])


class CreateSkinAnalysisRequest(BaseModel):
    consent_given: bool = False


def _get_owned_analysis(analysis_id: str, current_user: User, db: Session) -> SkinAnalysis:
    rec = (
        db.query(SkinAnalysis)
        .filter(SkinAnalysis.id == analysis_id, SkinAnalysis.deleted_at.is_(None))
        .first()
    )
    if not rec:
        raise not_found_error("Skin analysis")
    if rec.user_id != current_user.id and current_user.role != "ADMIN":
        raise forbidden_error("Cannot access another user's skin analysis")
    return rec


def _serialize_analysis(rec: SkinAnalysis) -> Dict[str, Any]:
    return {
        "analysis_id": rec.id,
        "user_id": rec.user_id,
        "skin_profile_id": rec.skin_profile_id,
        "status": rec.status,
        "provider_name": rec.provider_name,
        "model_version": rec.model_version,
        "consent_given": rec.consent_given,
        "has_image": bool(rec.private_storage_key and os.path.exists(rec.private_storage_key)),
        "mime_type": rec.mime_type,
        "quality_metrics": rec.quality_metrics_json,
        "face_bbox": rec.face_bbox_json,
        "limitations": rec.limitations_json,
        "insights": rec.insights_json,
        "findings": [
            {
                "id": f.id,
                "concern_key": f.concern_key,
                "observation_source": f.observation_source,
                "confidence_score": f.confidence_score,
                "severity_label": f.severity_label,
                "explanation": f.explanation,
                "suggested_approach": f.suggested_approach,
                "limitations": f.limitations,
            }
            for f in rec.findings
        ],
        "created_at": rec.created_at.isoformat() if rec.created_at else None,
        "disclaimer": (
            "Hasil analisis kulit bersifat non-diagnostik dan bukan pengganti konsultasi dokter kulit."
        ),
    }


@router.post("", status_code=status.HTTP_201_CREATED)
def create_skin_analysis(
    payload: CreateSkinAnalysisRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = (
        db.query(SkinProfile)
        .filter(SkinProfile.user_id == current_user.id)
        .order_by(SkinProfile.generated_at.desc())
        .first()
    )
    rec = SkinAnalysis(
        user_id=current_user.id,
        skin_profile_id=profile.id if profile else None,
        status="pending_image",
        consent_given=payload.consent_given,
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)
    return _serialize_analysis(rec)


@router.get("")
def list_skin_analyses(
    limit: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(SkinAnalysis)
        .filter(SkinAnalysis.user_id == current_user.id, SkinAnalysis.deleted_at.is_(None))
        .order_by(SkinAnalysis.created_at.desc())
        .limit(limit)
        .all()
    )
    return {"items": [_serialize_analysis(r) for r in rows], "count": len(rows)}


@router.get("/compare")
def compare_skin_analyses(
    left_id: str = Query(..., min_length=1),
    right_id: str = Query(..., min_length=1),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    left = _get_owned_analysis(left_id, current_user, db)
    right = _get_owned_analysis(right_id, current_user, db)

    lq = left.quality_metrics_json or {}
    rq = right.quality_metrics_json or {}
    warnings: List[str] = []
    if lq.get("brightness") is not None and rq.get("brightness") is not None:
        if abs(float(lq["brightness"]) - float(rq["brightness"])) > 35:
            warnings.append(
                "Lighting conditions differ significantly between these two photos; visual differences should not be interpreted as clinical skin changes."
            )
    if lq.get("width") != rq.get("width") or lq.get("height") != rq.get("height"):
        warnings.append("Image resolutions differ between the two captures.")
    if not warnings:
        warnings.append(
            "2D visual comparisons are informational only and do not establish clinically confirmed improvement or deterioration."
        )

    return {
        "left": _serialize_analysis(left),
        "right": _serialize_analysis(right),
        "comparability_warnings": warnings,
    }


@router.post("/{analysis_id}/image")
async def upload_skin_analysis_image(
    analysis_id: str,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rec = _get_owned_analysis(analysis_id, current_user, db)
    if not rec.consent_given:
        raise AppException(
            400,
            "CONSENT_REQUIRED",
            "Explicit user consent is required before uploading a facial image.",
        )

    raw_bytes = await file.read()
    max_bytes = get_settings().MAX_REQUEST_BYTES
    if len(raw_bytes) > max_bytes:
        raise AppException(413, "FILE_TOO_LARGE", "Uploaded image exceeds maximum allowed size.")

    try:
        qa = assess_facial_image(raw_bytes)
    except ValueError as exc:
        rec.status = "rejected_quality"
        rec.limitations_json = [str(exc)]
        db.commit()
        raise AppException(400, "INVALID_IMAGE", str(exc))

    rec.quality_metrics_json = qa["quality_metrics"]
    if not qa["suitable"]:
        rec.status = "rejected_quality"
        rec.limitations_json = [iss["message"] for iss in qa["issues"]]
        db.commit()
        raise AppException(
            422,
            qa["issues"][0]["code"],
            " ".join(iss["message"] for iss in qa["issues"]),
        )

    user_dir = os.path.join(get_settings().PRIVATE_STORAGE_DIR, "skin_analyses", current_user.id)
    os.makedirs(user_dir, exist_ok=True)
    safe_name = sanitize_filename(file.filename or "face.jpg")
    storage_path = os.path.join(user_dir, f"{uuid.uuid4().hex}_{safe_name}")
    with open(storage_path, "wb") as f:
        f.write(raw_bytes)

    # Remove previous image file if replaced
    old_path = resolve_private_storage_path(rec.private_storage_key)
    if old_path and os.path.exists(old_path):
        try:
            os.remove(old_path)
        except OSError:
            pass

    rec.private_storage_key = storage_path
    rec.mime_type = qa["mime_type"]
    rec.file_size_bytes = qa["file_size_bytes"]
    rec.face_bbox_json = qa["face_bbox"] or {}
    rec.status = "image_validated"
    rec.limitations_json = []
    db.commit()
    db.refresh(rec)
    return _serialize_analysis(rec)


@router.post("/{analysis_id}/analyze")
def run_skin_analysis(
    analysis_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rec = _get_owned_analysis(analysis_id, current_user, db)
    safe_path = resolve_private_storage_path(rec.private_storage_key)
    if not safe_path or not os.path.exists(safe_path):
        raise AppException(400, "IMAGE_REQUIRED", "Upload a validated facial image before running analysis.")
    if rec.status == "rejected_quality":
        raise AppException(422, "UNSUITABLE_IMAGE", "Cannot analyze an image that failed quality/face checks.")

    img_bgr = cv2.imread(safe_path, cv2.IMREAD_COLOR)
    if img_bgr is None:
        raise AppException(400, "INVALID_IMAGE", "Stored image could not be decoded.")

    provider = get_skin_inference_provider()
    inf = provider.analyze_face_region(img_bgr, rec.face_bbox_json or None)

    db.query(SkinAnalysisFinding).filter(SkinAnalysisFinding.analysis_id == rec.id).delete()
    for f in inf.get("findings", []):
        db.add(
            SkinAnalysisFinding(
                analysis_id=rec.id,
                concern_key=f["concern_key"],
                observation_source=f.get("observation_source", "image_model"),
                confidence_score=f.get("confidence_score"),
                severity_label=f.get("severity_label"),
                explanation=f["explanation"],
                suggested_approach=f["suggested_approach"],
                limitations=f.get("limitations"),
            )
        )

    profile = (
        db.query(SkinProfile)
        .filter(SkinProfile.user_id == current_user.id)
        .order_by(SkinProfile.generated_at.desc())
        .first()
    )
    rec.skin_profile_id = profile.id if profile else rec.skin_profile_id
    rec.status = inf["status"]
    rec.provider_name = inf["provider_name"]
    rec.model_version = inf.get("model_version")
    rec.limitations_json = inf.get("limitations", [])
    rec.insights_json = generate_personalized_insights(
        findings=inf.get("findings", []),
        skin_profile=profile,
        inference_status=inf["status"],
    )
    db.commit()
    db.refresh(rec)
    return _serialize_analysis(rec)


@router.get("/{analysis_id}")
def get_skin_analysis(
    analysis_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rec = _get_owned_analysis(analysis_id, current_user, db)
    return _serialize_analysis(rec)


@router.get("/{analysis_id}/image")
def get_skin_analysis_image(
    analysis_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rec = _get_owned_analysis(analysis_id, current_user, db)
    safe_path = resolve_private_storage_path(rec.private_storage_key)
    if not safe_path or not os.path.exists(safe_path):
        raise not_found_error("Facial image")
    with open(safe_path, "rb") as f:
        return Response(content=f.read(), media_type=rec.mime_type or "image/jpeg")


@router.get("/{analysis_id}/insights")
def get_skin_analysis_insights(
    analysis_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rec = _get_owned_analysis(analysis_id, current_user, db)
    return {
        "analysis_id": rec.id,
        "status": rec.status,
        "insights": rec.insights_json,
        "limitations": rec.limitations_json,
    }


@router.get("/{analysis_id}/recommendations")
def get_recommendations_for_analysis(
    analysis_id: str,
    max_limit: int = Query(default=10, ge=1, le=50),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rec = _get_owned_analysis(analysis_id, current_user, db)
    rec_run = RecommendationService(db).generate_for_user(
        user_id=current_user.id,
        max_limit=max_limit,
    )
    return {
        "analysis_id": rec.id,
        "analysis_status": rec.status,
        "recommendation_run": rec_run,
    }


@router.delete("/{analysis_id}")
def delete_skin_analysis(
    analysis_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rec = _get_owned_analysis(analysis_id, current_user, db)
    safe_path = resolve_private_storage_path(rec.private_storage_key)
    if safe_path and os.path.exists(safe_path):
        try:
            os.remove(safe_path)
        except OSError:
            pass
    rec.private_storage_key = None
    rec.status = "deleted"
    rec.deleted_at = datetime.now(timezone.utc)
    db.commit()
    return {"status": "deleted", "analysis_id": rec.id}
