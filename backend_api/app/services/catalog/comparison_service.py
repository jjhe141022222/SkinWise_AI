from typing import Any, Dict, List, Optional, Set
from sqlalchemy.orm import Session

from app.core.exceptions import forbidden_error, not_found_error
from app.models.tables import Ingredient, Product, ProductIngredient, SkinProfile
from app.services.formula.ingredient_interactions import evaluate_formula_interactions
from app.services.ingredients.ingredient_classifier import classify_multi_categories
from app.services.ingredients.ingredient_normalizer import normalize_inci_name


class ProductComparisonService:
    """Real backend side-by-side product comparison grounded in INCI, monographs, and SkinProfile."""

    def __init__(self, db: Session):
        self.db = db

    def compare(self, product_ids: List[str], user_id: Optional[str] = None) -> Dict[str, Any]:
        unique_ids = list(dict.fromkeys([pid.strip() for pid in product_ids if pid and pid.strip()]))
        if len(unique_ids) < 2 or len(unique_ids) > 4:
            raise ValueError("Select between 2 and 4 unique products to compare.")

        profile: Optional[SkinProfile] = None
        if user_id:
            profile = (
                self.db.query(SkinProfile)
                .filter(SkinProfile.user_id == user_id)
                .order_by(SkinProfile.generated_at.desc())
                .first()
            )

        ing_by_id = {ing.ingredient_id: ing for ing in self.db.query(Ingredient).all()}
        ing_by_inci = {normalize_inci_name(ing.inci_name): ing for ing in ing_by_id.values()}

        compared_items: List[Dict[str, Any]] = []
        inci_sets: List[Set[str]] = []

        for pid in unique_ids:
            prod = self.db.query(Product).filter(Product.id == pid).first()
            if not prod:
                raise not_found_error(f"Product '{pid}'")
            if prod.record_status == "USER_SUBMITTED" and prod.created_by_user_id != user_id:
                raise forbidden_error("Cannot compare another user's private scanned product")

            prod_ings = (
                self.db.query(ProductIngredient)
                .filter(ProductIngredient.product_id == prod.id)
                .order_by(ProductIngredient.ingredient_order.asc())
                .all()
            )

            norm_tokens: List[str] = []
            functional_cats: Set[str] = set()
            verified_count = 0

            for pi in prod_ings:
                norm = normalize_inci_name(pi.normalized_inci_name or pi.raw_ocr_text)
                norm_tokens.append(norm)
                ing = ing_by_id.get(pi.ingredient_id) if pi.ingredient_id else ing_by_inci.get(norm)
                if ing:
                    verified_count += 1
                    functional_cats.update(classify_multi_categories(ing.inci_name, ing.cosmetic_function or ""))
                else:
                    functional_cats.update(classify_multi_categories(norm))

            inci_set = set(norm_tokens)
            inci_sets.append(inci_set)
            interactions = evaluate_formula_interactions(norm_tokens, skin_profile=profile)

            cautions: List[str] = []
            for ix in interactions:
                if ix["classification"] != "supported_synergy":
                    cautions.append(ix["summary"])

            compared_items.append(
                {
                    "product_id": prod.id,
                    "slug": prod.slug,
                    "name": prod.name,
                    "brand": prod.brand,
                    "category": prod.normalized_category or prod.category,
                    "record_status": prod.record_status,
                    "verification_state": prod.verification_state,
                    "bpom_registration_number": prod.bpom_registration_number,
                    "size_volume": prod.size_volume,
                    "price_amount": prod.price_amount,
                    "currency": prod.currency,
                    "price_range_idr": prod.price_range_idr,
                    "estimated_ph_window": prod.estimated_ph_window,
                    "completeness_score": prod.completeness_score,
                    "suitable_skin_types": prod.suitable_skin_types_json or [],
                    "target_concerns": prod.target_concerns_json or [],
                    "inci_list": norm_tokens,
                    "ingredient_count": len(norm_tokens),
                    "verified_ingredient_count": verified_count,
                    "functional_categories": sorted(functional_cats),
                    "compatibility_notes": cautions,
                    "interactions": interactions,
                }
            )

        shared_ingredients = sorted(set.intersection(*inci_sets)) if inci_sets else []
        for idx, item in enumerate(compared_items):
            others_union = set().union(*(inci_sets[j] for j in range(len(inci_sets)) if j != idx))
            item["unique_ingredients"] = sorted(inci_sets[idx] - others_union)

        differences: List[str] = []
        cats = {c["category"] for c in compared_items}
        if len(cats) > 1:
            differences.append(f"Products span different categories: {', '.join(sorted(cats))}.")
        priced = [c for c in compared_items if c["price_amount"] is not None]
        if len(priced) >= 2:
            cheapest = min(priced, key=lambda x: x["price_amount"])
            priciest = max(priced, key=lambda x: x["price_amount"])
            if cheapest["product_id"] != priciest["product_id"]:
                differences.append(
                    f"Lower listed reference price: {cheapest['brand']} {cheapest['name']} "
                    f"vs {priciest['brand']} {priciest['name']}."
                )
        if shared_ingredients:
            differences.append(
                f"Share {len(shared_ingredients)} common INCI ingredient(s): {', '.join(shared_ingredients[:6])}."
            )
        else:
            differences.append("No shared INCI ingredients detected across the selected products.")

        return {
            "products": compared_items,
            "shared_ingredients": shared_ingredients,
            "key_differences": differences,
            "skin_profile_used": profile.primary_skin_type if profile else None,
            "disclaimer": (
                "Perbandingan ini disusun berdasarkan komposisi INCI dan data produk yang tersedia, "
                "bukan klaim keunggulan klinis atau jaminan hasil."
            ),
        }
