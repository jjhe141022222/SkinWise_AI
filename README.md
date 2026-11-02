# SkinWise AI - AI-Powered Cosmetic Ingredient & Formulation Intelligence Platform

> *"Understand Your Skincare Before You Apply."*

Platform intelijensi kosmetik dan analisis formulasi perawatan kulit modern berbasis sains dermatologi, regulasi **European Commission CosIng**, **PubChem**, dan **Cosmetic Ingredient Review (CIR)**.

SkinWise AI bukan sekadar *ingredient checker* biasa. Sistem ini menganalisis arsitektur formulasi secara holistik, mengevaluasi keseimbangan **HEO (Humectant, Emollient, Occlusive)**, mendeteksi sinergi aktif serta risiko konflik, dan menghitung persentase kecocokan ilmiah produk apa pun dengan profil kulit personal Anda.

---

## 🎨 Karakteristik & Desain

- **Gaya Desain:** Modern, minimalis, elegan, dan premium (Dermatology Laboratory & Clean Beauty).
- **Palet Warna Utama:** Sage Green (`#52796F`), Soft Mint (`#84A98C`), Soft Beige (`#F4F1DE`), Ivory (`#FAF8F5`), Putih (`#FFFFFF`), dan Charcoal (`#1E2528`).
- **Universal Skincare Support:** Mendukung produk skincare apa pun di dunia (kemasan foto, OCR scan, atau tempel teks INCI bebas dari BPOM, Sephora, atau botol fisik).
- **Interaksi Pengguna Nyata:**
  1. Pengguna membuka website SkinWise AI.
  2. Memilih **Scan Skincare** (unggah foto atau tempel teks komposisi).
  3. Sistem mengekstrak bahan INCI dengan disclaimer ketidakpastian OCR.
  4. Pengguna mengonfirmasi & mengedit daftar tag bahan di editor interaktif.
  5. Menjalankan analisis dengan animasi klinis progresif.
  6. Menerima **Laporan Formulasi AI** (HEO Matrix, Tabel INCI 10-Field, Sinergi & Konflik, Kecocokan Profil, Panduan Layering).
  7. Menghubungkan dengan Skin Profile atau menyimpan ke Koleksi Saya.

---

## 🚀 Cara Menjalankan Project

Aplikasi ini menggunakan arsitektur web modern tanpa dependensi berat (Zero Heavy Build Setup), berjalan langsung di peramban:

### Opsi 1: Menggunakan Ruby (Bawaan macOS / Linux)
```bash
# Jalankan server lokal di port 3000
ruby -run -e httpd . -p 3000
```

### Opsi 2: Menggunakan Python 3
```bash
python3 -m http.server 3000
```

### Opsi 3: Menggunakan Node.js / npx
```bash
npx serve -l 3000 .
```

Buka peramban (browser) di alamat:
👉 **`http://localhost:3000`**

---

## 📦 Instalasi Dependencies (Opsional Backend Cloud)

Aplikasi frontend berjalan secara mandiri (client-side ES6 modular). Jika Anda ingin mengaktifkan backend Python REST API untuk koneksi live ke Google Cloud Vision dan Gemini LLM API:

```bash
# Buat virtual environment (opsional)
python3 -m venv venv
source venv/bin/activate

# Jalankan server backend terpadu
python3 -m backend.server
```

---

## 🔑 Environment Variables (`.env`)

Buat berkas `.env` di direktori utama jika ingin mengaktifkan layanan cloud pihak ketiga:

