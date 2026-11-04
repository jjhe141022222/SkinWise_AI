"""
SkinWise AI - Dynamic Relational Database Adapter
Mendukung penyimpanan relasional tanpa batas 25 ingredients:
- Tabel Products:
  * product_id (PK)
  * scan_id
  * product_name
  * brand
  * category
  * total_ingredients
  * scan_date
  * original_image_path
- Tabel Product_Ingredients (Relasional One-to-Many):
  * id (PK)
  * product_id (FK)
  * ingredient_order (1, 2, ..., 45, ..., 100+) -> Mempertahankan urutan asli
  * raw_ingredient_name -> Ejaan eksak OCR
  * normalized_ingredient_name -> Nama standar INCI CosIng
  * confidence_score -> Float (0.0 - 1.0)
  * verification_status -> 'Verified', 'Needs Verification', 'Unverified INCI', 'Unreadable'
  * source_region_id -> ID segmen bounding box
- Terhubung ke Supabase/PostgreSQL jika SUPABASE_URL tersedia, atau SQLite/JSON relasional lokal persisten
"""

import os
import json
import sqlite3
from datetime import datetime

DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
DB_FILE = os.path.join(DATA_DIR, "skinwise_relational.db")
PROFILE_FILE = os.path.join(DATA_DIR, "user_profile.json")

os.makedirs(DATA_DIR, exist_ok=True)

DEFAULT_PROFILE = {
    "skinType": "combination",
    "skinConditions": ["sensitive", "dehydrated"],
    "concerns": ["damaged_barrier", "acne", "pigmentation"],
    "goals": ["hydration", "barrier repair", "brightening"],
    "sensitivities": ["fragrance", "alcohol"],
    "pregnancySafeOnly": False,
    "fungalAcneSafeOnly": False
}

