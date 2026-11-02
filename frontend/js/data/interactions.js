// SkinWise AI - Ingredient Interaction Checker & Routine Science Data
// Berbasis bukti ilmiah modern dan konteks formulasi (Menghindari klaim berlebihan / mitos lama)

export const INTERACTION_KNOWLEDGE_BASE = [
  {
    pairKey: "retinol_plus_acids",
    ingredientA: "Retinol / Retinoid",
    ingredientB: "AHA / BHA (Chemical Exfoliant)",
    severity: "Perlu Kehati-hatian Tinggi (Bukan Mutlak Berbahaya)",
    statusLabel: "Bukan Berbahaya, Tapi Butuh Manajemen Waktu",
    statusType: "caution",
    scientificContext: `
      <strong>Mitos vs Realitas Sains:</strong> Sering diasumsikan bahwa AHA/BHA "menonaktifkan" Retinol karena perbedaan pH. 
      Secara biokimia, enzim seluler yang mengonversi Retinol menjadi Asam Retinoat bekerja optimal pada pH intraseluler netral (~7.0), 
      sehingga pH asam kulit hanya memengaruhi permukaan luar.<br><br>
      <strong>Alasan Klinis Mengapa Tidak Dianjurkan Dipakai Bersamaan:</strong> 
      AHA mengikis desmosom korneosit permukaan dan BHA membersihkan sebum pori, sementara Retinol mempercepat pergantian sel basal. 
      Mengaplikasikan keduanya secara bertumpuk pada malam yang sama secara drastis meningkatkan Transepidermal Water Loss (TEWL), 
      merusak skin barrier, dan memicu dermatitis iritan kontak.
    `,
    recommendation: "Gunakan metode <strong>Skin Cycling</strong>: Malam 1 untuk Eksfoliasi (AHA/BHA), Malam 2 untuk Retinoid, dan Malam 3–4 khusus Pemulihan Barrier (Ceramide & Squalane). Jangan ditumpuk bersamaan dalam 1 sesi malam."
  },
  {
    pairKey: "vit_c_plus_niacinamide",
    ingredientA: "Vitamin C (L-Ascorbic Acid)",
    ingredientB: "Niacinamide (Vitamin B3)",
    severity: "Aman dalam Formulasi Modern",
    statusLabel: "Sangat Aman & Sinergis (Mitos 1960 Telah Terbantahkan)",
    statusType: "safe",
    scientificContext: `
      <strong>Mitos Lawas vs Sains Dermatologi Modern:</strong> Kekhawatiran mencampur Vitamin C dan Niacinamide bermula dari 
      studi tahun 1960-an yang mencampurkan asam askorbat murni dan niasinamida dalam tabung reaksi bersuhu tinggi (>120°C) 
      selama berjam-jam hingga membentuk asam nikotinat yang memicu kemerahan wajah.<br><br>
      <strong>Fakta Klinis Terkini:</strong> Pada suhu ruang dan formulasi kosmetik modern, reaksi ini tidak terjadi secara signifikan. 
      Keduanya justru merupakan kombinasi antioksidan dan pencerah yang saling melengkapi (Vitamin C menghambat sintesis melanin baru, 
      sedangkan Niacinamide menghambat transfer melanosom ke permukaan sel).
    `,
    recommendation: "Dapat digunakan bersamaan. Jika menggunakan L-Ascorbic Acid murni ber-pH sangat rendah (<3.5) dan kulit Anda sangat sensitif, beri jeda waktu 10–15 menit, atau gunakan Vitamin C di pagi hari dan Niacinamide di malam hari."
  },
  {
    pairKey: "benzoyl_peroxide_plus_retinoid",
    ingredientA: "Benzoyl Peroxide (BPO)",
    ingredientB: "Retinol / Retinoid",
    severity: "Tergantung Jenis Retinoid",
    statusLabel: "Potensi Degradasi Oksidatif",
    statusType: "warning",
    scientificContext: `
      <strong>Konteks Kimia Formulasi:</strong> Benzoyl Peroxide adalah zat pengoksidasi kuat (oxidizing agent) yang dapat 
      mendegradasi molekul Retinol dan Tretinoin konvensional, sehingga mengurangi efektivitas retinoid.<br><br>
      <strong>Pengecualian Medis:</strong> Retinoid generasi ketiga seperti <em>Adapalene</em> memiliki cincin adamantil yang sangat 
      stabil terhadap oksidasi, sehingga kombinasi BPO + Adapalene (seperti obat resep Epiduo) justru menjadi kombinasi standar emas yang disetujui FDA.
    `,
    recommendation: "Untuk produk over-the-counter (OTC) yang mengandung Retinol standar: gunakan Benzoyl Peroxide di pagi hari sebagai spot treatment jerawat, dan simpan Retinol khusus untuk malam hari."
  },
  {
    pairKey: "niacinamide_plus_bha",
    ingredientA: "Niacinamide",
    ingredientB: "Salicylic Acid (BHA)",
    severity: "Sangat Sinergis",
    statusLabel: "Kombinasi Emas Pengontrol Pori & Minyak",
    statusType: "safe",
    scientificContext: `
      Kombinasi yang terbukti secara klinis sangat efektif untuk kulit berminyak dan berjerawat. 
      BHA (bersifat larut dalam minyak) menembus dan membersihkan sumbatan sebum di dalam pori-pori, 
      sementara Niacinamide menenangkan inflamasi kemerahan jerawat dan meregulasi kelenjar minyak agar tidak over-produksi.
    `,
    recommendation: "Dapat digunakan bersamaan. Aplikasikan produk BHA terlebih dahulu (yang biasanya bertekstur cair/toner), biarkan meresap 2 menit, lalu lanjutkan dengan serum atau pelembap yang mengandung Niacinamide."
  },
  {
    pairKey: "peptides_plus_direct_acids",
    ingredientA: "Peptides (Peptida Kolagen)",
    ingredientB: "Direct Acids (AHA Glycolic / Lactic)",
    severity: "Potensi Hidrolisis Rantai Peptida",
    statusLabel: "Perlu Pengaturan Waktu",
    statusType: "caution",
    scientificContext: `
      Peptida adalah rantai asam amino yang dihubungkan oleh ikatan amida. Lingkungan asam ekstrem (pH < 3.0) 
      yang diciptakan oleh serum AHA konsentrasi tinggi dapat memicu reaksi hidrolisis parsial yang memutus rantai peptida 
      menjadi fragmen yang kurang aktif sebelum sempat diserap oleh fibroblas.
    `,
    recommendation: "Gunakan produk berbasis Peptida pada malam pemulihan atau di pagi hari, dan gunakan eksfoliasi asam langsung di malam yang berbeda."
  }
];

