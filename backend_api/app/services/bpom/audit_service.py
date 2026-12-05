from typing import Any, Dict, Optional
from sqlalchemy.orm import Session

from app.models.tables import BpomVerificationAudit


class BpomAuditService:
    """Append-only verification audit logger."""

    @staticmethod
    def log_event(
        db: Session,
        verification_id: str,
        actor_user_id: Optional[str],
        event_type: str,
        new_status: str,
        previous_status: Optional[str] = None,
        details: Optional[Dict[str, Any]] = None,
    ) -> BpomVerificationAudit:
        audit = BpomVerificationAudit(
            verification_id=verification_id,
            actor_user_id=actor_user_id,
            event_type=event_type,
            previous_status=previous_status,
            new_status=new_status,
            details_json=details or {},
        )
        db.add(audit)
        db.flush()
        return audit