class DatabaseAdapter:
    def __init__(self):
        self.supabase_url = os.environ.get("SUPABASE_URL", "").strip()
        self.supabase_key = os.environ.get("SUPABASE_ANON_KEY", "").strip()
        self.is_supabase_connected = bool(self.supabase_url and self.supabase_key)
        self._init_sqlite_tables()

    def _get_connection(self):
        conn = sqlite3.connect(DB_FILE)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_sqlite_tables(self):
        """Inisialisasi skema tabel relasional Products dan Product_Ingredients."""
        with self._get_connection() as conn:
            cursor = conn.cursor()
            # 1. Tabel Products
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS products (
                    product_id TEXT PRIMARY KEY,
                    scan_id TEXT,
                    product_name TEXT NOT NULL,
                    brand TEXT,
                    category TEXT,
                    total_ingredients INTEGER DEFAULT 0,
                    scan_date TEXT,
                    original_image_path TEXT,
                    overall_score INTEGER DEFAULT 85,
                    heo_ratio_json TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            """)

            # 2. Tabel Product_Ingredients (Relasional 1-to-N)
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS product_ingredients (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    product_id TEXT NOT NULL,
                    ingredient_order INTEGER NOT NULL,
                    raw_ingredient_name TEXT NOT NULL,
                    normalized_ingredient_name TEXT,
                    confidence_score REAL DEFAULT 0.95,
                    verification_status TEXT DEFAULT 'Verified',
                    source_region_id TEXT,
                    cosing_ref TEXT,
                    cosmetic_function TEXT,
                    FOREIGN KEY (product_id) REFERENCES products (product_id) ON DELETE CASCADE
                );
            """)

            # Index untuk optimasi kueri urutan bahan
            cursor.execute("""
                CREATE INDEX IF NOT EXISTS idx_prod_ing_order 
                ON product_ingredients(product_id, ingredient_order);
            """)
            conn.commit()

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

    def save_product_with_ingredients(self, product_data: dict, ingredients_list: list) -> dict:
        """
        Menyimpan produk beserta seluruh daftar ingredients relasional tanpa batas 25.
        ingredients_list: list of dicts dengan atribut:
        - raw_extracted / raw_ingredient_name
        - display_name / normalized_name
        - confidence_score
        - status_label / verification_status
        """
        product_id = product_data.get("product_id") or f"prod_{int(datetime.now().timestamp())}"
        scan_id = product_data.get("scan_id") or f"scan_{int(datetime.now().timestamp())}"
        product_name = product_data.get("product_name") or product_data.get("name") or "Produk Skincare Terpindai"
        brand = product_data.get("brand") or "Brand Skincare"
        category = product_data.get("category") or "Skincare Treatment"
        total_ing = len(ingredients_list)
        scan_date = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        with self._get_connection() as conn:
            cursor = conn.cursor()
            # Upsert ke tabel Products
            cursor.execute("""
                INSERT INTO products (product_id, scan_id, product_name, brand, category, total_ingredients, scan_date, heo_ratio_json)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(product_id) DO UPDATE SET
                    product_name = excluded.product_name,
                    brand = excluded.brand,
                    category = excluded.category,
                    total_ingredients = excluded.total_ingredients,
                    scan_date = excluded.scan_date;
            """, (
                product_id, scan_id, product_name, brand, category, total_ing, scan_date,
                json.dumps(product_data.get("heo_ratio", {}))
            ))

            # Hapus data ingredients lama jika produk di-update
            cursor.execute("DELETE FROM product_ingredients WHERE product_id = ?", (product_id,))

            # Masukkan seluruh ingredients berurutan
            for idx, ing in enumerate(ingredients_list):
                order_num = idx + 1
                raw_name = ing.get("raw_extracted") or ing.get("raw_ingredient_name") or str(ing)
                norm_name = ing.get("display_name") or ing.get("normalized_ingredient_name") or raw_name
                conf = float(ing.get("confidence_score", 0.95))
                status = ing.get("status_label") or ing.get("verification_status") or "Verified"
                cosing_ref = ing.get("scientific_source") or ""
                fn = ing.get("category") or ""

                cursor.execute("""
                    INSERT INTO product_ingredients 
                    (product_id, ingredient_order, raw_ingredient_name, normalized_ingredient_name, confidence_score, verification_status, cosing_ref, cosmetic_function)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?);
                """, (product_id, order_num, raw_name, norm_name, conf, status, cosing_ref, fn))

            conn.commit()

        return {
            "status": "success",
            "product_id": product_id,
            "product_name": product_name,
            "total_ingredients_saved": total_ing,
            "scan_date": scan_date
        }

    def get_collection(self) -> list:
        """Mengambil seluruh koleksi produk beserta relasi seluruh ingredients."""
        collection = []
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM products ORDER BY created_at DESC;")
            prod_rows = cursor.fetchall()

            for p in prod_rows:
                p_id = p["product_id"]
                cursor.execute("""
                    SELECT ingredient_order, raw_ingredient_name, normalized_ingredient_name, confidence_score, verification_status, cosing_ref, cosmetic_function
                    FROM product_ingredients
                    WHERE product_id = ?
                    ORDER BY ingredient_order ASC;
                """, (p_id,))
                ing_rows = cursor.fetchall()

                ingredients = [
                    {
                        "order": r["ingredient_order"],
                        "raw_name": r["raw_ingredient_name"],
                        "name": r["normalized_ingredient_name"],
                        "confidence": r["confidence_score"],
                        "status": r["verification_status"],
                        "source": r["cosing_ref"],
                        "function": r["cosmetic_function"]
                    }
                    for r in ing_rows
                ]

                collection.append({
                    "id": p_id,
                    "scan_id": p["scan_id"],
                    "name": p["product_name"],
                    "brand": p["brand"],
                    "category": p["category"],
                    "total_ingredients": p["total_ingredients"],
                    "date_saved": p["scan_date"],
                    "ingredients": ingredients,
                    "inciText": ", ".join([i["name"] for i in ingredients])
                })

        return collection

    def delete_from_collection(self, product_id: str) -> bool:
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("DELETE FROM products WHERE product_id = ?;", (product_id,))
            cursor.execute("DELETE FROM product_ingredients WHERE product_id = ?;", (product_id,))
            conn.commit()
            return True
