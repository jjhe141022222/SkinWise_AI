"""
SkinWise AI - Live External Scientific & Barcode Lookup Service
Connects to:
1. NIH PubChem PUG REST API (compound molecular weight, formula, IUPAC, SMILES, XLogP, TPSA)
2. Open Beauty Facts REST API v2 (cosmetic EAN/UPC barcode product & ingredients lookup)

Honesty & Evidence Policy:
- Queries verified external public APIs and caches results in memory.
- Never invents molecular structures, CID numbers, or packaging lists when an entry is absent or offline.
"""

import json
import re
import urllib.error
import urllib.parse
import urllib.request


class PubChemAndBarcodeService:
    def __init__(self, timeout_sec: float = 8.0):
        self.timeout_sec = timeout_sec
        self._pubchem_cache = {}
        self._barcode_cache = {}

    def lookup_pubchem_compound(self, inci_name: str) -> dict:
        clean_name = re.sub(r"\s*\([^)]*\)", "", (inci_name or "")).strip()
        if not clean_name:
            return {
                "status": "error",
                "query": inci_name or "",
                "error": "INCI compound name is required.",
                "provenance": "Invalid Query"
            }

        cache_key = clean_name.lower()
        if cache_key in self._pubchem_cache:
            return self._pubchem_cache[cache_key]

        encoded = urllib.parse.quote(clean_name, safe="")
        url = (
            f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{encoded}/"
            "property/MolecularFormula,MolecularWeight,IUPACName,CanonicalSMILES,IsomericSMILES,XLogP,TPSA/JSON"
        )
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "SkinWiseAI/2.0 (Evidence-Based Skincare Intelligence)"}
        )

        try:
            with urllib.request.urlopen(req, timeout=self.timeout_sec) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                props = data.get("PropertyTable", {}).get("Properties", [])
                if not props:
                    result = {
                        "status": "not_found",
                        "query": clean_name,
                        "message": f"No single-molecule CID matched '{clean_name}' on NIH PubChem (botanical extracts and multi-polymer mixtures often do not map to one CID).",
                        "provenance": "NIH PubChem PUG REST API"
                    }
                else:
                    p = props[0]
                    cid = p.get("CID")
                    result = {
                        "status": "found",
                        "query": clean_name,
                        "cid": cid,
                        "iupac_name": p.get("IUPACName"),
                        "molecular_formula": p.get("MolecularFormula"),
                        "molecular_weight": p.get("MolecularWeight"),
                        "canonical_smiles": p.get("CanonicalSMILES") or p.get("ConnectivitySMILES") or p.get("IsomericSMILES"),
                        "xlogp": p.get("XLogP"),
                        "tpsa": p.get("TPSA"),
                        "pubchem_url": f"https://pubchem.ncbi.nlm.nih.gov/compound/{cid}" if cid else None,
                        "provenance": "Verified External Source (NIH PubChem PUG REST API)"
                    }
                    self._pubchem_cache[cache_key] = result
                return result
        except urllib.error.HTTPError as he:
            if he.code == 404:
                result = {
                    "status": "not_found",
                    "query": clean_name,
                    "message": f"'{clean_name}' is not indexed as a single discrete compound in PubChem (common for botanical extracts or complex mixtures).",
                    "provenance": "NIH PubChem PUG REST API"
                }
                self._pubchem_cache[cache_key] = result
                return result
            return {
                "status": "unavailable",
                "query": clean_name,
                "message": f"NIH PubChem returned HTTP {he.code}: {he.reason}",
                "provenance": "NIH PubChem PUG REST API (Unavailable)"
            }
        except Exception as exc:
            return {
                "status": "unavailable",
                "query": clean_name,
                "message": f"Could not reach NIH PubChem API ({str(exc)}). Offline local monograph remains authoritative.",
                "provenance": "NIH PubChem PUG REST API (Connection Error)"
            }

    def lookup_barcode_openbeautyfacts(self, code: str) -> dict:
        digits = re.sub(r"[^0-9]", "", str(code or ""))
        if len(digits) < 8 or len(digits) > 14:
            return {
                "status": "error",
                "code": code or "",
                "message": "Enter a valid 8 to 14 digit EAN/UPC cosmetic barcode (or a local BPOM NA/NC number).",
                "provenance": "Validation Error"
            }

        if digits in self._barcode_cache:
            return self._barcode_cache[digits]

        url = f"https://world.openbeautyfacts.org/api/v2/product/{digits}.json?fields=code,product_name,brands,categories,ingredients_text,ingredients_text_en,image_front_small_url"
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "SkinWiseAI/2.0 (Barcode Ingredient Lookup)"}
        )

        try:
            with urllib.request.urlopen(req, timeout=self.timeout_sec) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                prod = data.get("product")
                if data.get("status") != 1 or not prod:
                    result = {
                        "status": "not_found",
                        "code": digits,
                        "message": f"Barcode {digits} was not found in the public Open Beauty Facts registry. Use camera label OCR or manual INCI paste instead.",
                        "provenance": "Open Beauty Facts API v2"
                    }
                    self._barcode_cache[digits] = result
                    return result

                inci_text = (prod.get("ingredients_text_en") or prod.get("ingredients_text") or "").strip()
                result = {
                    "status": "found",
                    "code": digits,
                    "product_name": prod.get("product_name") or f"Product ({digits})",
                    "brands": prod.get("brands") or "Brand Not Listed",
                    "categories": prod.get("categories") or "",
                    "ingredients_text": inci_text,
                    "has_ingredients": bool(inci_text),
                    "source_url": f"https://world.openbeautyfacts.org/product/{digits}",
                    "provenance": "Verified External Registry (Open Beauty Facts API v2)"
                }
                self._barcode_cache[digits] = result
                return result
        except urllib.error.HTTPError as he:
            return {
                "status": "unavailable" if he.code != 404 else "not_found",
                "code": digits,
                "message": f"Open Beauty Facts returned HTTP {he.code}: {he.reason}",
                "provenance": "Open Beauty Facts API v2"
            }
        except Exception as exc:
            return {
                "status": "unavailable",
                "code": digits,
                "message": f"Unable to connect to Open Beauty Facts ({str(exc)}). Try camera INCI scan or local BPOM presets.",
                "provenance": "Open Beauty Facts API v2 (Connection Error)"
            }

