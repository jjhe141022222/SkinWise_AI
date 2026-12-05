import re
from typing import Dict

BRAND_ALIASES: Dict[str, str] = {
    "wardah": "Wardah",
    "azarine": "Azarine",
    "somethinc": "SOMETHINC",
    "skintific": "SKINTIFIC",
    "whitelab": "Whitelab",
    "avoskin": "Avoskin",
    "the originote": "The Originote",
    "emina": "Emina",
    "scarlett": "Scarlett",
    "true to skin": "True to Skin",
    "hanasui": "Hanasui",
    "dear me beauty": "Dear Me Beauty",
    "glad2glow": "Glad2Glow",
    "studio tropik": "Studio Tropik",
    "facetology": "Facetology",
    "you beauty": "YOU Beauty",
    "y.o.u beauty": "YOU Beauty",
    "npure": "N'PURE",
    "n'pure": "N'PURE",
    "erha": "Erha",
    "sensatia botanicals": "Sensatia Botanicals",
    "cerave": "CeraVe",
    "cetaphil": "Cetaphil",
    "la roche-posay": "La Roche-Posay",
    "la roche posay": "La Roche-Posay",
    "cosrx": "COSRX",
    "beauty of joseon": "Beauty of Joseon",
    "anua": "Anua",
    "skin1004": "SKIN1004",
    "the ordinary": "The Ordinary",
    "paula's choice": "Paula's Choice",
    "paulas choice": "Paula's Choice",
    "neutrogena": "Neutrogena",
    "eucerin": "Eucerin",
    "bioderma": "Bioderma",
    "avene": "Avène",
    "avène": "Avène",
    "kiehl's": "Kiehl's",
    "clinique": "Clinique",
    "laneige": "Laneige",
    "innisfree": "Innisfree",
    "round lab": "Round Lab",
    "torriden": "Torriden",
    "isntree": "Isntree",
    "some by mi": "Some By Mi",
    "axis-y": "Axis-Y",
    "purito": "Purito",
    "mediheal": "Mediheal",
    "dr. jart+": "Dr. Jart+",
    "dr jart+": "Dr. Jart+",
    "nivea": "NIVEA",
    "skin aqua": "Skin Aqua",
}

CATEGORY_ALIASES: Dict[str, str] = {
    "cleanser": "Facial Cleanser",
    "facial cleanser": "Facial Cleanser",
    "face wash": "Facial Cleanser",
    "facial wash": "Facial Cleanser",
    "micellar water": "Micellar Water",
    "toner": "Toner",
    "essence": "Essence",
    "serum": "Serum",
    "ampoule": "Ampoule",
    "moisturizer": "Moisturizer",
    "moisturiser": "Moisturizer",
    "gel moisturizer": "Moisturizer",
    "facial cream": "Facial Cream",
    "cream": "Facial Cream",
    "sunscreen": "Sunscreen",
    "sunblock": "Sunscreen",
    "uv protection": "Sunscreen",
    "sunstick": "Sunstick",
    "sun stick": "Sunstick",
    "exfoliant": "Exfoliant",
    "exfoliator": "Exfoliant",
    "chemical peeling": "Chemical Peeling",
    "peeling": "Chemical Peeling",
    "facial mask": "Facial Mask",
    "mask": "Facial Mask",
    "sheet mask": "Facial Mask",
    "sleeping mask": "Sleeping Mask",
    "eye cream": "Eye Cream",
    "eye care": "Eye Cream",
    "spot treatment": "Spot Treatment",
    "acne treatment": "Acne Treatment",
    "treatment": "Treatment",
    "lip care": "Lip Care",
    "lip balm": "Lip Care",
    "facial oil": "Facial Oil",
    "makeup remover": "Makeup Remover",
    "cleansing oil": "Makeup Remover",
    "cleansing balm": "Makeup Remover",
    "body lotion": "Body Lotion",
    "other": "Other",
}

VERIFICATION_STATES = (
    "DISCOVERED",
    "IMPORTED",
    "DATA_REVIEW_REQUIRED",
    "VERIFIED_PRODUCT_DATA",
    "BPOM_VERIFIED",
    "BPOM_NOT_FOUND",
    "VERIFICATION_FAILED",
)


def normalize_brand(raw: str) -> str:
    cleaned = re.sub(r"\s+", " ", (raw or "").strip())
    if not cleaned:
        return "Unknown Brand"
    return BRAND_ALIASES.get(cleaned.lower(), cleaned)


def normalize_category(raw: str) -> str:
    cleaned = re.sub(r"\s+", " ", (raw or "").strip())
    if not cleaned:
        return "Other"
    return CATEGORY_ALIASES.get(cleaned.lower(), cleaned.title())
