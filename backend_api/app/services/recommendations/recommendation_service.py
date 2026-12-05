from __future__ import annotations

from typing import Any, Dict, List, Optional, Tuple

from sqlalchemy.orm import Session

from app.models.tables import (
    Ingredient,
    Product,
    ProductIngredient,
    ProductRecommendationRun,
    RoutineItem,
    SkincareRoutine,
    SkinProfile,
)
from app.services.catalog.eligibility import apply_product_visibility_filter
from app.services.formula.ingredient_interactions import evaluate_formula_interactions
from app.services.ingredients.ingredient_classifier import classify_multi_categories
from app.services.ingredients.ingredient_normalizer import normalize_inci_name


CONCERN_CATEGORY_MAP: Dict[str, List[str]] = {
    "acne": ["Exfoliants", "Skin-conditioning agents", "Skin-soothing agents"],
    "breakouts": ["Exfoliants", "Skin-conditioning agents", "Skin-soothing agents"],
    "hyperpigmentation": ["Antioxidants", "Skin-conditioning agents", "Exfoliants"],
    "dark spots": ["Antioxidants", "Exfoliants", "Skin-conditioning agents"],
    "dullness": ["Antioxidants", "Exfoliants"],
    "dryness": ["Humectants", "Emollients", "Occlusives", "Skin-soothing agents"],
    "dehydration": ["Humectants", "Skin-soothing agents", "Emollients"],
    "redness": ["Skin-soothing agents", "Emollients", "Humectants"],
    "sensitivity": ["Skin-soothing agents", "Emollients", "Humectants"],
    "aging": ["Skin-conditioning agents", "Antioxidants", "Emollients"],
    "fine lines": ["Skin-conditioning agents", "Humectants", "Antioxidants"],
    "pores": ["Exfoliants", "Skin-conditioning agents"],
    "oiliness": ["Exfoliants", "Skin-conditioning agents", "Humectants"],
    "barrier": ["Emollients", "Skin-soothing agents", "Humectants", "Occlusives"],
}

GOAL_CATEGORY_MAP: Dict[str, List[str]] = {
    "hydration": ["Humectants", "Emollients", "Occlusives"],
    "barrier repair": ["Emollients", "Skin-soothing agents", "Humectants"],
    "calm redness": ["Skin-soothing agents", "Emollients"],
    "brighten": ["Antioxidants", "Exfoliants"],
    "clear pores": ["Exfoliants", "Skin-conditioning agents"],
    "oil control": ["Exfoliants", "Skin-conditioning agents"],
    "anti-aging": ["Skin-conditioning agents", "Antioxidants"],
    "smooth texture": ["Exfoliants", "Skin-conditioning agents", "Humectants"],
    "sun protection": ["UV filters", "Antioxidants"],
}

SKIN_TYPE_PREFERENCES: Dict[str, Dict[str, List[str]]] = {
    "oily": {
        "preferred": ["Humectants", "Exfoliants", "Skin-conditioning agents", "Skin-soothing agents"],
        "caution_heavy": ["Occlusives"],
    },
    "dry": {
        "preferred": ["Humectants", "Emollients", "Occlusives", "Skin-soothing agents"],
        "caution_heavy": ["Exfoliants"],
    },
    "combination": {
        "preferred": ["Humectants", "Emollients", "Skin-soothing agents"],
        "caution_heavy": [],
    },
    "sensitive": {
        "preferred": ["Skin-soothing agents", "Emollients", "Humectants"],
        "caution_heavy": ["Exfoliants", "Fragrances"],
    },
    "normal": {
        "preferred": ["Humectants", "Antioxidants", "Emollients"],
        "caution_heavy": [],
    },
}

