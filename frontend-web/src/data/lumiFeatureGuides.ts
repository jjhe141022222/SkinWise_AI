import type { LumiPose } from '@/components/brand/LumiMascot';

export type FeatureOperationalStatus = 'operational' | 'demo' | 'external_config';

export interface LumiFeatureGuide {
  id: string;
  missionNumber: number;
  route: string;
  matchPaths: string[];
  title: string;
  lumiPose: LumiPose;
  status: FeatureOperationalStatus;
  statusLabel: string;
  subfeatures: string[];
  contextualGreeting: string;
  summary: string;
  whatItDoes: string;
  whyNeeded: string;
  howToUse: string[];
  workflowExample: string;
  honestNote: string;
  contextualTip: string;
}

export const LUMI_FEATURE_GUIDES: LumiFeatureGuide[] = [
  {
    id: 'skin-profile',
    missionNumber: 1,
    route: '/skin-profile',
    matchPaths: ['/skin-profile', '/skin-assessment', '/skin-analysis', '/progress'],
    title: 'Skin Profile',
    lumiPose: 'welcome',
    status: 'operational',
    statusLabel: 'Aktif (Assessment & Log; Analisis Foto Opsional)',
    subfeatures: ['Skin Assessment', 'Facial Skin Analysis', 'Skin Progress & Journal'],
    contextualGreeting:
      'Hai! Selamat datang di Skin Profile ✨ Di satu tempat ini kamu bisa mengisi Skin Assessment, mencoba Facial Skin Analysis (bukan diagnosis medis), dan mencatat perkembangan kulitmu di Skin Progress!',
    summary:
      'Kenali karakter kulitmu, lakukan pengamatan visual opsional, dan pantau progres kulit dari waktu ke waktu.',
    whatItDoes:
      'Menyatukan kuesioner Skin Assessment, pemeriksaan foto wajah (non-diagnostik), dan catatan Skin Progress untuk membentuk profil kulit yang utuh.',
    whyNeeded:
      'Semua rekomendasi produk dan analisis formula bergantung pada kondisi kulitmu agar saran tetap relevan dan aman.',
    howToUse: [
      'Buka tab Skin Assessment untuk mengisi tipe kulit, sensitivitas, dan tujuanmu.',
      'Gunakan tab Facial Skin Analysis bila ingin mengunggah foto wajah.',
      'Catat perubahan mingguanmu di tab Skin Progress & Journal.',
    ],
    workflowExample:
      'Kamu mengisi kuesioner kombinasi-sensitif, lalu tiap minggu mencatat apakah kulit terasa lebih lembap setelah mengganti cleanser.',
    honestNote:
      'Penyimpanan permanen memerlukan login; Facial Skin Analysis bergantung pada konfigurasi model AI visi eksternal dan bukan diagnosis medis.',
    contextualTip:
      'Gunakan tab di atas untuk berpindah antara Skin Assessment, Facial Skin Analysis, dan Skin Progress!',
  },
  {
    id: 'product-scanner',
    missionNumber: 2,
    route: '/product-scanner',
    matchPaths: ['/product-scanner', '/scanner', '/bpom', '/collection'],
    title: 'Product Scanner',
    lumiPose: 'excited',
    status: 'operational',
    statusLabel: 'OCR Aktif · BPOM Terbatas · Koleksi Demo',
    subfeatures: ['Label & Barcode Scanner', 'BPOM Verification', 'My Collection & Expiry'],
    contextualGreeting:
      'Yay! Welcome to Product Scanner! 🧴 Di sini kamu bisa memindai label ingredients produk, mengecek data registrasi BPOM yang tersedia, serta memantau koleksi dan masa pakai (PAO) produkmu.',
    summary:
      'Scan label komposisi skincare, periksa informasi registrasi BPOM yang tersedia, dan kelola koleksi produkmu.',
    whatItDoes:
      'Membaca teks INCI dari foto kemasan lewat OCR, memeriksa referensi registrasi BPOM yang tersedia, dan menyimpan daftar koleksi + pengingat PAO.',
    whyNeeded:
      'Membantumu memeriksa isi produk dengan cepat sebelum membeli atau memakainya di wajah.',
    howToUse: [
      'Unggah atau foto label Komposisi di tab Label & Barcode Scanner.',
      'Cek nomor NA atau nama produk di tab BPOM Verification.',
      'Pantau tanggal buka & PAO produkmu di tab My Collection & Expiry.',
    ],
    workflowExample:
      'Kamu memfoto belakang botol lotion untuk membaca daftar INCI via OCR, lalu mengecek nomor notifikasi NA-nya di tab BPOM.',
    honestNote:
      'Hasil BPOM yang belum terverifikasi atau saat sumber eksternal tidak tersedia tidak boleh dianggap sebagai bukti keaslian; koleksi memakai state lokal/demo.',
    contextualTip:
      'Foto label "Ingredients / Komposisi" di tempat terang agar OCR membacanya rapi, atau pindah ke tab BPOM & Koleksi!',
  },
  {
    id: 'ingredient-intelligence',
    missionNumber: 3,
    route: '/ingredient-intelligence',
    matchPaths: ['/ingredient-intelligence', '/ingredients', '/formula-analysis', '/evidence'],
    title: 'Ingredient Intelligence',
    lumiPose: 'explaining',
    status: 'operational',
    statusLabel: 'Database Monograph & Formula Engine Aktif',
    subfeatures: ['Ingredient Explorer', 'Formula & Compatibility', 'Scientific Evidence Center'],
    contextualGreeting:
      'Selamat datang di Ingredient Intelligence! 🔍 Di sini kita mengupas fungsi bahan skincare secara ilmiah, mengecek kecocokan formula lengkap, dan meninjau ringkasan bukti klinisnya.',
    summary:
      'Pelajari fungsi, keamanan, interaksi kombinasi bahan dalam formula, serta referensi ilmiahnya.',
    whatItDoes:
      'Menyatukan ensiklopedia bahan (Ingredient Explorer), analisis kombinasi formula INCI, dan ringkasan tingkat bukti di Scientific Evidence Center.',
    whyNeeded:
      'Membantumu membedakan klaim marketing dari fungsi bahan dan bukti dermatologi yang sebenarnya.',
    howToUse: [
      'Cari nama INCI atau sinonim bahan di tab Ingredient Explorer.',
      'Pilih produk atau tempel daftar INCI di tab Formula & Compatibility.',
      'Lihat ringkasan studi di tab Scientific Evidence Center.',
    ],
    workflowExample:
      'Kamu mengecek peran Niacinamide di Explorer, lalu menganalisis apakah formula toner eksfoliasi cocok dengan kulit sensitifmu.',
    honestNote:
      'Bahan yang belum ada di monograph ditandai jujur; analisis formula bersifat edukatif dan tidak menggantikan uji tempel (patch test).',
    contextualTip:
      'Cari bahan di Explorer, cek kombinasi produk di Formula & Compatibility, atau lihat ringkasan riset di Evidence Center!',
  },
  {
    id: 'smart-recommendations',
    missionNumber: 4,
    route: '/smart-recommendations',
    matchPaths: ['/smart-recommendations', '/recommendations', '/catalog', '/comparison'],
    title: 'Smart Recommendations',
    lumiPose: 'success',
    status: 'operational',
    statusLabel: 'Aktif (Berbasis Katalog & Profil Nyata)',
    subfeatures: ['AI Recommendations', 'Product Catalog', 'Product Comparison'],
    contextualGreeting:
      'Yeay, welcome to Smart Recommendations! ✨ Di sini kamu bisa mendapatkan rekomendasi produk sesuai Skin Profile, menjelajahi katalog skincare, dan membandingkan produk berdampingan.',
    summary:
      'Temukan produk yang cocok dari katalog nyata berdasarkan profil kulitmu, lalu bandingkan komposisinya.',
    whatItDoes:
      'Menghitung kecocokan produk katalog dengan Skin Profile-mu, menyediakan penjelajah Product Catalog, serta perbandingan komposisi multi-produk.',
    whyNeeded:
      'Menghemat waktu menyaring produk dan membantumu memilih satu opsi terbaik di antara produk serupa.',
    howToUse: [
      'Jalankan rekomendasi di tab AI Recommendations berdasarkan profilmu.',
      'Jelajahi seluruh produk di tab Product Catalog.',
      'Pilih 2–4 produk di tab Product Comparison untuk membandingkan bahan.',
    ],
    workflowExample:
      'Setelah melihat rekomendasi pelembap untuk kulit kering, kamu membandingkan 2 kandidat untuk memilih yang bebas pewangi.',
    honestNote:
      'Rekomendasi hanya mencakup produk yang tersedia di katalog SkinWise AI saat ini, bukan seluruh pasar skincare.',
    contextualTip:
      'Lengkapi Skin Profile dulu agar skor rekomendasi lebih tepat, lalu bandingkan kandidat produk di tab Product Comparison!',
  },
  {
    id: 'skincare-routine',
    missionNumber: 5,
    route: '/skincare-routine',
    matchPaths: ['/skincare-routine', '/routine-builder'],
    title: 'Skincare Routine',
    lumiPose: 'encouraging',
    status: 'operational',
    statusLabel: 'Aktif (Routine Builder & Layering Safety)',
    subfeatures: ['Routine Builder', 'Daily Checklist', 'Ingredient Scheduling', 'Layering Safety Check'],
    contextualGreeting:
      'Selamat datang di Skincare Routine! 🌙☀️ Susun urutan skincare pagi (AM) dan malam (PM), pantau checklist harian, dan cek peringatan layering bahan aktif agar rutinitasmu tetap aman.',
    summary:
      'Bangun dan kelola urutan skincare pagi & malam lengkap dengan pemeriksaan keamanan layering.',
    whatItDoes:
      'Mengatur langkah AM/PM, checklist pemakaian harian, riwayat rutinitas, dan deteksi konflik bahan aktif (misalnya retinoid + AHA/BHA).',
    whyNeeded:
      'Urutan yang teratur dan pemisahan malam pemakaian bahan aktif mencegah iritasi dan over-exfoliation.',
    howToUse: [
      'Tambahkan langkah AM atau PM pada tab Builder.',
      'Tandai pemakaian harian di tab Today Checklist.',
      'Periksa panel Layering Safety di sisi kanan jika muncul peringatan.',
    ],
    workflowExample:
      'Saat BHA dan Retinol berada di slot malam yang sama, panel keamanan mengingatkan untuk memisahkannya di hari berbeda.',
    honestNote:
      'Menyimpan rutinitas ke server memerlukan login; mode tamu menggunakan pratinjau lokal.',
    contextualTip:
      'Atur jadwal AM/PM di Builder, pantau Today Checklist, dan perhatikan panel keamanan layering!',
  },
  {
    id: 'lumi-assistant',
    missionNumber: 6,
    route: '/lumi-assistant',
    matchPaths: ['/lumi-assistant', '/assistant'],
    title: 'Lumi AI Assistant',
    lumiPose: 'welcome',
    status: 'external_config',
    statusLabel: 'Chat LLM Opsional · Beauty Quest & Panduan Aktif',
    subfeatures: ['AI Skincare Chat', "Lumi's Beauty Quest", 'Feature Guide & Help'],
    contextualGreeting:
      'Hai di Lumi AI Assistant! 💬 Ini pusat bantuanmu: kamu bisa chat tanya-jawab skincare, melihat peta Lumi’s Beauty Quest, atau memutar ulang panduan interaktif kapan saja.',
    summary:
      'Pusat bantuan skincare: chat kontekstual, peta petualangan Lumi’s Beauty Quest, dan panduan navigasi.',
    whatItDoes:
      'Menyatukan AI Skincare Chat (yang merujuk profil & katalog), peta misi 6 fitur utama Lumi’s Beauty Quest, dan kontrol pemutaran ulang panduan.',
    whyNeeded:
      'Memberikan satu tempat terpusat saat kamu butuh penjelasan bahan, contoh alur, atau arah fitur berikutnya.',
    howToUse: [
      'Ketik pertanyaan atau klik saran di tab AI Skincare Chat.',
      'Lihat progres eksplorasi 6 fiturmu di tab Lumi’s Beauty Quest.',
      'Putar ulang tur interaktif dari tab Feature Guide & Help.',
    ],
    workflowExample:
      'Kamu menanyakan cara kerja Niacinamide di chat, lalu membuka Beauty Quest untuk melihat fitur mana yang belum dicoba.',
    honestNote:
      'Jawaban AI chat bergantung pada konfigurasi kunci penyedia LLM di backend; jika tidak aktif, server melaporkan status secara jujur.',
    contextualTip:
      'Tanya seputar skincare di tab Chat, atau buka tab Beauty Quest untuk melihat progres 6 fitur utamamu!',
  },
];

export const getFeatureGuideByRoute = (pathname: string): LumiFeatureGuide | undefined => {
  return LUMI_FEATURE_GUIDES.find((g) =>
    g.matchPaths.some((p) => pathname === p || pathname.startsWith(`${p}/`))
  );
};
