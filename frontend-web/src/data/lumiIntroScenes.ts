import type { LumiPose } from '@/components/brand/LumiMascot';

export interface LumiIntroScene {
  id: string;
  sceneLabel: string;
  dialogue: string;
  mood: LumiPose;
  highlightPath?: string;
  highlightTitle?: string;
  highlightSubtitle?: string;
  isFinal?: boolean;
}

export const LUMI_INTRO_SCENES: LumiIntroScene[] = [
  {
    id: 'greeting',
    sceneLabel: 'Scene 1 · Greeting',
    dialogue:
      'Hiii! Welcome to SkinWise AI! ✨\nAku Lumi! Senang banget akhirnya bisa bertemu kamu!',
    mood: 'welcome',
  },
  {
    id: 'introduction',
    sceneLabel: 'Scene 2 · Introduction',
    dialogue: 'Di sini, kita bakal menjelajahi dunia skincare bersama-sama!',
    mood: 'happy',
  },
  {
    id: 'skin-profile',
    sceneLabel: 'Scene 3 · Skin Profile',
    dialogue:
      'Pertama, yuk kenalan sama kondisi dan kebutuhan kulitmu lewat Skin Profile!',
    mood: 'explaining',
    highlightPath: '/skin-profile',
    highlightTitle: 'Skin Profile',
    highlightSubtitle: 'Assessment, Facial Analysis & Progress',
  },
  {
    id: 'product-scanner',
    sceneLabel: 'Scene 4 · Product Scanner',
    dialogue:
      'Punya produk skincare dan penasaran kandungannya? Aku bisa bantu kamu mengenalnya lewat Product Scanner!',
    mood: 'curious',
    highlightPath: '/product-scanner',
    highlightTitle: 'Product Scanner',
    highlightSubtitle: 'Label OCR, BPOM Check & Collection',
  },
  {
    id: 'ingredient-intelligence',
    sceneLabel: 'Scene 5 · Ingredient Intelligence',
    dialogue:
      'Kita juga bisa menjelajahi berbagai ingredients dan memahami manfaatnya untuk kulitmu!',
    mood: 'thinking',
    highlightPath: '/ingredient-intelligence',
    highlightTitle: 'Ingredient Intelligence',
    highlightSubtitle: 'Explorer, Formula Analysis & Evidence',
  },
  {
    id: 'smart-recommendations',
    sceneLabel: 'Scene 6 · Smart Recommendations',
    dialogue:
      'Aku juga bisa membantu menemukan rekomendasi skincare yang sesuai dengan kebutuhan kulitmu!',
    mood: 'listening',
    highlightPath: '/smart-recommendations',
    highlightTitle: 'Smart Recommendations',
    highlightSubtitle: 'AI Matches, Catalog & Comparison',
  },
  {
    id: 'skincare-routine',
    sceneLabel: 'Scene 7 · Skincare Routine',
    dialogue:
      'Jangan lupa, kita bisa menyusun rutinitas skincare agar perawatanmu lebih terarah!',
    mood: 'encouraging',
    highlightPath: '/skincare-routine',
    highlightTitle: 'Skincare Routine',
    highlightSubtitle: 'AM/PM Builder, Checklist & Safety',
  },
  {
    id: 'lumi-assistant',
    sceneLabel: 'Scene 8 · Lumi AI Assistant',
    dialogue:
      'Dan tentu saja, aku selalu siap menemanimu kalau kamu punya pertanyaan!',
    mood: 'excited',
    highlightPath: '/lumi-assistant',
    highlightTitle: 'Lumi AI Assistant',
    highlightSubtitle: 'AI Chat, Beauty Quest & Feature Help',
  },
  {
    id: 'final',
    sceneLabel: 'Final Scene · Ready!',
    dialogue:
      "Well then... are you ready?\nLet's discover your skin's story together! 💙",
    mood: 'celebrating',
    isFinal: true,
  },
];
