export interface LumiBadge {
  id: string;
  title: string;
  sticker: string;
  description: string;
  unlocked: boolean;
}

export interface DailyBeautyMission {
  id: string;
  label: string;
  route: string;
}

export const DAILY_BEAUTY_MISSIONS: DailyBeautyMission[] = [
  { id: 'am-sunscreen', label: 'Lindungi kulit pagi hari (Cleanser · Moisturizer · SPF)', route: '/skincare-routine' },
  { id: 'check-label', label: 'Periksa 1 label komposisi sebelum memakai produk baru', route: '/product-scanner' },
  { id: 'log-feel', label: 'Catat bagaimana kulitmu terasa hari ini', route: '/skin-profile?tab=progress' },
];

const DAILY_INSPIRATIONS = [
  'Konsistensi lembut lebih efektif daripada menumpuk banyak bahan aktif sekaligus.',
  'Selalu perhatikan reaksi kulit 48 jam pertama saat mencoba formula baru.',
  'Sunscreen di pagi hari membantu menjaga hasil perawatan barrier & pencerahanmu.',
  'Baca daftar INCI dari urutan teratas untuk melihat bahan dominan dalam formula.',
];

export const getTimeAwareGreeting = (hour: number = new Date().getHours()): {
  headline: string;
  subline: string;
} => {
  if (hour >= 5 && hour < 11) {
    return {
      headline: 'Selamat Pagi, Beauty Explorer! ☀️',
      subline: 'Saatnya rutinitas pagi yang ringan: bersihkan lembut, hidrasi, dan lindungi dengan SPF.',
    };
  }
  if (hour >= 11 && hour < 15) {
    return {
      headline: 'Selamat Siang, Beauty Explorer! ✨',
      subline: 'Jangan lupa re-apply sunscreen bila beraktivitas di luar ruangan ya.',
    };
  }
  if (hour >= 15 && hour < 19) {
    return {
      headline: 'Selamat Sore, Beauty Explorer! 🌸',
      subline: 'Waktunya mengecek bahan skincare atau menyiapkan rutinitas malam yang menenangkan.',
    };
  }
  return {
    headline: 'Selamat Malam, Beauty Explorer! 🌙',
    subline: 'Kulit beregenerasi saat tidur — fokus pada pembersihan lembut dan pemulihan barrier.',
  };
};

export const getDailyBeautyInspiration = (dayOfMonth: number = new Date().getDate()): string => {
  return DAILY_INSPIRATIONS[dayOfMonth % DAILY_INSPIRATIONS.length];
};

export const computeLumiAchievements = (exploredRoutes: string[]): LumiBadge[] => {
  const has = (paths: string[]) => paths.some((p) => exploredRoutes.includes(p));

  const profileDone = has(['/skin-profile', '/skin-assessment', '/skin-analysis', '/progress']);
  const scannerDone = has(['/product-scanner', '/scanner', '/bpom', '/collection']);
  const ingredientDone = has(['/ingredient-intelligence', '/ingredients', '/formula-analysis', '/evidence']);
  const recsDone = has(['/smart-recommendations', '/recommendations', '/catalog', '/comparison']);
  const routineDone = has(['/skincare-routine', '/routine-builder']);
  const lumiDone = has(['/lumi-assistant', '/assistant']);

  const allSix = profileDone && scannerDone && ingredientDone && recsDone && routineDone && lumiDone;

  return [
    {
      id: 'skin-pioneer',
      title: 'Skin Profile Pioneer',
      sticker: '🌸',
      description: 'Menjelajahi Skin Profile untuk memahami karakter kulitmu.',
      unlocked: profileDone,
    },
    {
      id: 'label-detective',
      title: 'Label Detective',
      sticker: '🧴',
      description: 'Membuka Product Scanner untuk memeriksa komposisi produk.',
      unlocked: scannerDone,
    },
    {
      id: 'ingredient-scholar',
      title: 'Ingredient Scholar',
      sticker: '🔬',
      description: 'Mempelajari fungsi & bukti ilmiah di Ingredient Intelligence.',
      unlocked: ingredientDone,
    },
    {
      id: 'mindful-keeper',
      title: 'Mindful Routine Keeper',
      sticker: '🌙',
      description: 'Meninjau urutan & keamanan layering di Skincare Routine.',
      unlocked: routineDone,
    },
    {
      id: 'quest-master',
      title: 'Beauty Quest Explorer',
      sticker: '✨',
      description: 'Menjelajahi seluruh 6 fitur utama SkinWise AI.',
      unlocked: allSix,
    },
  ];
};
