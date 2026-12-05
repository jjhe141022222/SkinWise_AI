import re
import unicodedata
from typing import Dict, Optional

KNOWN_SYNONYMS: Dict[str, str] = {
    "water": "AQUA",
    "aqua": "AQUA",
    "purified water": "AQUA",
    "vitamin b3": "NIACINAMIDE",
    "nicotinamide": "NIACINAMIDE",
    "vitamin b5": "PANTHENOL",
    "d-panthenol": "PANTHENOL",
    "dexpanthenol": "PANTHENOL",
    "vitamin c": "ASCORBIC ACID",
    "l-ascorbic acid": "ASCORBIC ACID",
    "vitamin e": "TOCOPHEROL",
    "bha": "SALICYLIC ACID",
    "glycerol": "GLYCERIN",
    "ceramide 3": "CERAMIDE NP",
    "shea butter": "BUTYROSPERMUM PARKII BUTTER",
    "hyaluronic acid": "SODIUM HYALURONATE",
    "fragrance": "PARFUM",
    "parfum": "PARFUM",
    "cica": "CENTELLA ASIATICA EXTRACT",
    "gotu kola": "CENTELLA ASIATICA EXTRACT",
    "ethanol": "ALCOHOL DENAT.",
    "avocado oil": "PERSEA GRATISSIMA OIL",
    "grape seed oil": "VITIS VINIFERA SEED OIL",
    "grapeseed oil": "VITIS VINIFERA SEED OIL",
}


def normalize_inci_name(raw: str) -> str:
    txt = unicodedata.normalize("NFKC", raw or "")
    txt = re.sub(r"\s+", " ", txt).strip(" \t\r\n*†")
    return txt.upper()


def strip_parens(norm_inci: str) -> str:
    return re.sub(r"\s*\([^)]*\)", "", norm_inci).strip()


def lookup_synonym(raw: str) -> Optional[str]:
    norm = normalize_inci_name(raw)
    base = strip_parens(norm)
    return KNOWN_SYNONYMS.get(base.lower())


def resolve_synonym(raw: str) -> str:
    norm = normalize_inci_name(raw)
    base = strip_parens(norm)
    return KNOWN_SYNONYMS.get(base.lower(), norm)