```env
# Port Server Lokal
PORT=3000

# Google Cloud Vision OCR API (Opsional untuk pemindaian foto kemasan langsung via cloud)
GOOGLE_CLOUD_VISION_API_KEY=your_google_cloud_vision_api_key_here

# LLM Cloud API (Opsional untuk sintesis AI Gemini / OpenAI)
GEMINI_API_KEY=your_gemini_api_key_here
OPENAI_API_KEY=your_openai_api_key_here

# Supabase / PostgreSQL Database (Opsional untuk sinkronisasi cloud antar-perangkat)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

*Catatan:* Jika API key tidak diisi, sistem otomatis beroperasi dalam **Deterministic Clinical Engine Mode**, menjalankan seluruh logika dermatologi, evaluasi HEO, pencocokan profil, dan pencarian basis data secara lokal tanpa error.

---

## 📊 Database Schema (`ingredients.js`)

Setiap bahan dalam basis data SkinWise AI terstruktur dengan 10 atribut klinis wajib:

| Nama Field | Tipe Data | Deskripsi Ilmiah | Contoh Nilai |
|---|---|---|---|
| `ingredient_id` | `String` | Identifier unik slug format URL | `"niacinamide"`, `"ceramide_np"` |
| `inci_name` | `String` | Nama baku International Nomenclature of Cosmetic Ingredients (INCI) | `"NIACINAMIDE"`, `"SALICYLIC ACID"` |
| `common_name` | `String` | Nama umum yang ramah pengguna awam | `"Vitamin B3 (Nicotinamide)"` |
| `ingredient_category` | `String` | Kategori fungsional formulasi | `"Skin Barrier Restorative"`, `"Chemical Exfoliant"` |
| `cosmetic_function` | `String` | Fungsi kosmetik resmi terdaftar di database CosIng Uni Eropa | `"Skin conditioning, Smoothing, Sebum regulating"` |
| `benefits` | `String` | Manfaat klinis terobservasi pada jaringan kulit | `"Mengurangi sebum berlebih, mencerahkan noda jerawat"` |
| `mechanism_of_action` | `String` | Mekanisme biologis di stratum corneum / melanosit | `"Menghambat transfer melanosom ke keratinosit"` |
| `potential_concerns` | `String` | Hal yang perlu diperhatikan (alergen, komedogenik, iritasi) | `"Flushing kemerahan pada konsentrasi > 10% di pH rendah"` |
| `evidence_level` | `String` | Tingkat kekuatan bukti ilmiah dermatologi (Level 1 s.d 4) | `"Level 1: Sangat Kuat (Meta-Analisis & Uji Klinis)"` |
| `references` | `Array[Object]` | Rujukan sumber tepercaya (CosIng, PubChem, CIR, Jurnal) | `[{ title: "EU CosIng", ref: "Ref No. 35596" }, ...]` |

### Klasifikasi Evidence Levels:
- **Level 1:** Sangat Kuat (Meta-Analisis & Double-Blind Randomized Controlled Trials pada manusia).
- **Level 2:** Kuat (Uji klinis terpublikasi di jurnal dermatologi terindeks).
- **Level 3:** Sedang (Uji in-vitro dan ex-vivo kultur sel laboratorium).
- **Level 4:** Terbatas / Bukti Awal (Penggunaan empiris kosmetik & studi pendahuluan).

---

## 🔗 Cara Menghubungkan API AI dan OCR

### 1. Google Cloud Vision OCR API
1. Buka [Google Cloud Console](https://console.cloud.google.com/).
2. Buat proyek baru dan aktifkan **Cloud Vision API**.
3. Buat API Key di menu *Credentials*.
4. Salin kunci API ke berkas `.env`:
   ```env
   GOOGLE_CLOUD_VISION_API_KEY=AIzaSy...
   ```
5. Endpoint `/api/ocr` di `backend/ocr_service.py` otomatis memproses gambar base64 kemasan fisik dan mengekstrak blok teks INCI.

### 2. Google Gemini LLM API
1. Dapatkan kunci API di [Google AI Studio](https://aistudio.google.com/).
2. Tambahkan ke `.env`:
   ```env
   GEMINI_API_KEY=AIzaSy...
   ```
3. Modul `backend/llm_service.py` akan mengarahkan sintesis formulasi ke model Gemini 1.5 Pro / Flash untuk narasi personalisasi mendalam.

---

## 🛡️ Pedoman Perilaku AI (AI Behavioral Guidelines)

SkinWise AI bertindak sebagai **Cosmetic Ingredient Analysis Assistant** yang mematuhi standar etika klinis:
1. **Bahasa Indonesia Mudah Dipahami:** Menggunakan bahasa awam yang ramah tanpa menghilangkan esensi ilmiah.
2. **Nama INCI Asli:** Selalu mempertahankan istilah baku INCI (*Niacinamide*, *Centella Asiatica*, *Tocopherol*).
3. **Ketidakpastian OCR:** Menjelaskan secara transparan bahwa lekukan botol dan pencahayaan foto dapat mempengaruhi pembacaan teks.
4. **The 1% Rule:** Tidak menyimpulkan konsentrasi eksak semata-mata dari nomor urut bahan (bahan berkadar <= 1% dapat ditulis dalam urutan bebas).
5. **Bahan Baku vs Produk Jadi:** Membedakan potensi bahan mentah dengan performa produk akhir yang ditentukan oleh pH dan sistem pembawa (*vehicle*).
6. **Batas Klinis:** Tidak mendiagnosis penyakit kulit, tidak memberikan klaim medis tanpa bukti, dan tidak mengklaim produk pasti 100% cocok untuk semua orang.

---

## 📁 Struktur Berkas

```
/Users/jhessen/AI/
├── index.html              # Antarmuka SkinWise AI (HTML5 Semantic, Clean Beauty Lab)
├── css/
│   ├── main.css            # Desain sistem palet Sage Green, Ivory, Soft Beige & Charcoal
│   ├── components.css      # Scanner dropzone, HEO gauge, tabel INCI, modal dossier medis
│   └── responsive.css      # Penyesuaian responsif smartphone, tablet, & desktop
├── js/
│   ├── data/
│   │   ├── ingredients.js  # Database 10-field schema INCI, CosIng, PubChem, & Evidence Levels
│   │   ├── products.js     # Arsip produk populer untuk pengujian instan
│   │   └── interactions.js # Matriks sinergi formulasi, aturan konflik, & panduan layering
│   ├── analyzer.js         # Engine intelijensi formulasi, kalkulasi HEO, & kecocokan profil
│   ├── profile.js          # Pengelola profil kulit pengguna & persona preset
│   ├── comparator.js       # Evaluasi komparatif 2 produk berdampingan
│   ├── encyclopedia.js     # Kamus bahan interaktif & modal dossier medis klinis
│   ├── assistant.js        # Konsultan AI kosmetik berpedoman pada 13 aturan perilaku
│   ├── collection.js       # Manajemen penyimpanan produk favorit ke LocalStorage
│   └── app.js              # Pengendali utama antarmuka & alur pemindaian
├── backend/                # Adapter opsional REST API (OCR Vision & Gemini LLM)
├── .env.example            # Template variabel lingkungan
└── README.md
```

---

## 📄 Lisensi & Disclaimer
Proyek ini dikembangkan untuk tujuan edukasi dermatologi dan inteligensi formulasi kosmetik. Selalu lakukan uji tempel (*patch test*) 24 jam sebelum mengaplikasikan produk skincare baru ke seluruh wajah.
