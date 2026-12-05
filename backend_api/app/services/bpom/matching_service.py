import re
import unicodedata
from difflib import SequenceMatcher
from typing import Any, Dict, List, Optional, Tuple

from app.services.bpom.schemas import BpomCategoryCode, NormalizedBpomRecord

CATEGORY_NIE_PATTERNS: Dict[BpomCategoryCode, re.Pattern] = {
    BpomCategoryCode.KO: re.compile(r"^N[A-E]\d{11}$"),
    BpomCategoryCode.OB: re.compile(r"^[DG][BK][IL]\d{12}[A-Z0-9]{0,3}$"),
    BpomCategoryCode.OT: re.compile(r"^T[RIL]\d{9}$"),
    BpomCategoryCode.JA: re.compile(r"^TR\d{9}$"),
    BpomCategoryCode.HT: re.compile(r"^HT\d{9}$"),
    BpomCategoryCode.FF: re.compile(r"^FF\d{9}$"),
    BpomCategoryCode.SK: re.compile(r"^S[DIL]\d{9}$"),
    BpomCategoryCode.PO: re.compile(r"^(?:MD|ML|P-?IRT)\d{6,14}$"),
    BpomCategoryCode.OK: re.compile(r"^Q[DIL]\d{9}$"),
}


def normalize_nie(raw: Optional[str]) -> str:
    if not raw:
        return ""
    s = unicodedata.normalize("NFKC", raw).upper()
    s = re.sub(r"[^A-Z0-9]", "", s)
    # Correct common OCR digit/letter confusion in numeric tail while preserving 2-letter prefix
    if len(s) >= 4:
        prefix = s[:2]
        tail = s[2:].replace("O", "0").replace("I", "1").replace("L", "1")
        s = prefix + tail
    return s


def validate_nie_for_category(nie: str, category: BpomCategoryCode) -> bool:
    pat = CATEGORY_NIE_PATTERNS.get(category)
    return bool(pat and pat.match(nie))


def normalize_text(raw: Optional[str]) -> str:
    if not raw:
        return ""
    s = unicodedata.normalize("NFKC", raw).lower()
    s = re.sub(r"[^a-z0-9\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


class BpomMatchingService:
    """
    Matches scanned/entered identifiers against normalized BPOM records.
    Maintains separate NIE match confidence and product identity confidence.
    Fuzzy matches ONLY produce candidate matches (never auto-VERIFIED).
    """

    def evaluate_candidates(
        self,
        records: List[NormalizedBpomRecord],
        reg_no: Optional[str],
        product_name: Optional[str],
        brand: Optional[str],
        manufacturer: Optional[str],
    ) -> Tuple[str, Optional[NormalizedBpomRecord], List[Dict[str, Any]], float, float]:
        norm_nie = normalize_nie(reg_no)
        norm_name = normalize_text(product_name)
        norm_brand = normalize_text(brand)
        norm_mfg = normalize_text(manufacturer)

        scored: List[Tuple[float, float, str, NormalizedBpomRecord]] = []
        for rec in records:
            rec_nie = normalize_nie(rec.registration_number)
            rec_name = normalize_text(rec.product_name)
            rec_brand = normalize_text(rec.brand)
            rec_mfg = normalize_text(rec.manufacturer_name or rec.applicant_name)

            nie_score = 1.0 if (norm_nie and rec_nie == norm_nie) else (
                SequenceMatcher(None, norm_nie, rec_nie).ratio() if norm_nie and rec_nie else 0.0
            )

            name_sim = SequenceMatcher(None, norm_name, rec_name).ratio() if (norm_name and rec_name) else 0.0
            if norm_name and rec_name and len(norm_name) >= 4 and norm_name in rec_name and name_sim < 0.72:
                name_sim = 0.72
            brand_sim = SequenceMatcher(None, norm_brand, rec_brand).ratio() if (norm_brand and rec_brand) else 0.0
            mfg_sim = SequenceMatcher(None, norm_mfg, rec_mfg).ratio() if (norm_mfg and rec_mfg) else 0.0

            if norm_nie and rec_nie == norm_nie:
                if norm_name and name_sim < 0.55:
                    method = "exact_nie_name_mismatch"
                    id_score = round(name_sim, 4)
                else:
                    method = "exact_registration_number"
                    id_score = round(max(name_sim, 0.95 if not norm_name else name_sim), 4)
            elif norm_name and norm_brand and name_sim >= 0.92 and brand_sim >= 0.90:
                method = "exact_normalized_name_and_brand"
                id_score = round((name_sim * 0.65 + brand_sim * 0.35), 4)
            elif norm_name and norm_mfg and name_sim >= 0.88 and mfg_sim >= 0.85:
                method = "name_and_manufacturer"
                id_score = round((name_sim * 0.65 + mfg_sim * 0.35), 4)
            else:
                method = "partial_candidate"
                weights = []
                if norm_name:
                    weights.append(name_sim)
                if norm_brand:
                    weights.append(brand_sim)
                id_score = round(sum(weights) / max(1, len(weights)), 4)

            scored.append((nie_score, id_score, method, rec))

        scored.sort(key=lambda x: (x[0], x[1]), reverse=True)
        candidates = [
            {
                "registration_number": rec.registration_number,
                "product_name": rec.product_name,
                "brand": rec.brand,
                "category_code": rec.category_code.value,
                "registration_status": rec.registration_status,
                "manufacturer_name": rec.manufacturer_name,
                "applicant_name": rec.applicant_name,
                "matching_method": method,
                "nie_match_score": round(ns, 4),
                "identity_match_score": round(ids, 4),
                "official_source": rec.official_source,
            }
            for ns, ids, method, rec in scored
        ]

        if not scored:
            return "none", None, [], 0.0, 0.0

        top_ns, top_ids, top_method, top_rec = scored[0]
        return top_method, top_rec, candidates, round(top_ns, 4), round(top_ids, 4)
