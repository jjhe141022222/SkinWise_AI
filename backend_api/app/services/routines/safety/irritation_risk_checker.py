from typing import Any, Dict, List, Optional

from app.models.tables import SkinProfile
from app.services.routines.safety.safety_constants import make_finding


def check_irritation_risk(
    product_entries: List[Dict[str, Any]],
    skin_profile: Optional[SkinProfile],
) -> List[Dict[str, Any]]:
    findings: List[Dict[str, Any]] = []
    if not skin_profile:
        return findings

    primary = (skin_profile.primary_skin_type or "").lower()
    sec = " ".join(skin_profile.secondary_characteristics_json or []).lower()
    is_sensitive = "sensitiv" in primary or "sensitiv" in sec or "reactive" in sec

    active_steps = [
        e["product_name"]
        for e in product_entries
        if e.get("category") in {"Exfoliant", "Treatment"}
    ]
    if is_sensitive and len(active_steps) >= 2:
        findings.append(
            make_finding(
                rule_id="irritation_sensitive_profile_active_load",
                severity="CAUTION",
                affected_products=active_steps,
                affected_ingredients=[],
                explanation=(
                    "Profil kulit Anda menunjukkan kecenderungan sensitif dengan beberapa langkah aktif "
                    "(Treatment/Exfoliant) dalam satu rutinitas."
                ),
                evidence_status="Profile-aware cumulative irritation review",
                recommended_action="Perkenalkan satu produk baru secara bertahap dan prioritaskan pelembap pendukung barrier.",
            )
        )
    return findings