CAUTION_INCI_TOKENS = {
    "PARFUM": "Contains added fragrance (Parfum), which may irritate reactive or sensitized skin.",
    "FRAGRANCE": "Contains added fragrance, which may irritate reactive or sensitized skin.",
    "ALCOHOL DENAT.": "Contains denatured alcohol (Alcohol Denat.), which may feel drying on dry or compromised barriers.",
    "RETINOL": "Contains Retinol; introduce gradually and pair with daily sunscreen.",
    "SALICYLIC ACID": "Contains Salicylic Acid (BHA); avoid over-exfoliating if your barrier feels compromised.",
    "GLYCOLIC ACID": "Contains Glycolic Acid (AHA); monitor for stinging on sensitive skin.",
}


class RecommendationService:
    """Deterministic, explainable product recommendation engine grounded in Phase 5 SkinProfile."""

    ALGORITHM_VERSION = "rec-engine-v1"

    def __init__(self, db: Session):
        self.db = db

    def generate_for_user(
        self,
        user_id: str,
        category: Optional[str] = None,
        brand: Optional[str] = None,
        max_price: Optional[float] = None,
        include_demo: bool = True,
        verified_only: bool = False,
        exclude_active_routine_duplicates: bool = False,
        max_limit: int = 10,
    ) -> Dict[str, Any]:
        filters = {
            "category": category.strip() if category else None,
            "brand": brand.strip() if brand else None,
            "max_price": max_price,
            "include_demo": include_demo,
            "verified_only": verified_only,
            "exclude_active_routine_duplicates": exclude_active_routine_duplicates,
            "max_limit": max_limit,
        }

        profile = (
            self.db.query(SkinProfile)
            .filter(SkinProfile.user_id == user_id)
            .order_by(SkinProfile.generated_at.desc())
            .first()
        )
        if not profile:
            note = "Complete Skin Assessment (Phase 5) before generating personalized recommendations."
            run = ProductRecommendationRun(
                user_id=user_id,
                skin_profile_id=None,
                algorithm_version=self.ALGORITHM_VERSION,
                status="insufficient_profile",
                filters_json=filters,
                results_json=[],
                missing_profile_or_data_note=note,
            )
            self.db.add(run)
            self.db.commit()
            self.db.refresh(run)
            return self.serialize_run(run)

        query = apply_product_visibility_filter(
            self.db.query(Product),
            user_id=user_id,
            include_demo=include_demo,
            verified_only=verified_only,
        )
        if filters["category"]:
            cat_like = f"%{filters['category']}%"
            query = query.filter(
                (Product.category.ilike(cat_like)) | (Product.normalized_category.ilike(cat_like))
            )
        if filters["brand"]:
            b_like = f"%{filters['brand']}%"
            query = query.filter(
                (Product.brand.ilike(b_like)) | (Product.normalized_brand.ilike(b_like))
            )
        if max_price is not None:
            query = query.filter(Product.price_amount.is_not(None), Product.price_amount <= max_price)

        products = query.order_by(Product.name.asc()).all()

        # Inspect user's active Phase 7 routine items for duplicate/overlap awareness
        active_routine_items = (
            self.db.query(RoutineItem)
            .join(SkincareRoutine, RoutineItem.routine_id == SkincareRoutine.id)
            .filter(SkincareRoutine.user_id == user_id, SkincareRoutine.is_active.is_(True))
            .all()
        )
        active_product_ids = {ri.product_id for ri in active_routine_items}
        active_categories = {ri.category.lower() for ri in active_routine_items if ri.category}

        ingredient_map = {
            ing.ingredient_id: ing for ing in self.db.query(Ingredient).all()
        }
        inci_map = {
            normalize_inci_name(ing.inci_name): ing for ing in ingredient_map.values()
        }

        ranked_results: List[Dict[str, Any]] = []
        excluded_insufficient: List[Dict[str, Any]] = []

        for product in products:
            if exclude_active_routine_duplicates and product.id in active_product_ids:
                excluded_insufficient.append(
                    {
                        "product_id": product.id,
                        "product_name": product.name,
                        "brand": product.brand,
                        "category": product.normalized_category or product.category,
                        "eligibility_status": "excluded_routine_duplicate",
                        "reason": "Already present in your active skincare routine.",
                    }
                )
                continue

            prod_ings = (
                self.db.query(ProductIngredient)
                .filter(ProductIngredient.product_id == product.id)
                .order_by(ProductIngredient.ingredient_order.asc())
                .all()
            )
            if len(prod_ings) <= 1:
                excluded_insufficient.append(
                    {
                        "product_id": product.id,
                        "product_name": product.name,
                        "brand": product.brand,
                        "category": product.normalized_category or product.category,
                        "eligibility_status": "insufficient_data",
                        "reason": "Insufficient ingredient list (<= 1 token) for reliable personalized scoring.",
                    }
                )
                continue

            scored = self._score_product(
                product=product,
                prod_ings=prod_ings,
                profile=profile,
                ingredient_map=ingredient_map,
                inci_map=inci_map,
                active_product_ids=active_product_ids,
                active_categories=active_categories,
            )
            ranked_results.append(scored)

        ranked_results.sort(key=lambda item: (-item["total_score"], item["product_name"].lower()))
        limited_results = ranked_results[: max(1, min(max_limit, 50))]
        for idx, item in enumerate(limited_results, start=1):
            item["rank"] = idx

        # Attach cross-brand / price alternatives from remaining ranked candidates
        for item in limited_results:
            alts = [
                {
                    "product_id": alt["product_id"],
                    "product_name": alt["product_name"],
                    "brand": alt["brand"],
                    "price_range_idr": alt["price_range_idr"],
                    "total_score": alt["total_score"],
                }
                for alt in ranked_results
                if alt["product_id"] != item["product_id"]
                and alt["category"].lower() == item["category"].lower()
                and alt["brand"].lower() != item["brand"].lower()
            ][:2]
            item["alternatives"] = alts

        note = None
        if not limited_results:
            note = (
                "No eligible products matched the selected filters with sufficient ingredient data."
            )
        elif excluded_insufficient:
            note = (
                f"{len(excluded_insufficient)} candidate product(s) were excluded from numeric ranking due to insufficient data or routine duplication."
            )

        catalog_coverage = {
            "total_eligible_candidates": len(ranked_results),
            "excluded_count": len(excluded_insufficient),
            "brands_represented": len({r["brand"] for r in ranked_results}),
            "categories_represented": len({r["category"] for r in ranked_results}),
        }

        run = ProductRecommendationRun(
            user_id=user_id,
            skin_profile_id=profile.id,
            algorithm_version=self.ALGORITHM_VERSION,
            status="completed",
            filters_json={
                **filters,
                "excluded_insufficient_count": len(excluded_insufficient),
                "catalog_coverage": catalog_coverage,
            },
            results_json=limited_results,
            missing_profile_or_data_note=note,
        )
        self.db.add(run)
        self.db.commit()
        self.db.refresh(run)
        payload = self.serialize_run(run)
        payload["excluded_insufficient"] = excluded_insufficient
        payload["catalog_coverage"] = catalog_coverage
        return payload

    def _score_product(
        self,
        product: Product,
        prod_ings: List[ProductIngredient],
        profile: SkinProfile,
        ingredient_map: Dict[str, Ingredient],
        inci_map: Dict[str, Ingredient],
        active_product_ids: Optional[set] = None,
        active_categories: Optional[set] = None,
    ) -> Dict[str, Any]:
        resolved_records: List[Tuple[ProductIngredient, Optional[Ingredient], List[str], str]] = []
        all_categories: List[str] = []
        verified_count = 0

        for pi in prod_ings:
            ing = ingredient_map.get(pi.ingredient_id) if pi.ingredient_id else None
            norm_inci = normalize_inci_name(pi.normalized_inci_name or pi.raw_ocr_text)
            if not ing and norm_inci in inci_map:
                ing = inci_map[norm_inci]
            if ing:
                verified_count += 1
                cats = classify_multi_categories(
                    inci_name=ing.inci_name,
                    cosmetic_function=ing.cosmetic_function or "",
                )
            else:
                cats = classify_multi_categories(inci_name=norm_inci)
            all_categories.extend(cats)
            resolved_records.append((pi, ing, cats, norm_inci))

        category_set = set(all_categories)
        primary_type = (profile.primary_skin_type or "normal").strip().lower()
        concerns = [str(c).strip().lower() for c in (profile.main_concerns_json or [])]
        goals = [str(g).strip().lower() for g in (profile.skincare_goals_json or [])]
        profile_cautions = [str(c).strip().lower() for c in (profile.ingredient_cautions_json or [])]
        secondary_chars = [str(s).strip().lower() for s in (profile.secondary_characteristics_json or [])]

        # 1. Skin Profile Relevance (0-25)
        type_pref = SKIN_TYPE_PREFERENCES.get(primary_type, SKIN_TYPE_PREFERENCES["normal"])
        preferred_cats = set(type_pref["preferred"])
        matched_type_cats = sorted(category_set.intersection(preferred_cats))
        skin_profile_score = min(25, 10 + len(matched_type_cats) * 5) if matched_type_cats else 8

        # 2. Concern Relevance (0-25)
        target_concern_cats: set[str] = set()
        for concern in concerns:
            for key, mapped_cats in CONCERN_CATEGORY_MAP.items():
                if key in concern or concern in key:
                    target_concern_cats.update(mapped_cats)
        if not target_concern_cats:
            concern_score = 15
            matched_concern_cats: List[str] = []
        else:
            matched_concern_cats = sorted(category_set.intersection(target_concern_cats))
            ratio = len(matched_concern_cats) / max(1, min(len(target_concern_cats), 4))
            concern_score = min(25, round(8 + 17 * min(1.0, ratio)))

        # 3. Goal Relevance (0-20)
        target_goal_cats: set[str] = set()
        for goal in goals:
            for key, mapped_cats in GOAL_CATEGORY_MAP.items():
                if key in goal or goal in key:
                    target_goal_cats.update(mapped_cats)
        if not target_goal_cats:
            goal_score = 12
            matched_goal_cats: List[str] = []
        else:
            matched_goal_cats = sorted(category_set.intersection(target_goal_cats))
            ratio = len(matched_goal_cats) / max(1, min(len(target_goal_cats), 3))
            goal_score = min(20, round(6 + 14 * min(1.0, ratio)))

        # 4. Ingredient Suitability (0-15)
        active_support_cats = {
            "Humectants",
            "Emollients",
            "Occlusives",
            "Antioxidants",
            "Exfoliants",
            "Skin-conditioning agents",
            "Skin-soothing agents",
            "UV filters",
        }
        beneficial_matches = sorted(category_set.intersection(active_support_cats))
        suitability_score = min(15, 5 + len(beneficial_matches) * 3)

        # 5. Sensitivity Caution (0-10) & Mandatory Caution Surfacing
        cautions: List[str] = []
        high_sensitivity = (
            primary_type == "sensitive"
            or any("sensitiv" in s or "reactive" in s for s in secondary_chars)
            or any("fragrance" in c or "alcohol" in c or "acid" in c for c in profile_cautions)
        )
        deduction = 0
        for _, ing, cats, norm_inci in resolved_records:
            if norm_inci in CAUTION_INCI_TOKENS:
                msg = CAUTION_INCI_TOKENS[norm_inci]
                if msg not in cautions:
                    cautions.append(msg)
                if norm_inci in {"PARFUM", "FRAGRANCE", "ALCOHOL DENAT."}:
                    deduction += 4 if high_sensitivity else 2
                elif high_sensitivity:
                    deduction += 2
            elif "Fragrances" in cats:
                msg = "Contains fragrance component; patch test if your skin is reactive."
                if msg not in cautions:
                    cautions.append(msg)
                deduction += 4 if high_sensitivity else 2

        for pc in profile_cautions:
            for _, ing, _, norm_inci in resolved_records:
                common = (ing.common_name.lower() if ing else "")
                if pc and (pc in norm_inci.lower() or (common and pc in common)):
                    msg = f"Matches your profile caution ({pc}): contains {ing.inci_name if ing else norm_inci}."
                    if msg not in cautions:
                        cautions.append(msg)
                    deduction += 3

        sensitivity_score = max(0, 10 - min(10, deduction))

        # 6. Data Completeness (0-5)
        coverage = verified_count / max(1, len(prod_ings))
        status_bonus = 1 if product.record_status == "VERIFIED" else 0
        completeness_score = min(5, round(coverage * 4) + status_bonus)

        total_score = (
            skin_profile_score
            + concern_score
            + goal_score
            + suitability_score
            + sensitivity_score
            + completeness_score
        )

        matched_ingredients = [
            {
                "ingredient_id": ing.ingredient_id if ing else None,
                "inci_name": ing.inci_name if ing else norm_inci,
                "common_name": ing.common_name if ing else norm_inci.title(),
                "categories": cats,
            }
            for _, ing, cats, norm_inci in resolved_records
            if ing is not None and norm_inci != "AQUA"
        ][:6]

        why_recommended: List[str] = []
        if matched_type_cats:
            why_recommended.append(
                f"Aligns with your {primary_type} skin profile via {', '.join(matched_type_cats[:3])}."
            )
        if matched_concern_cats:
            why_recommended.append(
                f"Addresses recorded concerns using {', '.join(matched_concern_cats[:3])}."
            )
        if matched_goal_cats:
            why_recommended.append(
                f"Supports your skincare goals with {', '.join(matched_goal_cats[:3])}."
            )
        if not why_recommended:
            why_recommended.append(
                "Provides general formulation support based on available verified ingredients."
            )

        norm_incis = [norm_inci for _, _, _, norm_inci in resolved_records]
        interactions = evaluate_formula_interactions(norm_incis, skin_profile=profile)
        for ix in interactions:
            if ix["classification"] != "supported_synergy" and ix["summary"] not in cautions:
                cautions.append(ix["summary"])

        routine_overlap_note = None
        prod_cat = (product.normalized_category or product.category or "").lower()
        if active_product_ids and product.id in active_product_ids:
            routine_overlap_note = "Already included in your active skincare routine."
        elif active_categories and prod_cat in active_categories:
            routine_overlap_note = f"You already have an active '{product.normalized_category or product.category}' step in your routine."

        return {
            "product_id": product.id,
            "product_slug": product.slug,
            "product_name": product.name,
            "brand": product.brand,
            "category": product.normalized_category or product.category,
            "record_status": product.record_status,
            "verification_state": product.verification_state,
            "bpom_registration_number": product.bpom_registration_number,
            "size_volume": product.size_volume,
            "price_amount": product.price_amount,
            "currency": product.currency,
            "price_range_idr": product.price_range_idr,
            "completeness_score": product.completeness_score,
            "eligibility_status": "eligible",
            "total_score": total_score,
            "max_score": 100,
            "score_breakdown": {
                "skin_profile_relevance": {"score": skin_profile_score, "max": 25},
                "concern_relevance": {"score": concern_score, "max": 25},
                "goal_relevance": {"score": goal_score, "max": 20},
                "ingredient_suitability": {"score": suitability_score, "max": 15},
                "sensitivity_caution": {"score": sensitivity_score, "max": 10},
                "data_completeness": {"score": completeness_score, "max": 5},
            },
            "matched_ingredients": matched_ingredients,
            "why_recommended": why_recommended,
            "cautions": cautions,
            "routine_overlap_note": routine_overlap_note,
            "ingredient_coverage": {
                "verified_count": verified_count,
                "total_tokens": len(prod_ings),
            },
            "disclaimer": (
                "Cosmetic suitability ranking based on your Skin Profile and available ingredient data — "
                "not a clinical prescription or guaranteed outcome."
            ),
        }

    def serialize_run(self, run: ProductRecommendationRun) -> Dict[str, Any]:
        return {
            "id": run.id,
            "user_id": run.user_id,
            "skin_profile_id": run.skin_profile_id,
            "algorithm_version": run.algorithm_version,
            "status": run.status,
            "filters": run.filters_json,
            "results": run.results_json,
            "missing_profile_or_data_note": run.missing_profile_or_data_note,
            "created_at": run.created_at.isoformat() if run.created_at else None,
        }
