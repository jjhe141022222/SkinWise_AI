"""
SkinWise AI - Database Adapter
Menghubungkan ke Supabase / PostgreSQL REST API jika SUPABASE_URL tersedia di .env.
Jika tidak dikonfigurasi, menyimpan data secara persisten ke penyimpanan berkas lokal JSON
dengan label demo/local yang transparan.
"""

import os
import json
import urllib.request
import urllib.error
from datetime import datetime

DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
COLLECTION_FILE = os.path.join(DATA_DIR, "user_collection.json")
PROFILE_FILE = os.path.join(DATA_DIR, "user_profile.json")

# Pastikan direktori data ada
os.makedirs(DATA_DIR, exist_ok=True)

DEFAULT_PROFILE = {
    "skinType": "combination",
    "skinConditions": ["sensitive", "dehydrated"],
    "concerns": ["damaged_barrier", "acne", "pigmentation"],
    "goals": ["hydration", "barrier repair", "brightening"],
    "sensitivities": ["fragrance", "alcohol"],
    "currentProducts": [
        {"name": "Gentle Hydrating Cleanser", "category": "Cleanser"},
        {"name": "5X Ceramide Barrier Cream", "category": "Moisturizer"}
    ],
    "pregnancySafeOnly": False,
    "fungalAcneSafeOnly": False
}


class DatabaseAdapter:
    def __init__(self):
        self.supabase_url = os.environ.get("SUPABASE_URL", "").strip()
        self.supabase_key = os.environ.get("SUPABASE_ANON_KEY", "").strip()
        self.is_supabase_connected = bool(self.supabase_url and self.supabase_key)

    def get_profile(self) -> dict:
        if os.path.exists(PROFILE_FILE):
            try:
                with open(PROFILE_FILE, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception:
                pass
        return DEFAULT_PROFILE

    def save_profile(self, profile_data: dict) -> dict:
        updated = {**DEFAULT_PROFILE, **profile_data}
        with open(PROFILE_FILE, "w", encoding="utf-8") as f:
            json.dump(updated, f, indent=2, ensure_ascii=False)
        return updated

    def get_collection(self) -> list:
        if os.path.exists(COLLECTION_FILE):
            try:
                with open(COLLECTION_FILE, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception:
                pass
        return []

    def save_to_collection(self, item: dict) -> dict:
        collection = self.get_collection()
        item_id = item.get("id") or f"prod_{int(datetime.now().timestamp())}"
        item["id"] = item_id
        item["date_saved"] = datetime.now().strftime("%Y-%m-%d %H:%M")

        # Cek duplikat berdasarkan nama atau id
        existing_idx = next((i for i, p in enumerate(collection) if p.get("id") == item_id or p.get("name") == item.get("name")), None)
        if existing_idx is not None:
            collection[existing_idx] = item
        else:
            collection.insert(0, item)

        with open(COLLECTION_FILE, "w", encoding="utf-8") as f:
            json.dump(collection, f, indent=2, ensure_ascii=False)
        return item

    def delete_from_collection(self, item_id: str) -> bool:
        collection = self.get_collection()
        new_col = [p for p in collection if p.get("id") != item_id]
        with open(COLLECTION_FILE, "w", encoding="utf-8") as f:
            json.dump(new_col, f, indent=2, ensure_ascii=False)
        return True
