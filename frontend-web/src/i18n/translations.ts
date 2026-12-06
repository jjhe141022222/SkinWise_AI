export type AppLanguage = 'id' | 'en';

const LANGUAGE_STORAGE_KEY = 'skinwise_language';

export function readStoredLanguage(): AppLanguage {
  try {
    const raw = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (raw === 'en' || raw === 'id') return raw;
    return 'id'; // Default to Bahasa Indonesia for new users
  } catch {
    return 'id';
  }
}

export function persistLanguage(lang: AppLanguage): void {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  } catch {
    // Ignore storage access errors
  }
}

export const NAV_LABELS: Record<AppLanguage, Record<string, string>> = {
  id: {
    overview: 'Beranda',
    'skin-profile': 'Profil Kulit',
    'product-scanner': 'Pemindai Produk',
    'ingredient-intelligence': 'Analisis Bahan',
    'smart-recommendations': 'Rekomendasi Cerdas',
    'skincare-routine': 'Rutinitas Skincare',
    'lumi-assistant': 'Asisten AI Lumi',
    'lumo-lab': 'Lab Lumo',
    settings: 'Pengaturan',
  },
  en: {
    overview: 'Overview',
    'skin-profile': 'Skin Profile',
    'product-scanner': 'Product Scanner',
    'ingredient-intelligence': 'Ingredient Intelligence',
    'smart-recommendations': 'Smart Recommendations',
    'skincare-routine': 'Skincare Routine',
    'lumi-assistant': 'Lumi AI Assistant',
    'lumo-lab': "Lumo's Lab",
    settings: 'Settings',
  },
};

export const UI_COPY: Record<
  AppLanguage,
  {
    tagline: string;
    signIn: string;
    signOut: string;
    exploreWithLumi: string;
    languageLabel: string;
    simpleView: string;
    detailedView: string;
    quickVerdict: string;
    whatDoesItDo: string;
    keyIngredients: string;
    benefitsForSkin: string;
    thingsToWatchOut: string;
    howToUse: string;
    learnMore: string;
    showLess: string;
    openFullAnalysis: string;
    confirmAndAnalyze: string;
    productSummary: string;
    userSummary: string;
    scanQualityTitle: string;
    rescanLabel: string;
    editInciLabel: string;
    identifiedLabel: string;
    unidentifiedLabel: string;
    nonJudgmentDisclaimer: string;
  }
> = {
  id: {
    tagline: 'Skincare Cerdas untuk Setiap Jenis Kulit.',
    signIn: 'Masuk',
    signOut: 'Keluar',
    exploreWithLumi: 'Jelajah bareng Lumi ✨',
    languageLabel: 'Bahasa Aplikasi',
    simpleView: 'Tampilan Sederhana',
    detailedView: 'Tampilan Detail',
    quickVerdict: 'Kesimpulan Cepat',
    whatDoesItDo: 'Apa Fungsi Produk Ini?',
    keyIngredients: 'Kandungan Utama',
    benefitsForSkin: 'Manfaat untuk Kulitmu',
    thingsToWatchOut: 'Hal yang Perlu Diperhatikan',
    howToUse: 'Cara Pemakaian',
    learnMore: 'Pelajari Lebih Lanjut',
    showLess: 'Tutup Detail',
    openFullAnalysis: 'Buka Analisis Formula Lengkap →',
    confirmAndAnalyze: 'Konfirmasi Daftar Bahan & Lihat Hasil',
    productSummary: 'Ringkasan Produk',
    userSummary: 'Kesimpulan untuk Pengguna',
    scanQualityTitle: 'Kualitas Hasil Scan & Cakupan Data',
    rescanLabel: 'Scan Ulang',
    editInciLabel: 'Koreksi Teks INCI',
    identifiedLabel: 'Teridentifikasi',
    unidentifiedLabel: 'Belum tersedia di kamus lokal',
    nonJudgmentDisclaimer: 'Catatan: Hasil ini bersifat edukatif dan tidak menyatakan suatu produk pasti aman atau berbahaya hanya berdasarkan satu bahan.',
  },
  en: {
    tagline: 'Smart Skincare for Every Skin.',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    exploreWithLumi: 'Explore with Lumi ✨',
    languageLabel: 'Application Language',
    simpleView: 'Simple View',
    detailedView: 'Detailed View',
    quickVerdict: 'Quick Verdict',
    whatDoesItDo: 'What Does This Product Do?',
    keyIngredients: 'Key Ingredients',
    benefitsForSkin: 'Benefits for Your Skin',
    thingsToWatchOut: 'Things to Watch Out For',
    howToUse: 'How to Use It',
    learnMore: 'Learn More',
    showLess: 'Hide Details',
    openFullAnalysis: 'Open Full Formula Analysis →',
    confirmAndAnalyze: 'Confirm Ingredient List & View Results',
    productSummary: 'Product Summary',
    userSummary: 'Summary for You',
    scanQualityTitle: 'Scan Quality & Data Coverage',
    rescanLabel: 'Rescan Product',
    editInciLabel: 'Correct INCI Text',
    identifiedLabel: 'Identified',
    unidentifiedLabel: 'Not yet in local reference',
    nonJudgmentDisclaimer: 'Note: This summary is educational and does not judge a product as strictly safe or unsafe from a single ingredient alone.',
  },
};