export const ROUTINE_STEPS_FLOW = {
  morning: [
    {
      stepNumber: 1,
      category: "Cleanser",
      role: "Gentle Cleanse",
      function: "Membersihkan keringat, sebum sisa malam, dan residu sel kulit mati tanpa mengikis lipid alami.",
      tips: "Gunakan pembersih berbusa lembut dengan pH seimbang 5.0–5.5."
    },
    {
      stepNumber: 2,
      category: "Toner / Essence",
      role: "Hydration Prepper",
      function: "Mengembalikan hidrasi awal dan mempersiapkan stratum corneum agar bahan aktif berikutnya dapat berpenetrasi lebih merata.",
      tips: "Kandungan ideal: Hyaluronic Acid, Glycerin, Centella Asiatica."
    },
    {
      stepNumber: 3,
      category: "Serum / Active",
      role: "Day Antioxidant Defense",
      function: "Menangkal radikal bebas polusi dan stres oksidatif sebelum sempat merusak DNA sel kulit.",
      tips: "Pilihan utama: Vitamin C, Niacinamide, atau Ekstrak Teh Hijau."
    },
    {
      stepNumber: 4,
      category: "Moisturizer",
      role: "Hydration Seal",
      function: "Mengunci molekul air dengan lapisan emolien ringan agar hidrasi tidak menguap (mencegah TEWL siang hari).",
      tips: "Pilih pelembap water-gel atau lotion ringan yang nyaman di bawah riasan."
    },
    {
      stepNumber: 5,
      category: "Sunscreen",
      role: "UV Protection Shield (WAJIB)",
      function: "Melindungi kulit dari radiasi UVB (pemicu sunburn) dan UVA (pemicu degradasi kolagen, noda flek hitam, dan penuaan dini).",
      tips: "PENGINGAT SUNSCREEN: Gunakan minimal SPF 30 dengan proteksi spektrum luas (PA+++). Takaran standar adalah 2 ruas jari penuh untuk seluruh wajah dan leher!"
    }
  ],
  night: [
    {
      stepNumber: 1,
      category: "Cleanser",
      role: "Double Cleansing",
      function: "Tahap 1 (Micellar/Oil) melarutkan sunscreen tahan air dan kotoran lipofilik; Tahap 2 (Water-based) membilas residu hingga bersih tuntas.",
      tips: "Kunci utama untuk mencegah pembentukan komedo hitam akibat penumpukan sunscreen di malam hari."
    },
    {
      stepNumber: 2,
      category: "Toner",
      role: "Hydrating / Soothing Reset",
      function: "Menenangkan kulit pasca-pembersihan dan mengembalikan kelembapan cairan intraseluler.",
      tips: "Gunakan formula bebas alkohol dan bebas pewangi sintetis."
    },
    {
      stepNumber: 3,
      category: "Treatment Serum",
      role: "Cellular Turnover & Repair",
      function: "Memicu regenerasi seluler baru saat fase tidur (Golden Hour pemulihan kulit).",
      tips: "Waktu ideal untuk Retinoid ATAU Eksfoliasi Kimia (AHA/BHA). Hindari menggabungkan keduanya di malam yang sama."
    },
    {
      stepNumber: 4,
      category: "Barrier Cream",
      role: "Nocturnal Barrier Restoration",
      function: "Menyediakan pasokan Ceramide, Kolesterol, Asam Lemak, dan Squalane untuk merekonstruksi matriks stratum corneum.",
      tips: "Tekstur krim yang lebih kaya atau night cream oklusif ringan sangat ideal."
    }
  ]
};
