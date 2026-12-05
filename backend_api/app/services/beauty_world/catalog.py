from dataclasses import dataclass
from typing import Dict, List, Optional, Tuple


AVATAR_OPTIONS: Dict[str, List[str]] = {
    "face_shape": ["oval", "round", "heart", "diamond", "square"],
    "skin_tone": ["porcelain", "ivory", "warm_beige", "golden_tan", "deep_cocoa"],
    "eye_style": ["almond", "doe", "cat", "sparkling", "calm"],
    "eyebrow_style": ["natural_arch", "soft_straight", "feathered", "defined"],
    "mouth_expression": ["soft_smile", "cheerful", "gentle_grin", "neutral"],
    "hairstyle": ["silky_bob", "long_waves", "high_bun", "ponytail", "curly_puff", "layered_lob"],
    "hair_color": ["midnight_black", "espresso", "chestnut", "rose_brown", "lavender_mist", "honey_blonde"],
    "top": ["silk_camisole", "cozy_cardigan", "minimal_tee", "satin_blouse"],
    "dress": ["none", "rose_slip_dress", "lavender_wrap_dress"],
    "shoes": ["ballet_flats", "plush_slippers", "minimal_sneakers", "block_heels"],
    "accessory": ["none", "pearl_studs", "rose_ribbon", "serum_charm"],
    "glasses": ["none", "thin_gold", "rose_cat_eye", "clear_round"],
    "headwear": ["none", "spa_headband", "velvet_bow", "lavender_beret"],
    "expression": ["happy", "excited", "relaxed", "curious", "confident", "celebrating"],
    "pose": ["standing", "waving", "thinking", "sitting", "celebrating"],
}

DEFAULT_AVATAR_APPEARANCE: Dict[str, str] = {
    "face_shape": "oval",
    "skin_tone": "warm_beige",
    "eye_style": "almond",
    "eyebrow_style": "natural_arch",
    "mouth_expression": "soft_smile",
    "hairstyle": "long_waves",
    "hair_color": "espresso",
}

DEFAULT_AVATAR_FASHION: Dict[str, str] = {
    "top": "cozy_cardigan",
    "dress": "none",
    "shoes": "plush_slippers",
    "accessory": "pearl_studs",
    "glasses": "none",
    "headwear": "spa_headband",
}

ROOM_THEMES: Dict[str, Dict[str, object]] = {
    "dark_cherry_boudoir": {
        "label": "Dark Cherry Boudoir",
        "color_variants": ["rose_velvet", "plum_silk", "lavender_glow"],
        "unlock_level": 1,
    },
    "rose_garden_studio": {
        "label": "Rose Garden Studio",
        "color_variants": ["soft_pink", "dusty_rose"],
        "unlock_level": 2,
    },
    "lavender_sanctuary": {
        "label": "Lavender Sanctuary",
        "color_variants": ["soft_lavender", "twilight_berry"],
        "unlock_level": 3,
    },
    "midnight_vanity": {
        "label": "Midnight Vanity Lounge",
        "color_variants": ["deep_plum", "berry_sparkle"],
        "unlock_level": 4,
    },
}

ALLOWED_DECORATIONS: Dict[str, Dict[str, object]] = {
    "vanity_mirror": {"zone": "vanity", "label": "Illuminated Vanity Mirror", "unlock_level": 1},
    "serum_organizer": {"zone": "vanity", "label": "Rose Glass Serum Tray", "unlock_level": 1},
    "potted_monstera": {"zone": "decoration", "label": "Soft Potted Plant", "unlock_level": 1},
    "ambient_lamp": {"zone": "decoration", "label": "Warm Rose Table Lamp", "unlock_level": 1},
    "plush_rug": {"zone": "decoration", "label": "Plush Lavender Rug", "unlock_level": 2},
    "peony_vase": {"zone": "decoration", "label": "Peony Flower Vase", "unlock_level": 2},
    "crystal_diffuser": {"zone": "decoration", "label": "Aroma Diffuser", "unlock_level": 3},
    "starry_garland": {"zone": "decoration", "label": "Sparkle Wall Garland", "unlock_level": 4},
}

DEFAULT_ROOM_LAYOUT: Dict[str, object] = {
    "zones": {
        "vanity": ["vanity_mirror", "serum_organizer"],
        "decoration": ["potted_monstera", "ambient_lamp"],
    },
    "featured_shelf_limit": 6,
}


@dataclass(frozen=True)
class XpRule:
    action_type: str
    xp: int
    one_time: bool = False
    daily_limit: Optional[int] = None
    weekly_limit: Optional[int] = None
    description: str = ""


