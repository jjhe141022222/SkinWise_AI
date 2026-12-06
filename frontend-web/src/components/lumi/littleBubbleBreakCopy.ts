import type { LumiPose } from '@/components/brand/LumiMascot';
import type { AppLanguage } from '@/i18n/translations';

export type BubbleBreakCondition =
  | 'PLAY_BREAK'
  | 'NOT_IMPLEMENTED'
  | 'TEMPORARILY_UNAVAILABLE'
  | 'MAINTENANCE'
  | 'AI_PROVIDER_UNAVAILABLE'
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'RATE_LIMIT';

export interface BubbleBreakMessageSet {
  badge: string;
  title: string;
  subtitle: string;
  lumiMood: LumiPose;
  lumoMood: LumiPose;
  lumiLine: string;
  lumoLine: string;
}

const MESSAGES: Record<AppLanguage, Record<BubbleBreakCondition, BubbleBreakMessageSet>> = {
  id: {
    PLAY_BREAK: {
      badge: 'Mini-Game Interaktif',
      title: 'Little Bubble Break — Main Bersama Lumi & Lumo',
      subtitle: 'Pecahkan gelembung jelly dengan klik, sentuhan, atau keyboard kapan saja tanpa perlu login.',
      lumiMood: 'excited',
      lumoMood: 'welcome',
      lumiLine:
        'Yeay! Ayo pecahkan gelembung jelly sebanyak-banyaknya bersamaku! Klik atau sentuh gelembung yang mengapung ya!',
      lumoLine:
        'Mini-game ini gratis dimainkan kapan saja untuk jeda sejenak sebelum atau sesudah mengecek rutinitas skincare-mu.',
    },
    NOT_IMPLEMENTED: {
      badge: 'Dalam Pengembangan',
      title: 'Little Bubble Break — Fitur Sedang Disiapkan',
      subtitle: 'Fitur ini belum tersedia dan masih dalam tahap pengembangan.',
      lumiMood: 'confused',
      lumoMood: 'explaining',
      lumiLine:
        'Ups, maaf ya! Fitur yang kamu buka ini masih dalam tahap pengembangan. Sambil menunggu, ayo pecahkan gelembung bersamaku!',
      lumoLine:
        'Kami sedang menyiapkan fitur ini agar akurat dan aman saat dirilis nanti. Kamu bisa bermain sebentar atau kembali ke halaman sebelumnya.',
    },
    TEMPORARILY_UNAVAILABLE: {
      badge: 'Sementara Tidak Tersedia',
      title: 'Little Bubble Break — Layanan Sementara Tidak Tersedia',
      subtitle: 'Koneksi ke layanan ini sedang terganggu sementara.',
      lumiMood: 'sad',
      lumoMood: 'encouraging',
      lumiLine:
        'Yah, layanan ini sedang tidak tersedia untuk sementara waktu! Pecahkan beberapa gelembung dulu yuk biar tetap ceria.',
      lumoLine:
        'Gangguan ini hanya sementara dan bukan karena kesalahan akunmu. Coba lagi sebentar lagi atau kembali ke fitur lain.',
    },
    MAINTENANCE: {
      badge: 'Sedang Pemeliharaan',
      title: 'Little Bubble Break — Fitur Sedang Diperbaiki',
      subtitle: 'Tim kami sedang melakukan pemeliharaan dan perbaikan pada layanan ini.',
      lumiMood: 'thinking',
      lumoMood: 'explaining',
      lumiLine:
        'Ssst, fitur ini sedang dirapikan dan diperbaiki oleh tim kami! Sambil menunggu, yuk main Little Bubble Break!',
      lumoLine:
        'Pemeliharaan rutin sedang berlangsung untuk menjaga stabilitas layanan. Data tersimpanmu tetap aman.',
    },
    AI_PROVIDER_UNAVAILABLE: {
      badge: 'Layanan AI Tidak Dapat Diakses',
      title: 'Little Bubble Break — Layanan AI Sedang Tidak Dapat Diakses',
      subtitle: 'Provider AI eksternal belum aktif atau sedang tidak dapat diakses.',
      lumiMood: 'sad',
      lumoMood: 'encouraging',
      lumiLine:
        'Maaf ya, layanan AI Lumi sedang tidak dapat diakses sekarang. Aku tidak akan mengarang jawaban palsu—kita pecahkan gelembung dulu yuk!',
      lumoLine:
        'Tenang saja, riwayat percakapanmu tetap tersimpan aman. Kamu bisa klik Coba Lagi nanti atau gunakan Ingredient Intelligence & Product Scanner.',
    },
    NETWORK_ERROR: {
      badge: 'Koneksi Jaringan Bermasalah',
      title: 'Little Bubble Break — Koneksi Terputus Sementara',
      subtitle: 'Permintaan tidak dapat menjangkau server karena gangguan jaringan.',
      lumiMood: 'confused',
      lumoMood: 'encouraging',
      lumiLine:
        'Waduh, koneksinya terputus di tengah jalan! Periksa jaringanmu sebentar lalu coba kirim lagi ya.',
      lumoLine:
        'Riwayat chatmu tetap utuh. Setelah internet stabil, klik Coba Lagi untuk mengirim ulang pertanyaan terakhirmu.',
    },
    TIMEOUT: {
      badge: 'Waktu Tunggu Habis',
      title: 'Little Bubble Break — Server Membutuhkan Waktu Terlalu Lama',
      subtitle: 'Permintaan melewati batas waktu respons (timeout).',
      lumiMood: 'thinking',
      lumoMood: 'explaining',
      lumiLine:
        'Hmm, servernya agak lambat merespons kali ini! Pecahkan beberapa gelembung dulu sebelum mencoba ulang ya.',
      lumoLine:
        'Batas waktu permintaan tercapai agar aplikasi tetap responsif. Riwayat percakapanmu aman dan bisa langsung dicoba ulang.',
    },
    RATE_LIMIT: {
      badge: 'Batas Permintaan Tercapai',
      title: 'Little Bubble Break — Terlalu Banyak Permintaan',
      subtitle: 'Batas kuota atau kecepatan permintaan ke layanan AI sedang penuh.',
      lumiMood: 'warning',
      lumoMood: 'encouraging',
      lumiLine:
        'Wah, antrean permintaan ke AI sedang penuh nih! Tunggu sebentar sambil pecahkan gelembung dulu yuk.',
      lumoLine:
        'Pembatasan kuota sementara membantu menjaga stabilitas layanan untuk semua pengguna. Silakan coba lagi dalam beberapa saat.',
    },
  },
  en: {
    PLAY_BREAK: {
      badge: 'Interactive Mini-Game',
      title: 'Little Bubble Break — Play with Lumi & Lumo',
      subtitle: 'Pop jelly bubbles with click, tap, or keyboard anytime—no login required.',
      lumiMood: 'excited',
      lumoMood: 'welcome',
      lumiLine:
        "Yay! Let's pop as many jelly bubbles as we can together! Click or tap the floating bubbles!",
      lumoLine:
        'This mini-game is free to play anytime for a quick break while exploring SkinWise AI.',
    },
    NOT_IMPLEMENTED: {
      badge: 'In Development',
      title: 'Little Bubble Break — Feature In Development',
      subtitle: 'This feature is not yet available and is still in development.',
      lumiMood: 'confused',
      lumoMood: 'explaining',
      lumiLine:
        "Oops, sorry! This feature is still in development. While we finish building it, let's pop some bubbles together!",
      lumoLine:
        'We are carefully crafting this feature so it is accurate and safe when released. Play a quick round or return to the previous page.',
    },
    TEMPORARILY_UNAVAILABLE: {
      badge: 'Temporarily Unavailable',
      title: 'Little Bubble Break — Service Temporarily Unavailable',
      subtitle: 'This service is experiencing a temporary interruption.',
      lumiMood: 'sad',
      lumoMood: 'encouraging',
      lumiLine:
        'Aw, this service is temporarily unavailable right now! Pop a few bubbles with us to take a quick breather.',
      lumoLine:
        'This interruption is temporary and your saved account data is unaffected. Please try again shortly.',
    },
    MAINTENANCE: {
      badge: 'Under Maintenance',
      title: 'Little Bubble Break — Feature Under Maintenance',
      subtitle: 'This feature is currently undergoing maintenance and repairs.',
      lumiMood: 'thinking',
      lumoMood: 'explaining',
      lumiLine:
        'This feature is getting a quick tune-up and repair! While it finishes, want to pop some jelly bubbles?',
      lumoLine:
        'Routine maintenance is underway to keep everything running smoothly. Your saved data remains safe.',
    },
    AI_PROVIDER_UNAVAILABLE: {
      badge: 'AI Service Unreachable',
      title: 'Little Bubble Break — AI Service Currently Unreachable',
      subtitle: 'The external AI provider is currently unconfigured or unreachable.',
      lumiMood: 'sad',
      lumoMood: 'encouraging',
      lumiLine:
        "Sorry, Lumi's AI service cannot be reached right now. I won't fabricate fake answers—let's pop a few calming bubbles instead!",
      lumoLine:
        'Your chat history is preserved safely. You can retry shortly or explore Ingredient Intelligence and Product Scanner.',
    },
    NETWORK_ERROR: {
      badge: 'Network Error',
      title: 'Little Bubble Break — Connection Interrupted',
      subtitle: 'The request could not reach the server due to a network error.',
      lumiMood: 'confused',
      lumoMood: 'encouraging',
      lumiLine:
        'Oops, the connection dropped mid-way! Check your internet connection and try sending again.',
      lumoLine:
        'Your conversation history is intact. Once your connection is back, click Retry to resend your last message.',
    },
    TIMEOUT: {
      badge: 'Request Timed Out',
      title: 'Little Bubble Break — Server Took Too Long to Respond',
      subtitle: 'The request exceeded the response timeout.',
      lumiMood: 'thinking',
      lumoMood: 'explaining',
      lumiLine:
        'Hmm, the server is taking a bit too long to respond this time! Pop a few bubbles before retrying.',
      lumoLine:
        'The request timed out to keep the app responsive. Your chat history is safe and ready to retry.',
    },
    RATE_LIMIT: {
      badge: 'Rate Limit Reached',
      title: 'Little Bubble Break — Too Many Requests',
      subtitle: 'The AI provider quota or rate limit is temporarily full.',
      lumiMood: 'warning',
      lumoMood: 'encouraging',
      lumiLine:
        'Whoa, the AI request queue is busy right now! Wait a moment and pop some bubbles with us first.',
      lumoLine:
        'Temporary rate limits help keep the service stable for everyone. Please retry in a few moments.',
    },
  },
};

export function getBubbleBreakCopy(
  condition: BubbleBreakCondition,
  language: AppLanguage,
): BubbleBreakMessageSet {
  return MESSAGES[language][condition];
}
