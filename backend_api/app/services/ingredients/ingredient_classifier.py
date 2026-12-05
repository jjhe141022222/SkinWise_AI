from typing import List


FUNCTION_KEYWORDS = {
    "Humectants": ["humectant", "hyaluronate", "glycerin", "panthenol", "glycol"],
    "Emollients": ["emollient", "squalane", "ceramide", "butter", "oil", "dimethicone", "refatting"],
    "Occlusives": ["occlusive", "petrolatum", "shea", "beeswax", "cera alba"],
    "Surfactants": ["surfactant", "laureth", "glucoside", "cocamidopropyl"],
    "Cleansing agents": ["cleansing", "sls", "sodium lauryl"],
    "Preservatives": ["preservative", "phenoxyethanol", "paraben", "benzoate", "sorbate"],
    "Antioxidants": ["antioxidant", "ascorbic", "tocopherol", "niacinamide"],
    "Exfoliants": ["keratolytic", "exfoliant", "salicylic", "glycolic", "lactic", "mandelic", "gluconolactone"],
    "Skin-conditioning agents": ["skin conditioning", "conditioning", "retinol", "zinc pca"],
    "Skin-soothing agents": ["soothing", "centella", "allantoin", "madecassoside", "panthenol"],
    "UV filters": ["uv", "zinc oxide", "titanium dioxide", "methoxycinnamate", "avobenzone"],
    "Fragrances": ["perfuming", "fragrance", "parfum", "linalool", "limonene"],
    "Colorants": ["colorant", "ci 77", "ci 42", "ci 19"],
    "Thickeners": ["viscosity", "carbomer", "xanthan"],
    "pH adjusters": ["buffering", "citric acid", "sodium hydroxide", "arginine"],
    "Chelating agents": ["chelating", "edta"],
    "Emulsifiers": ["emulsifying", "polysorbate", "cetearyl", "lecithin"],
}


def classify_multi_categories(inci_name: str, cosmetic_function: str = "") -> List[str]:
    haystack = f"{inci_name} {cosmetic_function}".lower()
    matched = [cat for cat, kws in FUNCTION_KEYWORDS.items() if any(kw in haystack for kw in kws)]
    return matched or ["Unclassified / Insufficient Functional Data"]
