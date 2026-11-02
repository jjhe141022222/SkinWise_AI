"""
SkinWise AI - Multiple Image Scanning & Text Stitcher (Feature 5)
Menggabungkan hasil pemindaian beberapa foto dari satu kemasan produk (misal: botol melengkung):
- Mengurutkan bahan berdasarkan posisi foto (Foto 1: Bagian Awal, Foto 2: Tengah, Foto 3: Akhir)
- Mendeteksi teks tumpang tindih (overlapping text detection)
- Menghapus duplikasi yang benar-benar teridentifikasi pada area irisan
- Menghindari hilangnya ingredients saat penggabungan
"""

from difflib import SequenceMatcher

class MultiImageStitcher:
    def __init__(self):
        pass

    def calculate_similarity(self, a: str, b: str) -> float:
        return SequenceMatcher(None, a.lower().strip(), b.lower().strip()).ratio()

    def find_overlap_window(self, list_a: list, list_b: list, max_window: int = 5) -> int:
        """
        Mencari ukuran jendela overlap (irisan) antara ekor list_a dan kepala list_b.
        Contoh:
        List A berakhir dengan: ['Sodium Hyaluronate', 'Allantoin', 'Disodium EDTA']
        List B diawali dengan:  ['Allantoin', 'Disodium EDTA', 'Phenoxyethanol']
        Ukuran irisan yang cocok = 2
        """
        best_overlap = 0
        window_size = min(len(list_a), len(list_b), max_window)

        for k in range(window_size, 0, -1):
            tail_a = list_a[-k:]
            head_b = list_b[:k]

            match_count = 0
            for item_a, item_b in zip(tail_a, head_b):
                text_a = item_a.get("raw_extracted", "") if isinstance(item_a, dict) else str(item_a)
                text_b = item_b.get("raw_extracted", "") if isinstance(item_b, dict) else str(item_b)
                if self.calculate_similarity(text_a, text_b) >= 0.82:
                    match_count += 1

            if match_count == k:
                return k

        return best_overlap

    def _normalize_batch(self, batch):
        if isinstance(batch, str):
            # Split comma or newline
            import re
            tokens = [t.strip() for t in re.split(r'[,;\n]+', batch) if t.strip()]
            return tokens
        elif isinstance(batch, list):
            res = []
            for item in batch:
                if isinstance(item, str) and ',' in item:
                    res.extend([t.strip() for t in item.split(',') if t.strip()])
                else:
                    res.append(item)
            return res
        return []

    def stitch_multi_photo_ingredients(self, photo_batches: list) -> dict:
        """
        Menggabungkan daftar bahan dari beberapa foto kemasan secara berurutan:
        photo_batches: list of lists/strings of ingredients dari Foto 1, Foto 2, dst.
        """
        normalized_batches = [self._normalize_batch(b) for b in photo_batches if b]
        if not normalized_batches:
            return {"stitched_ingredients": [], "total_photos": 0, "overlaps_detected": 0}

        stitched = list(normalized_batches[0])
        total_overlaps = 0
        photo_stitch_log = [f"Foto 1: Menambahkan {len(normalized_batches[0])} bahan awal."]

        for i in range(1, len(normalized_batches)):
            current_batch = normalized_batches[i]
            overlap_k = self.find_overlap_window(stitched, current_batch)

            if overlap_k > 0:
                total_overlaps += overlap_k
                added_items = current_batch[overlap_k:]
                stitched.extend(added_items)
                photo_stitch_log.append(
                    f"Foto {i+1}: Terdeteksi {overlap_k} bahan tumpang tindih dengan foto sebelumnya. "
                    f"Menyambungkan {len(added_items)} bahan baru tanpa duplikasi."
                )
            else:
                stitched.extend(current_batch)
                photo_stitch_log.append(
                    f"Foto {i+1}: Tidak ada irisan overlap yang terdeteksi. Menambahkan {len(current_batch)} bahan sambungan."
                )

        # Perbarui indeks urutan bahan gabungan
        for idx, item in enumerate(stitched):
            if isinstance(item, dict):
                item["index"] = idx + 1

        return {
            "total_photos": len(photo_batches),
            "total_final_ingredients": len(stitched),
            "overlaps_removed": total_overlaps,
            "stitch_log": photo_stitch_log,
            "stitched_ingredients": stitched
        }
