// Matriks Sinergi Formulasi, Interaksi Bahan, dan Peringatan Layering

export const SYNERGY_PAIRS = [
  {
    name: "Golden Trio Penguat Barrier (Trilipid Barrier)",
    ingredients: ["ceramide_np", "squalane", "hyaluronic_acid"],
    benefit: "Meniru rasio lipid alami kulit, memulihkan skin barrier rusak hingga 3x lebih cepat, serta mengunci hidrasi secara optimal.",
    scoreBoost: 15,
    tag: "Perbaikan Barrier Sempurna"
  },
  {
    name: "Duo Anti-Acne & Sebum Control",
    ingredients: ["niacinamide", "zinc_pca"],
    benefit: "Sinergi terbaik untuk menekan produksi kelenjar minyak berlebih, meredakan kemerahan jerawat, dan merapatkan pori.",
    scoreBoost: 12,
    tag: "Pori & Jerawat"
  },
  {
    name: "Super-Antioxidant Shield (Foto-Proteksi Kuat)",
    ingredients: ["ascorbic_acid", "tinosorb_s"],
    benefit: "Vitamin C menangkal radikal bebas dan stres oksidatif yang lolos, sedangkan UV filter menahan radiasi UVA/UVB.",
    scoreBoost: 14,
    tag: "Proteksi Siang Hari Maksimal"
  },
  {
    name: "Duo Penenang Calming & Anti-Inflamasi",
    ingredients: ["centella_asiatica", "panthenol"],
    benefit: "Menenangkan kulit yang terbakar, perih, bruntusan, dan mempercepat regenerasi sel fibroblast kulit baru.",
    scoreBoost: 10,
    tag: "Calming Sensitif"
  },
  {
    name: "Hydra-Plumping Complex",
    ingredients: ["hyaluronic_acid", "glycerin"],
    benefit: "Menarik air dari berbagai kedalaman dermis dan epidermis, menciptakan hidrasi berlapis tahan lama.",
    scoreBoost: 8,
    tag: "Hidrasi Maksimal"
  },
  {
    name: "Gentle Anti-Aging Synergy",
    ingredients: ["bakuchiol", "peptides_complex"],
    benefit: "Merangsang produksi kolagen tanpa memicu pengelupasan atau purging, aman digunakan pagi maupun malam.",
    scoreBoost: 12,
    tag: "Anti-Aging Aman Bumil"
  }
];

export const CONFLICT_PAIRS = [
  {
    id: "retinol_plus_acids",
    ingredients: ["retinol", "glycolic_acid"],
    severity: "Tinggi",
    riskTitle: "Over-Exfoliation & Barrier Rusak",
    riskDescription: "Menggabungkan Retinol dengan AHA berkonsentrasi tinggi pada waktu yang sama memicu iritasi berat, kemerahan, dan pengelupasan berlebih.",
    recommendation: "Gunakan berselang hari (Skin Cycling): Malam 1 untuk Eksfoliasi (AHA/BHA), Malam 2 untuk Retinoid, Malam 3-4 untuk Pemulihan Barrier (Ceramide)."
  },
  {
    id: "retinol_plus_salicylic",
    ingredients: ["retinol", "salicylic_acid"],
    severity: "Sedang-Tinggi",
    riskTitle: "Kekeringan Ekstrem & Hipersensitivitas",
    riskDescription: "BHA membersihkan pori secara intens dan Retinol mempercepat turnover sel, kombinasi keduanya dapat mengikis lipid barrier bila kulit tidak terbiasa.",
    recommendation: "Gunakan Salicylic Acid di pagi hari (selalu ikuti sunscreen), dan simpan Retinol khusus untuk malam hari."
  },
  {
    id: "vit_c_plus_aha",
    ingredients: ["ascorbic_acid", "glycolic_acid"],
    severity: "Sedang",
    riskTitle: "pH Terlalu Asam & Sensasi Terbakar",
    riskDescription: "Keduanya membutuhkan lingkungan pH sangat rendah (< 3.5), melapisinya sekaligus dapat membuat kulit sensitif mengalami sensasi perih terbakar.",
    recommendation: "Gunakan Vitamin C murni di pagi hari sebagai antioksidan, dan gunakan AHA di malam hari 1-2x seminggu."
  },
  {
    id: "benzoyl_plus_retinol",
    ingredients: ["benzoyl_peroxide", "retinol"],
    severity: "Tinggi",
    riskTitle: "Degradasi Aktif & Saling Membatalkan",
    riskDescription: "Benzoyl Peroxide adalah zat pengoksidasi kuat yang dapat menonaktifkan molekul Retinol standar, sekaligus memicu iritasi ganda.",
    recommendation: "Gunakan Benzoyl Peroxide pagi hari sebagai spot treatment, dan gunakan Retinol di malam hari."
  },
  {
    id: "alcohol_with_damaged_barrier",
    ingredients: ["alcohol_denat", "damaged_barrier_flag"],
    severity: "Tinggi",
    riskTitle: "Stinging & Dehidrasi Akut",
    riskDescription: "Drying alcohol pada kulit dengan barrier yang sedang kompromi/perih akan mengikis lapisan lipid pelindung yang tersisa.",
    recommendation: "Hindari produk beralkohol tinggi hingga barrier kembali pulih dengan ceramide & panthenol."
  }
];

// Matriks Panduan Layering / Waktu Penggunaan
export const TIMING_GUIDELINES = {
  morning: {
    recommended: ["Vitamin C", "Niacinamide", "Hyaluronic Acid", "Centella Asiatica", "Sunscreen SPF 30+"],
    cautions: ["Retinol / Retinal (menyebabkan fotosensitivitas)", "AHA konsentrasi tinggi (> 10%)"],
    rule: "Fokus rutinitas pagi: PROTEKSI (Antioksidan + Hidrasi + Tabir Surya Perlindungan UV)."
  },
  night: {
    recommended: ["Retinol / Retinal", "Ceramides", "AHA / BHA", "Peptides", "Moisturizer Tebal"],
    cautions: ["Jangan gabungkan 2 bahan eksfoliasi kuat sekaligus dalam 1 malam"],
    rule: "Fokus rutinitas malam: PERBAIKAN & REGENERASI (Turnover sel + Nutrisi Barrier)."
  }
};
