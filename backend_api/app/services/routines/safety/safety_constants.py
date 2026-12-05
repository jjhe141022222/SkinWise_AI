from typing import Any, Dict, List

SAFETY_DISCLAIMER_ID = (
    "Analisis rutinitas ini merupakan panduan berbasis informasi produk dan karakteristik kulit "
    "yang Anda laporkan, bukan diagnosis medis. Hentikan penggunaan produk jika muncul reaksi "
    "yang mengkhawatirkan dan konsultasikan dengan tenaga kesehatan bila diperlukan."
)

VALID_SEVERITIES = ("INFO", "CAUTION", "WARNING", "REVIEW_REQUIRED")

VALID_FREQUENCIES = (
    "Daily",
    "Every morning",
    "Every evening",
    "2 times per week",
    "3 times per week",
    "Every other day",
    "Custom schedule",
)

VALID_DAYS = ("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun")


def make_finding(
    *,
    rule_id: str,
    severity: str,
    affected_products: List[str],
    affected_ingredients: List[str],
    explanation: str,
    evidence_status: str,
    recommended_action: str,
) -> Dict[str, Any]:
    return {
        "rule_id": rule_id,
        "severity": severity if severity in VALID_SEVERITIES else "INFO",
        "affected_products": affected_products,
        "affected_ingredients": affected_ingredients,
        "explanation": explanation,
        "evidence_status": evidence_status,
        "recommended_action": recommended_action,
    }
