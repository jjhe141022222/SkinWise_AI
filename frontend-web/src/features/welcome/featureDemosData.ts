export type DemoFeatureId =
  | 'skin-profile'
  | 'product-scanner'
  | 'ingredient-intelligence'
  | 'smart-recommendations'
  | 'skincare-routine'
  | 'skin-analysis'
  | 'lumi-ai'
  | 'lumos-lab'
  | 'bpom-verification';

export interface ShowcaseFeatureItem {
  id: DemoFeatureId;
  name: string;
  badge: string;
  accent: 'aqua' | 'blue' | 'indigo' | 'lavender' | 'lemon';
  description: string;
  previewHighlights: string[];
  demoTitle: string;
  demoDisclaimer: string;
  demoSampleInput: string;
  demoSampleOutput: string[];
}

export const SHOWCASE_FEATURES: ShowcaseFeatureItem[] = [
  {
    id: 'skin-profile',
    name: 'Skin Profile',
    badge: 'DEMO',
    accent: 'aqua',
    description:
      'Petakan tipe kulit, tingkat sensitivitas, dan tujuan perawatanmu agar seluruh rekomendasi SkinWise AI lebih personal.',
    previewHighlights: ['Tipe: Kombinasi', 'Sensitivitas: Sedang', 'Fokus: Skin Barrier'],
    demoTitle: 'Demo Interaktif Skin Profile',
    demoDisclaimer: 'DEMO: Menggunakan data simulasi terpisah dan tidak mengubah data akun.',
    demoSampleInput: 'Profil Simulasi: Kombinasi · Sensitivitas Sedang · Fokus Hidrasi & Pori',
    demoSampleOutput: [
      'Rekomendasi tekstur ringan non-komedogenik (gel / lotion).',
      'Prioritaskan humektan seperti Glycerin & Panthenol sebelum eksfoliasi.',
    ],
  },
  {
    id: 'product-scanner',
    name: 'Product Scanner',
    badge: 'DEMO',
    accent: 'lemon',
    description:
      'Pindai kemasan atau barcode produk skincare untuk membaca daftar komposisi INCI dan menilai kecocokannya dengan kulitmu.',
    previewHighlights: ['OCR Label INCI', 'Scan Barcode', 'Ringkasan Kecocokan'],
    demoTitle: 'Demo Interaktif Product Scanner',
    demoDisclaimer: 'DEMO: Hasil pindaian berikut adalah data contoh, bukan pemindaian kamera live.',
    demoSampleInput: 'Produk Contoh: Gentle Barrier Hydrating Cleanser (Aqua, Glycerin, Ceramide NP, Panthenol)',
    demoSampleOutput: [
      '4 bahan utama teridentifikasi · Bebas alkohol keras & parfum.',
      'Cocok untuk pembersih harian pagi dan malam.',
    ],
  },
  {
    id: 'ingredient-intelligence',
    name: 'Ingredient Intelligence',
    badge: 'DEMO',
    accent: 'indigo',
    description:
      'Pahami fungsi, mekanisme kerja, dan tingkat bukti ilmiah setiap bahan aktif kosmetik dalam bahasa yang mudah dimengerti.',
    previewHighlights: ['Niacinamide (Vit B3)', 'Ceramide NP', 'Salicylic Acid'],
    demoTitle: 'Demo Interaktif Ingredient Intelligence',
    demoDisclaimer: 'DEMO: Ringkasan edukatif contoh dari katalog bahan simulasi.',
    demoSampleInput: 'Bahan Contoh: Niacinamide (Vitamin B3)',
    demoSampleOutput: [
      'Manfaat: Mendukung skin barrier, membantu meratakan warna kulit, dan menyeimbangkan sebum.',
      'Catatan: Umumnya ditoleransi baik pada konsentrasi 2%–5%.',
    ],
  },
  {
    id: 'smart-recommendations',
    name: 'Smart Recommendations',
    badge: 'DEMO',
    accent: 'lavender',
    description:
      'Temukan produk skincare yang disesuaikan dengan profil kulit, anggaran, serta menghindari duplikasi bahan aktif di rutinitasmu.',
    previewHighlights: ['Filter Anggaran', 'Bebas Duplikasi', 'Skor Kecocokan'],
    demoTitle: 'Demo Interaktif Smart Recommendations',
    demoDisclaimer: 'DEMO: Daftar rekomendasi di bawah adalah simulasi lokal.',
    demoSampleInput: 'Filter Simulasi: Moisturizer · Anggaran <= Rp150.000 · Kulit Sensitif',
    demoSampleOutput: [
      'Soothing Ceramide Gel Moisturizer — Fokus barrier, bebas pewangi.',
      'Panthenol Calm Cream — Menenangkan kemerahan ringan.',
    ],
  },
  {
    id: 'skincare-routine',
    name: 'Skincare Routine',
    badge: 'DEMO',
    accent: 'aqua',
    description:
      'Susun jadwal pemakaian pagi (AM) dan malam (PM), cek bentrok bahan aktif, serta catat konsistensi harianmu.',
    previewHighlights: ['Jadwal AM / PM', 'Cek Bentrok Bahan', 'Checklist Harian'],
    demoTitle: 'Demo Interaktif Skincare Routine',
    demoDisclaimer: 'DEMO: Jadwal contoh ini tidak disimpan ke server.',
    demoSampleInput: 'Rutinitas Contoh PM: Gentle Cleanser → Niacinamide Serum → Ceramide Moisturizer',
    demoSampleOutput: [
      'Status Keamanan: Tidak ada konflik bahan aktif terdeteksi.',
      'Urutan lapisan sudah tepat dari tekstur paling ringan ke paling kaya.',
    ],
  },
  {
    id: 'skin-analysis',
    name: 'Skin Analysis',
    badge: 'DEMO',
    accent: 'blue',
    description:
      'Analisis visual kondisi kulit non-diagnostik untuk memantau hidrasi, minyak, dan kemerahan dari waktu ke waktu.',
    previewHighlights: ['Non-Diagnostik', 'Pantau Progres', 'Privasi Terjaga'],
    demoTitle: 'Demo Interaktif Skin Analysis',
    demoDisclaimer: 'DEMO: Nilai berikut adalah simulasi non-diagnostik, bukan hasil pemeriksaan klinis.',
    demoSampleInput: 'Sampel Visual Simulasi: Area pipi & zona-T (pencahayaan merata)',
    demoSampleOutput: [
      'Estimasi Simulasi: Hidrasi cukup baik, kilap ringan di zona-T.',
      'Catatan: Bukan diagnosis medis; konsultasikan keluhan medis ke dokter kulit.',
    ],
  },
  {
    id: 'lumi-ai',
    name: 'Lumi AI',
    badge: 'DEMO',
    accent: 'lemon',
    description:
      'Asisten percakapan cerdas yang siap menjawab pertanyaan umum maupun konsultasi edukatif seputar skincare dalam Bahasa Indonesia & Inggris.',
    previewHighlights: ['Percakapan Natural', 'Bilingual ID / EN', 'Konteks Terjaga'],
    demoTitle: 'Demo Interaktif Lumi AI',
    demoDisclaimer: 'DEMO: Respons contoh lokal tanpa memanggil API LLM eksternal.',
    demoSampleInput: 'Pertanyaan Contoh: "Bolehkah Niacinamide dipakai bersama Hyaluronic Acid?"',
    demoSampleOutput: [
      'Lumi: "Boleh banget! Hyaluronic Acid membantu menarik kelembapan, sementara Niacinamide mendukung skin barrier."',
    ],
  },
  {
    id: 'lumos-lab',
    name: "Lumo's Lab",
    badge: 'DEMO',
    accent: 'lavender',
    description:
      'Ruang eksplorasi interaktif bersama Lumo: Ingredient Detective, Product Comparator, Routine Evaluator, Quiz, dan Myth Buster.',
    previewHighlights: ['Myth Buster', 'Skincare Quiz', 'Product Comparator'],
    demoTitle: "Demo Interaktif Lumo's Lab",
    demoDisclaimer: 'DEMO: Kuis singkat simulasi dari Lumo.',
    demoSampleInput: 'Myth Buster Contoh: "Apakah kulit berminyak tetap butuh moisturizer?"',
    demoSampleOutput: [
      'Fakta: Ya! Kulit berminyak tetap bisa mengalami dehidrasi dan membutuhkan pelembap ringan non-komedogenik.',
    ],
  },
  {
    id: 'bpom-verification',
    name: 'BPOM Verification',
    badge: 'DEMO',
    accent: 'indigo',
    description:
      'Periksa status registrasi kosmetik berdasarkan nomor notifikasi NA, nama produk, atau pendaftar untuk belanja lebih aman.',
    previewHighlights: ['Cek Nomor NA', 'Nama Pendaftar', 'Tautan Resmi BPOM'],
    demoTitle: 'Demo Interaktif BPOM Verification',
    demoDisclaimer: 'DEMO: Data contoh simulasi—bukan hasil verifikasi resmi BPOM secara live.',
    demoSampleInput: 'Nomor Contoh: NA18200100000 (Simulasi)',
    demoSampleOutput: [
      'Format Nomor Valid (NA + 11 digit) · Gunakan fitur live setelah login untuk pencarian dataset & tautan resmi BPOM.',
    ],
  },
];