XP_RULES: Dict[str, XpRule] = {
    "initial_skin_assessment": XpRule(
        action_type="initial_skin_assessment",
        xp=100,
        one_time=True,
        description="Complete initial Skin Assessment",
    ),
    "skin_diary_entry": XpRule(
        action_type="skin_diary_entry",
        xp=20,
        daily_limit=2,
        description="Log a Skin Diary / Progress entry",
    ),
    "ingredient_learning": XpRule(
        action_type="ingredient_learning",
        xp=20,
        daily_limit=5,
        description="Complete an Ingredient Intelligence learning activity",
    ),
    "routine_checklist": XpRule(
        action_type="routine_checklist",
        xp=15,
        daily_limit=2,
        description="Complete AM or PM Routine Checklist",
    ),
    "beauty_quest": XpRule(
        action_type="beauty_quest",
        xp=50,
        description="Complete a Lumi Beauty Quest mission",
    ),
    "weekly_goal": XpRule(
        action_type="weekly_goal",
        xp=75,
        weekly_limit=1,
        description="Complete a Weekly Routine Goal",
    ),
}

FORBIDDEN_REWARD_ACTIONS = {
    "product_purchase",
    "excessive_usage",
    "facial_photo_upload",
}

LEVEL_THRESHOLDS: List[Tuple[int, int, str]] = [
    (1, 0, "Beauty Beginner"),
    (2, 100, "Skin Explorer"),
    (3, 250, "Beauty Enthusiast"),
    (4, 450, "Routine Star"),
    (5, 700, "Beauty Expert"),
    (6, 1000, "Beauty Icon"),
]

COLLECTION_CATALOG: List[Dict[str, object]] = [
    {"item_key": "cozy_cardigan", "category": "outfits", "label": "Cozy Rose Cardigan", "unlock_level": 1},
    {"item_key": "spa_headband", "category": "accessories", "label": "Soft Pink Spa Headband", "unlock_level": 1},
    {"item_key": "vanity_mirror", "category": "room_decorations", "label": "Illuminated Vanity Mirror", "unlock_level": 1},
    {"item_key": "dark_cherry_boudoir", "category": "room_themes", "label": "Dark Cherry Boudoir", "unlock_level": 1},
    {"item_key": "rose_slip_dress", "category": "outfits", "label": "Rose Slip Dress", "unlock_level": 2},
    {"item_key": "plush_rug", "category": "room_decorations", "label": "Plush Lavender Rug", "unlock_level": 2},
    {"item_key": "rose_garden_studio", "category": "room_themes", "label": "Rose Garden Studio", "unlock_level": 2},
    {"item_key": "lavender_beret", "category": "accessories", "label": "Lavender Beret", "unlock_level": 3},
    {"item_key": "lavender_sanctuary", "category": "room_themes", "label": "Lavender Sanctuary", "unlock_level": 3},
    {"item_key": "serum_charm", "category": "accessories", "label": "Lumi Serum Charm", "unlock_level": 4},
    {"item_key": "midnight_vanity", "category": "room_themes", "label": "Midnight Vanity Lounge", "unlock_level": 4},
    {"item_key": "lavender_wrap_dress", "category": "outfits", "label": "Lavender Wrap Dress", "unlock_level": 5},
]

ACHIEVEMENTS_CATALOG: List[Dict[str, object]] = [
    {
        "achievement_key": "skin_explorer_first_assessment",
        "category": "Skin Explorer",
        "title": "Skin Explorer",
        "description": "Completed your initial Skin Assessment.",
        "trigger_action": "initial_skin_assessment",
        "min_count": 1,
    },
    {
        "achievement_key": "ingredient_learner_first",
        "category": "Ingredient Learner",
        "title": "Ingredient Scholar",
        "description": "Completed an Ingredient Intelligence learning activity.",
        "trigger_action": "ingredient_learning",
        "min_count": 1,
    },
    {
        "achievement_key": "routine_consistency_starter",
        "category": "Routine Consistency",
        "title": "Routine Starter",
        "description": "Completed 3 mindful routine checklists.",
        "trigger_action": "routine_checklist",
        "min_count": 3,
    },
    {
        "achievement_key": "beauty_quest_challenger",
        "category": "Beauty Quest",
        "title": "Quest Challenger",
        "description": "Completed a Lumi Beauty Quest mission.",
        "trigger_action": "beauty_quest",
        "min_count": 1,
    },
    {
        "achievement_key": "personal_progress_keeper",
        "category": "Personal Progress",
        "title": "Journal Keeper",
        "description": "Logged 2 Skin Diary progress entries.",
        "trigger_action": "skin_diary_entry",
        "min_count": 2,
    },
]


def compute_level_info(total_xp: int) -> Tuple[int, str, Optional[int]]:
    current_level, current_title = LEVEL_THRESHOLDS[0][0], LEVEL_THRESHOLDS[0][2]
    next_xp: Optional[int] = None
    for idx, (lvl, threshold, title) in enumerate(LEVEL_THRESHOLDS):
        if total_xp >= threshold:
            current_level = lvl
            current_title = title
            next_xp = LEVEL_THRESHOLDS[idx + 1][1] if idx + 1 < len(LEVEL_THRESHOLDS) else None
    return current_level, current_title, next_xp
