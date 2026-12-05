from typing import Any, Dict, List

from app.services.ingredients.ingredient_normalizer import normalize_inci_name
from app.services.routines.safety.ingredient_conflict_checker import EXFOLIANT_TOKENS, RETINOID_TOKENS
from app.services.routines.safety.safety_constants import VALID_DAYS, VALID_FREQUENCIES, make_finding


DAILY_FREQUENCIES = {"Daily", "Every morning", "Every evening"}


def validate_schedule_payload(frequency: str, custom_schedule: Dict[str, Any]) -> None:
    if frequency not in VALID_FREQUENCIES:
        raise ValueError(f"Unsupported frequency '{frequency}'. Allowed: {', '.join(VALID_FREQUENCIES)}")
    days = custom_schedule.get("days_of_week", [])
    rest_days = custom_schedule.get("rest_days", [])
    if not isinstance(days, list) or not isinstance(rest_days, list):
        raise ValueError("days_of_week and rest_days must be lists.")
    for d in days + rest_days:
        if d not in VALID_DAYS:
            raise ValueError(f"Invalid day '{d}'. Allowed: {', '.join(VALID_DAYS)}")
    overlap = set(days).intersection(set(rest_days))
    if overlap:
        raise ValueError(f"Days cannot be both active and rest days: {', '.join(sorted(overlap))}")


def check_frequency_and_schedule(product_entries: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    findings: List[Dict[str, Any]] = []
    day_active_map: Dict[str, List[str]] = {d: [] for d in VALID_DAYS}

    for entry in product_entries:
        pname = entry["product_name"]
        freq = entry.get("frequency", "Daily")
        tokens = {normalize_inci_name(t) for t in entry.get("inci_tokens", []) if t}
        has_strong_active = bool(tokens.intersection(EXFOLIANT_TOKENS.union(RETINOID_TOKENS)))

        if has_strong_active and freq in DAILY_FREQUENCIES:
            findings.append(
                make_finding(
                    rule_id="frequency_daily_strong_active",
                    severity="CAUTION",
                    affected_products=[pname],
                    affected_ingredients=sorted(tokens.intersection(EXFOLIANT_TOKENS.union(RETINOID_TOKENS))),
                    explanation=(
                        f"{pname} dijadwalkan '{freq}' dan mengandung bahan aktif eksfolian/retinoid. "
                        "Penggunaan harian dapat meningkatkan risiko iritasi tergantung konsentrasi produk."
                    ),
                    evidence_status="Conservative active-frequency guidance",
                    recommended_action=(
                        "Ikuti petunjuk kemasan; pemula umumnya disarankan mulai 2–3 kali per minggu."
                    ),
                )
            )

        sched = entry.get("custom_schedule_json") or {}
        days = sched.get("days_of_week") or (list(VALID_DAYS) if freq in DAILY_FREQUENCIES else [])
        if has_strong_active:
            for d in days:
                if d in day_active_map:
                    day_active_map[d].append(pname)

    overloaded_days = {d: prods for d, prods in day_active_map.items() if len(prods) >= 2}
    if overloaded_days:
        findings.append(
            make_finding(
                rule_id="schedule_same_day_multiple_actives",
                severity="CAUTION",
                affected_products=sorted({p for ps in overloaded_days.values() for p in ps}),
                affected_ingredients=[],
                explanation=(
                    f"Beberapa bahan aktif kuat dijadwalkan pada hari yang sama ({', '.join(sorted(overloaded_days.keys()))})."
                ),
                evidence_status="Cumulative daily active exposure",
                recommended_action="Pertimbangkan membagi jadwal aktif ke hari yang berbeda dan menyisipkan rest day.",
            )
        )

    return findings
