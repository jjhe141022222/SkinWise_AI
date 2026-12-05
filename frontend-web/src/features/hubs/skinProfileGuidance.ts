import type { LumiPose } from '@/components/brand/LumiMascot';

export type SkinProfileTab = 'assessment' | 'analysis' | 'progress';

export interface SkinProfileLumiGuidance {
  pose: LumiPose;
  title: string;
  message: string;
  nextActionLabel: string;
  nextTab: SkinProfileTab;
}

export const SKIN_PROFILE_LUMI_GUIDANCE: Record<SkinProfileTab, SkinProfileLumiGuidance> = {
  assessment: {
    pose: 'explaining',
    title: 'Lumi · Panduan Skin Assessment',
    message:
      'Hai! Lengkapi pertanyaan tipe kulit, keluhan, dan sensitivitas di bawah ini untuk membangun Skin Profile-mu. Setelah selesai, cek hasil ringkasan profilmu!',
    nextActionLabel: 'Coba Facial Analysis',
    nextTab: 'analysis',
  },
  analysis: {
    pose: 'thinking',
    title: 'Lumi · Panduan Facial Skin Analysis',
    message:
      'Unggah foto wajah menghadap depan dengan pencahayaan merata. Pengamatan visual ini bersifat edukatif (bukan diagnosis medis) dan melengkapi profil kuesionermu.',
    nextActionLabel: 'Catat di Skin Progress',
    nextTab: 'progress',
  },
  progress: {
    pose: 'encouraging',
    title: 'Lumi · Panduan Skin Progress & Journal',
    message:
      'Catat perubahan kulitmu setiap minggu di sini! Melihat riwayat pengamatan membantumu menilai apakah rutinitas skincare-mu bekerja dengan nyaman.',
    nextActionLabel: 'Kembali ke Assessment',
    nextTab: 'assessment',
  },
};

export function getSkinProfileLumiGuidance(tab: SkinProfileTab): SkinProfileLumiGuidance {
  return SKIN_PROFILE_LUMI_GUIDANCE[tab] || SKIN_PROFILE_LUMI_GUIDANCE.assessment;
}
