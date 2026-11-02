// Manajemen Profil Kulit Pengguna & Persona Preset

export const PRESET_PERSONAS = [
  {
    id: "acne_oily",
    name: "Kulit Berminyak & Rentan Jerawat",
    skinType: "oily",
    concerns: ["acne", "blackheads", "pigmentation"],
    sensitivities: ["fragrance"],
    pregnancySafeOnly: false,
    fungalAcneSafeOnly: false,
    description: "T-zone sangat berminyak, pori-pori tersumbat, dan sering muncul jerawat meradang kemerahan."
  },
  {
    id: "sensitive_barrier",
    name: "Kulit Kering, Sensitif & Barrier Rusak",
    skinType: "sensitive",
    concerns: ["damaged_barrier", "dehydrated"],
    sensitivities: ["fragrance", "alcohol", "essential_oils", "sulfates"],
    pregnancySafeOnly: false,
    fungalAcneSafeOnly: false,
    description: "Sensasi perih saat cuci muka, kemerahan di pipi, dan kulit mengelupas akibat cuaca atau over-exfoliasi."
  },
  {
    id: "bumil_antiaging",
    name: "Ibu Hamil / Menyusui & Anti-Aging",
    skinType: "combination",
    concerns: ["aging", "pigmentation"],
    sensitivities: ["fragrance"],
    pregnancySafeOnly: true,
    fungalAcneSafeOnly: false,
    description: "Butuh pencegahan kerutan dan noda melasma, namun wajib 100% bebas dari retinol dan turunan berbahaya."
  },
  {
    id: "fungal_acne_bruntusan",
    name: "Kulit Kombinasi & Fungal Acne",
    skinType: "combination",
    concerns: ["acne", "blackheads"],
    sensitivities: [],
    pregnancySafeOnly: false,
    fungalAcneSafeOnly: true,
    description: "Bruntusan kecil gatal seragam di area dahi atau pelipis, sensitif terhadap minyak nabati berat dan ester."
  }
];

const DEFAULT_PROFILE = {
  skinType: "sensitive",
  concerns: ["damaged_barrier", "acne"],
  sensitivities: ["fragrance", "alcohol"],
  pregnancySafeOnly: false,
  fungalAcneSafeOnly: false,
  userName: "Sahabat Skincare"
};

const STORAGE_KEY = "dermai_user_profile";

export class ProfileManager {
  constructor() {
    this.profile = this.loadProfile();
  }

  loadProfile() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_PROFILE, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.warn("Could not load profile from localStorage", e);
    }
    return { ...DEFAULT_PROFILE };
  }

  saveProfile(newProfile) {
    this.profile = { ...this.profile, ...newProfile };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.profile));
    } catch (e) {
      console.warn("Could not save profile to localStorage", e);
    }
    window.dispatchEvent(new CustomEvent("profile-updated", { detail: this.profile }));
    return this.profile;
  }

  getProfile() {
    return this.profile;
  }

  applyPreset(presetId) {
    const preset = PRESET_PERSONAS.find(p => p.id === presetId);
    if (preset) {
      this.saveProfile({
        skinType: preset.skinType,
        concerns: [...preset.concerns],
        sensitivities: [...preset.sensitivities],
        pregnancySafeOnly: preset.pregnancySafeOnly,
        fungalAcneSafeOnly: preset.fungalAcneSafeOnly
      });
      return preset;
    }
    return null;
  }

  getHumanReadableSummary() {
    const skinTypeMap = {
      oily: "Berminyak",
      dry: "Kering",
      combination: "Kombinasi",
      normal: "Normal",
      sensitive: "Sensitif"
    };

    const concernMap = {
      acne: "Jerawat Aktif",
      blackheads: "Pori & Komedo",
      pigmentation: "Noda / Bekas Jerawat",
      damaged_barrier: "Barrier Rusak",
      aging: "Anti-Aging / Garis Halus",
      dehydrated: "Dehidrasi / Keringat"
    };

    const typeStr = skinTypeMap[this.profile.skinType] || this.profile.skinType;
    const concernsStr = this.profile.concerns.map(c => concernMap[c] || c).join(", ") || "Perawatan Umum";
    return `${typeStr} • Fokus: ${concernsStr}`;
  }
}
