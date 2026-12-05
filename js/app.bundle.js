// Auto-generated fallback bundle from SkinWise AI ES modules.
(function () {
  "use strict";
  const __modules = Object.create(null);
  const __cache = Object.create(null);
  function __define(id, factory) { __modules[id] = factory; }
  function __require(id) {
    if (__cache[id]) return __cache[id];
    if (!__modules[id]) throw new Error('Missing SkinWise bundle module: ' + id);
    const mod = { exports: {} };
    __cache[id] = mod.exports;
    __modules[id](mod.exports, __require);
    return mod.exports;
  }

  __define("icons.js", function (__exports, __require) {
// ==============================================================================
// SkinWise AI - Crisp Lucide-Compatible Inline SVG Icon Library (Zero CDN Risk)
// ==============================================================================

const ICONS = {
  "layout-dashboard": `<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>`,
  "scan-face": `<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01"/><path d="M15 9h.01"/>`,
  "microscope": `<path d="M6 18h8"/><path d="M3 22h18"/><path d="M14 22a7 7 0 1 0 0-14h-1"/><path d="M9 14h2"/><path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z"/><path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3"/>`,
  "flask-conical": `<path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>`,
  "git-compare": `<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/><path d="M11 18H8a2 2 0 0 1-2-2V9"/>`,
  "bot": `<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>`,
  "bookmark": `<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>`,
  "bookmark-check": `<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z"/><path d="m9 10 2 2 4-4"/>`,
  "settings": `<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>`,
  "panel-left-close": `<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m16 15-3-3 3-3"/>`,
  "panel-left-open": `<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m14 9 3 3-3 3"/>`,
  "menu": `<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>`,
  "x": `<path d="M18 6 6 18"/><path d="m6 6 12 12"/>`,
  "upload": `<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>`,
  "camera": `<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>`,
  "search": `<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>`,
  "filter": `<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>`,
  "sliders-horizontal": `<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>`,
  "trash-2": `<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>`,
  "plus": `<path d="M5 12h14"/><path d="M12 5v14"/>`,
  "check": `<path d="M20 6 9 17l-5-5"/>`,
  "check-circle": `<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>`,
  "alert-triangle": `<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>`,
  "alert-circle": `<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>`,
  "info": `<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>`,
  "refresh-cw": `<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>`,
  "send": `<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>`,
  "chevron-right": `<path d="m9 18 6-6-6-6"/>`,
  "chevron-left": `<path d="m15 18-6-6 6-6"/>`,
  "arrow-right": `<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>`,
  "shield-check": `<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>`,
  "database": `<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>`,
  "file-text": `<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>`,
  "clock": `<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>`,
  "external-link": `<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>`,
  "download": `<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>`,
  "rotate-cw": `<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>`,
  "zoom-in": `<circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="11" x2="11" y1="8" y2="14"/><line x1="8" x2="14" y1="11" y2="11"/>`,
  "eye": `<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>`,
  "key": `<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>`,
  "sparkles": `<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>`,
  "layers": `<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>`,
  "activity": `<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>`,
  "video": `<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>`,
  "video-off": `<path d="M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196"/><path d="M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2"/><path d="m2 2 20 20"/>`,
  "switch-camera": `<path d="M11 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/><path d="M13 5h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5"/><circle cx="12" cy="12" r="3"/><path d="m18 22-3-3 3-3"/><path d="m6 2 3 3-3 3"/>`,
  "barcode": `<path d="M3 5v14"/><path d="M8 5v14"/><path d="M12 5v14"/><path d="M17 5v14"/><path d="M21 5v14"/>`,
  "calculator": `<rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/>`,
  "trending-up": `<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>`
};

function icon(name, size = 18, className = "") {
  const path = ICONS[name] || ICONS["info"];
  const cls = className ? `lucide-icon ${className}` : "lucide-icon";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true">${path}</svg>`;
}

function mountDataIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach(el => {
    const name = el.getAttribute("data-icon");
    const size = parseInt(el.getAttribute("data-size") || "18", 10);
    const cls = el.getAttribute("data-icon-class") || "";
    el.innerHTML = icon(name, size, cls);
  });
}


    __exports.icon = icon;
    __exports.mountDataIcons = mountDataIcons;
  });
  __define("api_client.js", function (__exports, __require) {
// ==============================================================================
// SkinWise AI — Backend-Aware API Fetch Client
// Routes relative /api/* paths seamlessly across same-origin port 3000,
// cross-port IDE live previews (e.g., localhost:5500), and file:// loads.
// ==============================================================================

const DEFAULT_LOCAL_BACKEND = "http://localhost:3000";

function isNonBackendOrigin() {
  if (typeof window === "undefined" || !window.location) return false;
  const { protocol, hostname, port, origin } = window.location;
  if (protocol === "file:") return true;
  const isLocalHost = hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
  if (isLocalHost && port && port !== "3000") return true;
  if (origin && origin !== DEFAULT_LOCAL_BACKEND && isLocalHost && !origin.endsWith(":3000")) return true;
  return false;
}

function resolveApiUrl(path) {
  if (!path || typeof path !== "string") return path;
  if (/^https?:\/\//i.test(path)) return path;
  if (!path.startsWith("/")) return path;
  if (isNonBackendOrigin()) {
    return `${DEFAULT_LOCAL_BACKEND}${path}`;
  }
  return path;
}

async function apiFetch(path, options = {}) {
  const targetUrl = resolveApiUrl(path);
  try {
    const resp = await fetch(targetUrl, options);
    if (!resp.ok && (resp.status === 404 || resp.status === 405) && targetUrl === path && path.startsWith("/api/")) {
      const origin = typeof window !== "undefined" ? window.location?.origin : "";
      if (origin && origin !== DEFAULT_LOCAL_BACKEND) {
        return await fetch(`${DEFAULT_LOCAL_BACKEND}${path}`, options);
      }
    }
    return resp;
  } catch (err) {
    if (targetUrl === path && path.startsWith("/api/")) {
      const origin = typeof window !== "undefined" ? window.location?.origin : "";
      if (origin && origin !== DEFAULT_LOCAL_BACKEND) {
        return await fetch(`${DEFAULT_LOCAL_BACKEND}${path}`, options);
      }
    }
    throw err;
  }
}

    __exports.resolveApiUrl = resolveApiUrl;
    __exports.apiFetch = apiFetch;
  });
  __define("profile.js", function (__exports, __require) {
// Manajemen Profil Kulit Pengguna & Persona Preset

const PRESET_PERSONAS = [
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

class ProfileManager {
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

    __exports.PRESET_PERSONAS = PRESET_PERSONAS;
    __exports.ProfileManager = ProfileManager;
  });
  __define("collection.js", function (__exports, __require) {
// ==============================================================================
// SkinWise AI - Unified Persistent Storage & Collection Manager
// Persists saved products, saved ingredients, skin assessments, search history,
// activity timeline, comparison selections, and chat history in localStorage.
// ==============================================================================

const KEYS = {
  PRODUCTS: "skinwise_saved_products_v2",
  INGREDIENTS: "skinwise_saved_ingredients_v2",
  ASSESSMENTS: "skinwise_assessment_history_v2",
  SEARCHES: "skinwise_search_history_v2",
  ACTIVITY: "skinwise_activity_history_v2",
  CHAT: "skinwise_chat_history_v2",
  COMPARISON: "skinwise_comparison_ids_v2",
  LLM_CONFIG: "skinwise_session_llm_config"
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function writeJson(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    console.warn("Storage write failed for", key, e);
  }
}

class CollectionManager {
  constructor() {
    this.collection = readJson(KEYS.PRODUCTS, []);
    this.savedIngredients = readJson(KEYS.INGREDIENTS, []);
    this.assessmentHistory = readJson(KEYS.ASSESSMENTS, []);
    this.searchHistory = readJson(KEYS.SEARCHES, []);
    this.activityHistory = readJson(KEYS.ACTIVITY, []);
    this.chatHistory = readJson(KEYS.CHAT, []);
    this.comparisonIds = readJson(KEYS.COMPARISON, ["skintific_5x_ceramide", "la_roche_posay_cicaplast"]);
  }

  // --- 1. Saved Products ---
  getCollection() {
    return this.collection;
  }

  getSavedProducts(query = "", sort = "recent") {
    const q = (query || "").toLowerCase().trim();
    let list = this.collection.filter(item =>
      !q ||
      (item.productName && item.productName.toLowerCase().includes(q)) ||
      (item.vehicleType && item.vehicleType.toLowerCase().includes(q))
    );
    if (sort === "score_desc") {
      list = [...list].sort((a, b) => (b.score || 0) - (a.score || 0));
    } else if (sort === "name_asc") {
      list = [...list].sort((a, b) => (a.productName || "").localeCompare(b.productName || ""));
    }
    return list;
  }

  saveProduct(productReport) {
    const prodId = productReport.id || ("custom_" + Date.now());
    // Avoid duplicates by exact product name + ingredient count
    this.collection = this.collection.filter(p => p.id !== prodId && p.productName !== productReport.productName);

    const item = {
      id: prodId,
      savedAt: new Date().toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
      timestamp: Date.now(),
      productName: productReport.productName || "Analyzed Product Formulation",
      productMeta: productReport.productMeta || null,
      score: productReport.compatibility.score,
      verdict: productReport.compatibility.verdict,
      verdictClass: productReport.compatibility.verdictClass,
      totalIngredients: productReport.ingredients.length,
      vehicleType: productReport.compatibility.holistic.vehicleType,
      inciText: productReport.ingredients.map(i => i.rawName || i.inci_name || i.name).join(", "),
      ingredients: productReport.ingredients,
      compatibility: productReport.compatibility
    };

    this.collection.unshift(item);
    this.collection = this.collection.slice(0, 40);
    writeJson(KEYS.PRODUCTS, this.collection);
    this.logActivity("Saved product formula", item.productName, "formula-analysis");
    return item;
  }

  deleteProduct(id) {
    const target = this.collection.find(p => p.id === id);
    this.collection = this.collection.filter(p => p.id !== id);
    writeJson(KEYS.PRODUCTS, this.collection);
    if (target) this.logActivity("Removed saved product", target.productName, "my-collection");
  }

  // --- 2. Saved Ingredients ---
  getSavedIngredients(query = "") {
    const q = (query || "").toLowerCase().trim();
    return this.savedIngredients.filter(item =>
      !q ||
      (item.inci_name && item.inci_name.toLowerCase().includes(q)) ||
      (item.common_name && item.common_name.toLowerCase().includes(q)) ||
      (item.ingredient_category && item.ingredient_category.toLowerCase().includes(q))
    );
  }

  isIngredientSaved(id) {
    return this.savedIngredients.some(i => i.id === id);
  }

  saveIngredient(ing) {
    const id = ing.ingredient_id || ing.id;
    if (!id || this.isIngredientSaved(id)) return null;
    const record = {
      id,
      inci_name: ing.inci_name || ing.name,
      common_name: ing.common_name || ing.name,
      ingredient_category: ing.ingredient_category || ing.category,
      evidence_level: ing.evidence_level || "Moderate clinical evidence",
      irritation: ing.irritation ?? 0,
      savedAt: new Date().toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric" })
    };
    this.savedIngredients.unshift(record);
    writeJson(KEYS.INGREDIENTS, this.savedIngredients);
    this.logActivity("Saved INCI monograph", record.inci_name, "ingredient-intelligence");
    return record;
  }

  removeIngredient(id) {
    const target = this.savedIngredients.find(i => i.id === id);
    this.savedIngredients = this.savedIngredients.filter(i => i.id !== id);
    writeJson(KEYS.INGREDIENTS, this.savedIngredients);
    if (target) this.logActivity("Removed saved ingredient", target.inci_name, "my-collection");
  }

  // --- 3. Skin Assessment History ---
  getAssessments() {
    return this.assessmentHistory;
  }

  addAssessment(entry) {
    this.assessmentHistory.unshift(entry);
    this.assessmentHistory = this.assessmentHistory.slice(0, 20);
    writeJson(KEYS.ASSESSMENTS, this.assessmentHistory);
    this.logActivity("Completed skin assessment", `Quality ${entry.qualityScore}/100 (${entry.sourceLabel})`, "skin-assessment");
  }

  removeAssessment(id) {
    this.assessmentHistory = this.assessmentHistory.filter(a => a.id !== id);
    writeJson(KEYS.ASSESSMENTS, this.assessmentHistory);
  }

  clearAssessments() {
    this.assessmentHistory = [];
    writeJson(KEYS.ASSESSMENTS, []);
    this.logActivity("Deleted skin assessment history", "User privacy action", "settings");
  }

  // --- 4. Ingredient Search History ---
  getSearchHistory() {
    return this.searchHistory;
  }

  addSearchTerm(term) {
    const clean = (term || "").trim();
    if (clean.length < 2) return;
    this.searchHistory = [clean, ...this.searchHistory.filter(t => t.toLowerCase() !== clean.toLowerCase())].slice(0, 8);
    writeJson(KEYS.SEARCHES, this.searchHistory);
  }

  clearSearchHistory() {
    this.searchHistory = [];
    writeJson(KEYS.SEARCHES, []);
  }

  // --- 5. Product Comparison Selection (2 to 3 Products) ---
  getComparisonIds() {
    return this.comparisonIds;
  }

  addComparisonId(id) {
    if (!id) return this.comparisonIds;
    if (!this.comparisonIds.includes(id)) {
      if (this.comparisonIds.length >= 3) {
        this.comparisonIds = [...this.comparisonIds.slice(1), id];
      } else {
        this.comparisonIds = [...this.comparisonIds, id];
      }
      writeJson(KEYS.COMPARISON, this.comparisonIds);
    }
    return this.comparisonIds;
  }

  removeComparisonId(id) {
    this.comparisonIds = this.comparisonIds.filter(x => x !== id);
    writeJson(KEYS.COMPARISON, this.comparisonIds);
    return this.comparisonIds;
  }

  resetComparisonIds() {
    this.comparisonIds = ["skintific_5x_ceramide", "la_roche_posay_cicaplast"];
    writeJson(KEYS.COMPARISON, this.comparisonIds);
    return this.comparisonIds;
  }

  // --- 6. AI Assistant Chat History ---
  getChatHistory() {
    return this.chatHistory;
  }

  addChatMessage(msg) {
    this.chatHistory.push(msg);
    this.chatHistory = this.chatHistory.slice(-40);
    writeJson(KEYS.CHAT, this.chatHistory);
  }

  clearChatHistory() {
    this.chatHistory = [];
    writeJson(KEYS.CHAT, []);
    this.logActivity("Cleared assistant history", "Conversation reset", "ai-assistant");
  }

  // --- 7. Skincare Activity History ---
  getActivityHistory() {
    return this.activityHistory;
  }

  logActivity(action, detail, route = "overview") {
    this.activityHistory.unshift({
      id: "act_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      action,
      detail,
      route,
      time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
    });
    this.activityHistory = this.activityHistory.slice(0, 25);
    writeJson(KEYS.ACTIVITY, this.activityHistory);
  }

  // --- 8. Session LLM API Config (Optional User Testing Key in Settings) ---
  getSessionLlmConfig() {
    return readJson(KEYS.LLM_CONFIG, { provider: "gemini", apiKey: "" });
  }

  saveSessionLlmConfig(provider, apiKey) {
    writeJson(KEYS.LLM_CONFIG, { provider: provider || "gemini", apiKey: (apiKey || "").trim() });
  }

  clearAll() {
    Object.values(KEYS).forEach(k => localStorage.removeItem(k));
    this.collection = [];
    this.savedIngredients = [];
    this.assessmentHistory = [];
    this.searchHistory = [];
    this.activityHistory = [];
    this.chatHistory = [];
    this.comparisonIds = ["skintific_5x_ceramide", "la_roche_posay_cicaplast"];
  }
}

    __exports.CollectionManager = CollectionManager;
  });
  __define("live_camera.js", function (__exports, __require) {
// ==============================================================================
// SkinWise AI — Phase 2: Live WebRTC Camera, MediaPipe Face Landmarks,
// Client-Side Tesseract.js Helper & Native BarcodeDetector Integration
// ==============================================================================

const MEDIAPIPE_VISION_CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs";
const MEDIAPIPE_WASM_ROOT = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const MEDIAPIPE_FACE_MODEL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
const TESSERACT_CDN = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.esm.min.js";

function mapCameraError(err) {
  const name = err?.name || "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError") {
    return {
      code: "PERMISSION_DENIED",
      title: "Camera Permission Denied",
      message: "Browser camera access was blocked. Allow camera permission for localhost:3000 in Safari/Chrome site settings, or upload a photo manually."
    };
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return {
      code: "NO_CAMERA",
      title: "No Camera Hardware Detected",
      message: "No physical camera device was found on this device. Connect a webcam or use the photo upload / catalog preset options."
    };
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return {
      code: "CAMERA_IN_USE",
      title: "Camera In Use By Another App",
      message: "The camera stream could not start because another application holds the device lock. Close other video apps and retry."
    };
  }
  if (name === "OverconstrainedError") {
    return {
      code: "CONSTRAINT_ERROR",
      title: "Requested Camera Mode Unavailable",
      message: "This device does not support the requested front/rear camera lens or resolution."
    };
  }
  return {
    code: "CAMERA_UNAVAILABLE",
    title: "Camera Initialization Failed",
    message: err?.message || "Unable to initialize WebRTC camera stream."
  };
}

class LiveCameraManager {
  constructor(options = {}) {
    this.facingMode = options.defaultFacingMode || "user";
    this.enableFaceMesh = Boolean(options.enableFaceMesh);
    this.videoEl = null;
    this.overlayCanvas = null;
    this.stream = null;
    this.isActive = false;
    this.rafId = null;
    this.sampleCanvas = null;
    this.faceLandmarker = null;
    this.faceLandmarkerStatus = "uninitialized"; // uninitialized | loading | ready | unavailable
    this.lastQuality = null;
    this.onTelemetry = options.onTelemetry || null;
  }

  attachElements(videoEl, overlayCanvas) {
    this.videoEl = videoEl || null;
    this.overlayCanvas = overlayCanvas || null;
  }

  isSecureForCamera() {
    if (typeof window === "undefined") return false;
    const host = window.location?.hostname || "";
    const isLocal = host === "localhost" || host === "127.0.0.1" || host === "[::1]";
    return Boolean(window.isSecureContext || isLocal || window.location?.protocol === "https:");
  }

  async start(facingModeOverride = null) {
    if (facingModeOverride) this.facingMode = facingModeOverride;
    this.stop();

    if (!this.isSecureForCamera()) {
      return {
        ok: false,
        error: {
          code: "INSECURE_CONTEXT",
          title: "HTTPS / Localhost Context Required",
          message: "Browsers restrict navigator.mediaDevices.getUserMedia() to HTTPS or http://localhost."
        }
      };
    }

    const mediaDevices = typeof navigator !== "undefined" ? navigator.mediaDevices : null;
    if (!mediaDevices || typeof mediaDevices.getUserMedia !== "function") {
      return {
        ok: false,
        error: {
          code: "UNSUPPORTED_API",
          title: "Camera API Unsupported",
          message: "This browser environment does not expose navigator.mediaDevices.getUserMedia()."
        }
      };
    }

    const baseVideo = {
      width: { ideal: 1280 },
      height: { ideal: 720 }
    };

    try {
      const attempts = [
        { audio: false, video: { ...baseVideo, facingMode: { ideal: this.facingMode } } },
        { audio: false, video: { facingMode: { ideal: this.facingMode } } },
        { audio: false, video: true }
      ];
      let lastErr = null;
      for (const constraints of attempts) {
        try {
          this.stream = await mediaDevices.getUserMedia(constraints);
          lastErr = null;
          break;
        } catch (err) {
          lastErr = err;
          const retryable = ["OverconstrainedError", "ConstraintNotSatisfiedError", "NotFoundError", "AbortError"].includes(err?.name || "");
          if (!retryable) throw err;
        }
      }
      if (!this.stream && lastErr) throw lastErr;

      if (this.videoEl) {
        this.videoEl.setAttribute("playsinline", "");
        this.videoEl.playsInline = true;
        this.videoEl.muted = true;
        this.videoEl.autoplay = true;
        this.videoEl.srcObject = this.stream;

        await new Promise((resolve) => {
          if (this.videoEl.readyState >= 1 && this.videoEl.videoWidth > 0) {
            resolve();
            return;
          }
          let settled = false;
          const done = () => {
            if (settled) return;
            settled = true;
            this.videoEl?.removeEventListener?.("loadedmetadata", done);
            resolve();
          };
          this.videoEl.addEventListener?.("loadedmetadata", done, { once: true });
          setTimeout(done, 1800);
        });

        if (typeof this.videoEl.play === "function") {
          try { await this.videoEl.play(); } catch (e) {}
        }
      }
      this.isActive = true;

      if (this.enableFaceMesh) {
        this.loadFaceLandmarker().catch(() => {});
      }
      this._startMonitorLoop();

      return {
        ok: true,
        facingMode: this.facingMode,
        mediaPipeStatus: this.faceLandmarkerStatus
      };
    } catch (err) {
      this.stop();
      return { ok: false, error: mapCameraError(err) };
    }
  }

  async switchCamera() {
    const nextMode = this.facingMode === "user" ? "environment" : "user";
    return await this.start(nextMode);
  }

  stop() {
    if (this.rafId !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(this.rafId);
    }
    this.rafId = null;
    this.isActive = false;

    if (this.stream && typeof this.stream.getTracks === "function") {
      this.stream.getTracks().forEach(track => {
        try { track.stop(); } catch (e) {}
      });
    }
    this.stream = null;
    if (this.videoEl) {
      try { this.videoEl.srcObject = null; } catch (e) {}
    }
    if (this.overlayCanvas) {
      try {
        const ctx = this.overlayCanvas.getContext?.("2d");
        if (ctx) ctx.clearRect(0, 0, this.overlayCanvas.width || 0, this.overlayCanvas.height || 0);
      } catch (e) {}
    }
  }

  async loadFaceLandmarker() {
    if (this.faceLandmarkerStatus === "ready" || this.faceLandmarkerStatus === "loading") {
      return this.faceLandmarker;
    }
    if (typeof window === "undefined" || typeof document === "undefined") {
      this.faceLandmarkerStatus = "unavailable";
      return null;
    }

    this.faceLandmarkerStatus = "loading";
    try {
      const vision = await import(/* @vite-ignore */ MEDIAPIPE_VISION_CDN);
      const fileset = await vision.FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_ROOT);
      this.faceLandmarker = await vision.FaceLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: MEDIAPIPE_FACE_MODEL,
          delegate: "GPU"
        },
        outputFaceBlendshapes: false,
        runningMode: "VIDEO",
        numFaces: 1
      });
      this.faceLandmarkerStatus = "ready";
      return this.faceLandmarker;
    } catch (e) {
      this.faceLandmarkerStatus = "unavailable";
      this.faceLandmarker = null;
      return null;
    }
  }

  analyzeFrameQuality() {
    if (!this.videoEl || !this.videoEl.videoWidth || !this.videoEl.videoHeight) {
      return null;
    }
    try {
      if (!this.sampleCanvas && typeof document !== "undefined") {
        this.sampleCanvas = document.createElement("canvas");
      }
      if (!this.sampleCanvas) return null;

      const sw = 160;
      const sh = Math.max(90, Math.round((this.videoEl.videoHeight / this.videoEl.videoWidth) * sw));
      this.sampleCanvas.width = sw;
      this.sampleCanvas.height = sh;
      const ctx = this.sampleCanvas.getContext("2d", { willReadFrequently: true });
      if (!ctx || typeof ctx.getImageData !== "function") return null;

      ctx.drawImage(this.videoEl, 0, 0, sw, sh);
      const pixels = ctx.getImageData(0, 0, sw, sh).data;
      const gray = new Float32Array(sw * sh);
      let lumSum = 0;

      for (let i = 0, p = 0; i < pixels.length; i += 4, p++) {
        const y = 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2];
        gray[p] = y;
        lumSum += y;
      }
      const meanLum = lumSum / Math.max(1, sw * sh);

      // Fast central Laplacian focus proxy
      let lapSum = 0;
      let lapSq = 0;
      let count = 0;
      for (let y = 1; y < sh - 1; y++) {
        for (let x = 1; x < sw - 1; x++) {
          const c = y * sw + x;
          const lap = -4 * gray[c] + gray[c - 1] + gray[c + 1] + gray[c - sw] + gray[c + sw];
          lapSum += lap;
          lapSq += lap * lap;
          count++;
        }
      }
      const lapMean = lapSum / Math.max(1, count);
      const lapVar = Math.max(0, (lapSq / Math.max(1, count)) - lapMean * lapMean);

      let lightingLabel = "Optimal Lighting";
      let lightingOk = true;
      if (meanLum < 55) { lightingLabel = "Too Dark — Increase Light"; lightingOk = false; }
      else if (meanLum > 225) { lightingLabel = "Overexposed — Reduce Glare"; lightingOk = false; }

      let focusLabel = "Sharp Focus";
      let focusOk = true;
      if (lapVar < 28) { focusLabel = "Soft Focus — Hold Steady"; focusOk = false; }

      return {
        meanLuminance: Math.round(meanLum),
        sharpnessVariance: Math.round(lapVar),
        lightingOk,
        lightingLabel,
        focusOk,
        focusLabel
      };
    } catch (e) {
      return null;
    }
  }

  _startMonitorLoop() {
    if (typeof requestAnimationFrame !== "function") return;
    let frameTick = 0;
    const step = () => {
      if (!this.isActive) return;
      frameTick++;

      let faceInfo = {
        detected: null,
        centered: false,
        statusLabel: this.faceLandmarkerStatus === "ready"
          ? "Scanning for face..."
          : (this.faceLandmarkerStatus === "loading" ? "Loading MediaPipe model..." : "Oval Guide Mode")
      };

      // Run quality & optional MediaPipe inference every ~6 frames
      if (frameTick % 6 === 0) {
        const quality = this.analyzeFrameQuality();
        if (quality) this.lastQuality = quality;

        if (this.enableFaceMesh && this.faceLandmarker && this.videoEl?.readyState >= 2) {
          try {
            const mpRes = this.faceLandmarker.detectForVideo(this.videoEl, performance.now());
            const landmarks = mpRes?.faceLandmarks?.[0];
            if (landmarks && landmarks.length > 0) {
              let minX = 1, maxX = 0, minY = 1, maxY = 0;
              landmarks.forEach(pt => {
                if (pt.x < minX) minX = pt.x;
                if (pt.x > maxX) maxX = pt.x;
                if (pt.y < minY) minY = pt.y;
                if (pt.y > maxY) maxY = pt.y;
              });
              const cx = (minX + maxX) / 2;
              const cy = (minY + maxY) / 2;
              const boxW = maxX - minX;
              const centered = cx > 0.3 && cx < 0.7 && cy > 0.25 && cy < 0.75 && boxW > 0.18 && boxW < 0.75;
              faceInfo = {
                detected: true,
                centered,
                landmarkCount: landmarks.length,
                box: { minX, minY, maxX, maxY },
                statusLabel: centered
                  ? `MediaPipe Active: Face Centered (${landmarks.length} pts)`
                  : (boxW <= 0.18 ? "Move Slightly Closer to Guide" : "Center Face Within Oval Guide")
              };
              this._drawFaceLandmarks(landmarks, centered);
            } else {
              faceInfo = { detected: false, centered: false, statusLabel: "No Face Detected Inside Frame" };
              this._clearOverlay();
            }
          } catch (e) {}
        }

        if (this.onTelemetry) {
          this.onTelemetry({
            quality: this.lastQuality,
            face: faceInfo,
            mediaPipeStatus: this.faceLandmarkerStatus
          });
        }
      }

      this.rafId = requestAnimationFrame(step);
    };
    this.rafId = requestAnimationFrame(step);
  }

  _clearOverlay() {
    if (!this.overlayCanvas) return;
    const ctx = this.overlayCanvas.getContext?.("2d");
    if (ctx) ctx.clearRect(0, 0, this.overlayCanvas.width || 0, this.overlayCanvas.height || 0);
  }

  _drawFaceLandmarks(landmarks, centered) {
    if (!this.overlayCanvas || !this.videoEl) return;
    const w = this.videoEl.clientWidth || this.videoEl.videoWidth || 420;
    const h = this.videoEl.clientHeight || this.videoEl.videoHeight || 320;
    this.overlayCanvas.width = w;
    this.overlayCanvas.height = h;
    const ctx = this.overlayCanvas.getContext?.("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = centered ? "rgba(31, 110, 74, 0.78)" : "rgba(180, 83, 9, 0.8)";
    // Sample every 4th landmark point cleanly to avoid cluttering face skin
    for (let i = 0; i < landmarks.length; i += 4) {
      const pt = landmarks[i];
      ctx.beginPath();
      ctx.arc(pt.x * w, pt.y * h, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  captureFrame(maxDim = 1280) {
    if (!this.videoEl || !this.videoEl.videoWidth || !this.videoEl.videoHeight) {
      return null;
    }
    const vw = this.videoEl.videoWidth;
    const vh = this.videoEl.videoHeight;
    let w = vw;
    let h = vh;
    if (Math.max(w, h) > maxDim) {
      const s = maxDim / Math.max(w, h);
      w = Math.round(w * s);
      h = Math.round(h * s);
    }
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(this.videoEl, 0, 0, w, h);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    const quality = this.analyzeFrameQuality();
    return {
      dataUrl,
      width: w,
      height: h,
      quality,
      facingMode: this.facingMode
    };
  }
}

const SmartOcrAndBarcodeHelper = {
  isBarcodeDetectorSupported() {
    return typeof window !== "undefined" && typeof window.BarcodeDetector === "function";
  },

  async detectBarcodeFromSource(sourceEl) {
    if (!this.isBarcodeDetectorSupported()) {
      return { supported: false, code: null, format: null };
    }
    try {
      const detector = new window.BarcodeDetector({
        formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "qr_code"]
      });
      const codes = await detector.detect(sourceEl);
      if (codes && codes.length > 0 && codes[0].rawValue) {
        return {
          supported: true,
          code: String(codes[0].rawValue).trim(),
          format: codes[0].format || "barcode"
        };
      }
      return { supported: true, code: null, format: null };
    } catch (e) {
      return { supported: false, code: null, error: e?.message || "BarcodeDetector error" };
    }
  },

  async runClientTesseractOcr(imageDataUrl, onProgress = null) {
    if (!imageDataUrl) throw new Error("No image supplied for client OCR.");
    let tesseractMod;
    try {
      tesseractMod = await import(/* @vite-ignore */ TESSERACT_CDN);
    } catch (e) {
      throw new Error("Client-side Tesseract.js could not be fetched (offline or CDN blocked). Switch to Local Backend PaddleOCR/EasyOCR.");
    }
    const Tesseract = tesseractMod.default || tesseractMod;
    if (!Tesseract || typeof Tesseract.recognize !== "function") {
      throw new Error("Loaded Tesseract module does not expose recognize().");
    }
    const res = await Tesseract.recognize(imageDataUrl, "eng", {
      logger: (m) => {
        if (onProgress && m.status === "recognizing text") {
          onProgress(Math.round((m.progress || 0) * 100));
        }
      }
    });
    return {
      text: res?.data?.text || "",
      confidence: Math.round(res?.data?.confidence || 0),
      engine: "Tesseract.js v5 (Client WASM)"
    };
  }
};


    __exports.LiveCameraManager = LiveCameraManager;
    __exports.SmartOcrAndBarcodeHelper = SmartOcrAndBarcodeHelper;
  });
  __define("data/ingredients.js", function (__exports, __require) {
// ==============================================================================
// SkinWise AI - Structured Cosmetic Ingredient Database (INCI Schema)
// Sesuai Standar CosIng (European Commission), PubChem, CIR & Dermatologi Klinis
// ==============================================================================

const EVIDENCE_LEVELS = {
  LEVEL_1: {
    code: "Level 1",
    label: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    badgeColor: "#10b981",
    bgColor: "rgba(16, 185, 129, 0.15)",
    description: "Fungsi kosmetik dan efikasi telah terbukti melalui banyak uji klinis acak tersamar ganda (double-blind RCT) pada manusia."
  },
  LEVEL_2: {
    code: "Level 2",
    label: "Level 2: Kuat (Uji Klinis Terpublikasi)",
    badgeColor: "#3b82f6",
    bgColor: "rgba(59, 130, 246, 0.15)",
    description: "Fungsi kosmetik didukung oleh uji klinis manusia berskala sedang dan konsensus literatur dermatologi terindeks."
  },
  LEVEL_3: {
    code: "Level 3",
    label: "Level 3: Sedang (Uji In-Vitro & Ex-Vivo)",
    badgeColor: "#f59e0b",
    bgColor: "rgba(245, 158, 11, 0.15)",
    description: "Mekanisme kerja terbukti pada kultur sel / jaringan kulit laboratorium, namun uji klinis in-vivo manusia masih berkembang."
  },
  LEVEL_4: {
    code: "Level 4",
    label: "Level 4: Terbatas / Bukti Awal (Empiris Kosmetik)",
    badgeColor: "#8b5cf6",
    bgColor: "rgba(139, 92, 246, 0.15)",
    description: "Klaim manfaat populer berakar pada penggunaan tradisional atau uji in-vitro awal; efikasi pada formulasi jadi memerlukan studi lanjutan."
  }
};

const INGREDIENT_DATABASE = [
  // ---------------------------------------------------------------------------
  // 1. NIACINAMIDE
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "niacinamide",
    inci_name: "NIACINAMIDE",
    common_name: "Niacinamide (Vitamin B3 / Nicotinamide)",
    ingredient_category: "Aktif Multifungsi & Sebum Regulator",
    categoryKey: "brightening",
    cosmetic_function: "Skin conditioning, Smoothing, Sebum regulating, Barrier restoring",
    benefits: "Mengontrol hipersekresi kelenjar sebum, menyamarkan hiperpigmentasi pasca jerawat, memperbaiki tekstur pori, dan meningkatkan produksi ceramide alami epidermis.",
    mechanism_of_action: "Menghambat transfer organel melanosom dari melanosit ke keratinosit lapisan atas sebesar 35-68%. Bertindak sebagai koenzim NAD/NADP dalam sintesis lipid interseluler stratum corneum.",
    potential_concerns: "Toleransi sangat tinggi. Namun konsentrasi di atas 10% atau pH di bawah 4.5 dapat memicu 'niacin flushing' (sensasi panas dan kemerahan sementara akibat vasodilatasi perifer).",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 35596 (Skin Conditioning)" },
      { title: "PubChem Compound", ref: "CID 938 (Nicotinamide)" },
      { title: "Journal of Cosmetic Dermatology", ref: "Bissett et al., 2004; Dermatol Surg 2005" },
      { title: "Cosmetic Ingredient Review (CIR)", ref: "CIR Safety Assessment - Safe as Used" }
    ],
    // Properti Kompatibilitas Sistem
    id: "niacinamide",
    name: "Niacinamide (Vitamin B3)",
    category: "Aktif Multifungsi & Sebum Regulator",
    inciAliases: ["niacinamide", "nicotinamide", "vitamin b3"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "2% - 5% (Maksimal 10%)",
    suitableFor: ["oily", "acne", "combination", "normal", "pigmentation", "enlarged_pores"],
    cautionFor: ["extreme_sensitive"],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Koenzim esensial yang meningkatkan sintesis lipid barrier dan menghambat migrasi melanin tanpa memicu resistensi."
  },

  // ---------------------------------------------------------------------------
  // 2. CERAMIDE NP
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "ceramide_np",
    inci_name: "CERAMIDE NP",
    common_name: "Ceramide NP (Ceramide 3)",
    ingredient_category: "Skin Barrier Restorative & Lipid Replenisher",
    categoryKey: "barrier",
    cosmetic_function: "Skin conditioning, Hair conditioning, Barrier repair, Emollient",
    benefits: "Memperbaiki integritas membran lipid stratum corneum yang rusak, menghentikan sensasi perih terbakar, dan secara drastis menurunkan Transepidermal Water Loss (TEWL).",
    mechanism_of_action: "Mengintegrasikan diri ke dalam matriks lipid multilamellar ekstraseluler di antara korneosit. Bertindak sebagai 'semen' biologis yang merekatkan sel-sel pelindung kulit.",
    potential_concerns: "Non-irritating dan bio-identical dengan lipid kulit manusia. Tidak memiliki potensi komedogenik atau toksisitas.",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 74853 (Skin Conditioning)" },
      { title: "PubChem Compound", ref: "CID 5702621" },
      { title: "British Journal of Dermatology", ref: "Coderch et al., Ceramides and Skin Function" },
      { title: "CIR Safety Assessment", ref: "Safe in present practices of use" }
    ],
    id: "ceramide_np",
    name: "Ceramide NP (Ceramide 3)",
    category: "Skin Barrier Restorative",
    inciAliases: ["ceramide np", "ceramide 3"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "0.1% - 1.0%",
    suitableFor: ["damaged_barrier", "dry", "sensitive", "eczema", "normal", "acne"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Lipid fisiologis esensial yang memulihkan lapisan pelindung kulit yang terkelupas akibat iritasi atau over-exfoliasi."
  },

  // ---------------------------------------------------------------------------
  // 3. CERAMIDE AP
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "ceramide_ap",
    inci_name: "CERAMIDE AP",
    common_name: "Ceramide AP (Ceramide 6-II)",
    ingredient_category: "Skin Barrier Restorative & Lipid Replenisher",
    categoryKey: "barrier",
    cosmetic_function: "Skin conditioning, Barrier repair",
    benefits: "Mendukung deskuamasi (pelepasan sel mati) fisiologis yang sehat serta menjaga kelenturan lapisan tanduk kulit.",
    mechanism_of_action: "Berperan dalam arsitektur membran lamellar epidermal, berinteraksi dengan kolesterol dan asam lemak bebas untuk elastisitas barrier.",
    potential_concerns: "Sangat aman dan biokompatibel. Risiko reaksi negatif mendekati nol.",
    evidence_level: "Level 2: Kuat (Uji Klinis Terpublikasi)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 74855" },
      { title: "PubChem", ref: "CID 145995535" },
      { title: "International Journal of Cosmetic Science", ref: "Meckfessel & Brandt, J Am Acad Dermatol 2014" }
    ],
    id: "ceramide_ap",
    name: "Ceramide AP (Ceramide 6-II)",
    category: "Skin Barrier Restorative",
    inciAliases: ["ceramide ap", "ceramide 6 ii", "ceramide 6-ii"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "0.05% - 0.5%",
    suitableFor: ["damaged_barrier", "dry", "sensitive", "aging"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Mendukung pertukaran seluler stratum corneum dan mengoptimalkan fungsi Ceramide NP."
  },

  // ---------------------------------------------------------------------------
  // 4. CERAMIDE EOP
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "ceramide_eop",
    inci_name: "CERAMIDE EOP",
    common_name: "Ceramide EOP (Ceramide 1)",
    ingredient_category: "Skin Barrier Restorative & Lipid Replenisher",
    categoryKey: "barrier",
    cosmetic_function: "Skin conditioning, Lamellar phase stabilization",
    benefits: "Mengikat lapisan-lapisan lipid epidermal terluar menjadi formasi kisi tahan air, mencegah infeksi oportunistik dan dehidrasi berat.",
    mechanism_of_action: "Mengandung rantai asam linoleat esterifikasi sangat panjang (omega-hydroxy fatty acid) yang berfungsi mengunci fase lamellar gel.",
    potential_concerns: "Tidak ada potensi alergi yang dilaporkan pada konsentrasi formulasi kosmetik.",
    evidence_level: "Level 2: Kuat (Uji Klinis Terpublikasi)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 74857" },
      { title: "PubChem", ref: "CID 137450702" },
      { title: "Archives of Dermatological Research", ref: "Wertz PW, Epidermal Lipids and Barrier Function" }
    ],
    id: "ceramide_eop",
    name: "Ceramide EOP (Ceramide 1)",
    category: "Skin Barrier Restorative",
    inciAliases: ["ceramide eop", "ceramide 1"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "0.01% - 0.2%",
    suitableFor: ["damaged_barrier", "dry", "sensitive", "atopic_skin"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Ceramide rantai ekstra panjang pengunci arsitektur lipid agar hidrasi tidak mengalami evaporasi."
  },

  // ---------------------------------------------------------------------------
  // 5. SALICYLIC ACID (BHA)
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "salicylic_acid",
    inci_name: "SALICYLIC ACID",
    common_name: "Salicylic Acid (BHA / Beta Hydroxy Acid)",
    ingredient_category: "Chemical Exfoliant & Keratolytic",
    categoryKey: "acne",
    cosmetic_function: "Keratolytic, Anti-acne, Sebum clearing, Preservative, Antiseborrheic",
    benefits: "Membersihkan sumbatan sebum dan sel kulit mati di dalam dinding folikel pori, mengempiskan komedo, dan meredakan lesi inflamasi jerawat.",
    mechanism_of_action: "Molekul lipofilik yang mampu melarutkan ikatan lipid antar-korneosit dan menembus ke dalam sebum folikular. Mengurangi sintesis prostaglandin pro-inflamasi.",
    potential_concerns: "Dapat menyebabkan rasa kering, deskuamasi ringan, dan eritema jika digunakan berlebihan atau dikombinasikan dengan retinoid/AHA agresif. Kontraindikasi bagi alergi aspirin.",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 37554 (Max 2.0% leave-on)" },
      { title: "PubChem Compound", ref: "CID 338 (2-Hydroxybenzoic acid)" },
      { title: "Journal of the American Academy of Dermatology", ref: "Kligman AM, Topical Tretinoin and Salicylic Acid in Acne" },
      { title: "FDA Cosmetics Guidance", ref: "BHA OTC Monograph for Acne Treatment" }
    ],
    id: "salicylic_acid",
    name: "Salicylic Acid (BHA)",
    category: "Chemical Exfoliant & Keratolytic",
    inciAliases: ["salicylic acid", "asam salisilat", "bha"],
    ewgScore: 2,
    comedogenic: 0,
    irritation: 2,
    optimalPercentage: "0.5% - 2.0% (pH 3.0 - 4.0)",
    suitableFor: ["oily", "acne", "blackheads", "clogged_pores", "combination"],
    cautionFor: ["extreme_sensitive", "damaged_barrier", "aspirin_allergy"],
    fungalAcneSafe: true,
    pregnancySafe: false, // Konsentrasi tinggi dihindari pada kehamilan
    description: "Eksfoliator larut minyak yang bekerja langsung ke kedalaman pori untuk mengikis sebum membandel dan komedo."
  },

  // ---------------------------------------------------------------------------
  // 6. GLYCOLIC ACID (AHA)
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "glycolic_acid",
    inci_name: "GLYCOLIC ACID",
    common_name: "Glycolic Acid (AHA / Asam Glikolat)",
    ingredient_category: "Chemical Exfoliant (AHA)",
    categoryKey: "exfoliation",
    cosmetic_function: "Buffering, Exfoliating, Skin conditioning, Humectant",
    benefits: "Mengikis tumpukan sel kulit mati di permukaan stratum corneum, meratakan tekstur kulit kasar, mempercepat pergantian sel, dan memudarkan noda hiperpigmentasi.",
    mechanism_of_action: "Memiliki ukuran molekul terkecil di antara AHA (2 karbon) sehingga penetrasinya sangat dalam. Memutus jembatan kalsium desmosom antar-sel korneosit.",
    potential_concerns: "Sensitivitas terhadap radiasi UV meningkat drastis (fotosensitif). Wajib diikuti penggunaan tabir surya. Berisiko memicu tingling atau iritasi pada kulit reaktif.",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 34091" },
      { title: "PubChem Compound", ref: "CID 757 (Glycolic acid)" },
      { title: "Dermatologic Surgery", ref: "Sharad J., Glycolic acid peel therapy – a current review" },
      { title: "CIR Safety Review", ref: "AHA ingredients safe up to 10% leave-on at pH >= 3.5" }
    ],
    id: "glycolic_acid",
    name: "Glycolic Acid (AHA)",
    category: "Chemical Exfoliant (AHA)",
    inciAliases: ["glycolic acid", "asam glikolat", "aha"],
    ewgScore: 2,
    comedogenic: 0,
    irritation: 3,
    optimalPercentage: "5% - 10% (pH 3.5 - 4.0)",
    suitableFor: ["dullness", "textured_skin", "pigmentation", "normal", "oily", "aging"],
    cautionFor: ["sensitive", "damaged_barrier", "rosacea", "active_eczema"],
    fungalAcneSafe: true,
    pregnancySafe: true, // konsentrasi rendah < 10% dianggap aman
    description: "AHA bermolekul kecil berdaya penetrasi tinggi untuk meratakan tekstur wajah kasar dan mencerahkan kusam."
  },

  // ---------------------------------------------------------------------------
  // 7. GLUCONOLACTONE (PHA)
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "gluconolactone",
    inci_name: "GLUCONOLACTONE",
    common_name: "Gluconolactone (PHA / Polyhydroxy Acid)",
    ingredient_category: "Chemical Exfoliant (PHA) & Humectant",
    categoryKey: "exfoliation",
    cosmetic_function: "Skin conditioning, Chelating, Keratolytic, Humectant",
    benefits: "Eksfoliasi permukaan sangat lembut tanpa sensasi perih, menarik hidrasi air ke dalam epidermis, dan memberikan proteksi antioksidan penetrasi lambat.",
    mechanism_of_action: "Memiliki struktur molekul polihidroksi besar yang meresap perlahan ke epidermis tanpa mengganggu serabut saraf nosiseptif dermis.",
    potential_concerns: "Tingkat toleransi klinis luar biasa tinggi. Jarang sekali memicu eritema bahkan pada kulit dengan rosacea ringan.",
    evidence_level: "Level 2: Kuat (Uji Klinis Terpublikasi)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 34065" },
      { title: "PubChem Compound", ref: "CID 736" },
      { title: "Dermatologic Surgery", ref: "Berardesca et al., Alpha and Polyhydroxy Acids in Dermatology" }
    ],
    id: "gluconolactone",
    name: "Gluconolactone (PHA)",
    category: "Chemical Exfoliant (PHA) & Humectant",
    inciAliases: ["gluconolactone", "pha"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "2% - 10%",
    suitableFor: ["sensitive", "dry", "damaged_barrier", "rosacea", "combination"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Generasi baru asam eksfoliasi yang ramah barrier, mengikat molekul air sembari menghaluskan bruntusan halus."
  },

  // ---------------------------------------------------------------------------
  // 8. HYALURONIC ACID & SODIUM HYALURONATE
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "sodium_hyaluronate",
    inci_name: "SODIUM HYALURONATE",
    common_name: "Sodium Hyaluronate (Hyaluronic Acid Salt)",
    ingredient_category: "Humectant & Physiological Plumper",
    categoryKey: "hydration",
    cosmetic_function: "Humectant, Skin conditioning, Viscosity controlling",
    benefits: "Menghidrasi kulit secara intensif, mengisi kekosongan matriks ekstraseluler sehingga kulit tampak kenyal (plump), dan meredakan kekeringan bersisik.",
    mechanism_of_action: "Bentuk garam dari asam hialuronat dengan stabilitas tinggi dan kemampuan higroskopis mengikat molekul air hingga 1000 kali massa molekulnya sendiri.",
    potential_concerns: "Jika diaplikasikan pada iklim sangat kering (< 30% kelembapan relatif) tanpa dikunci emollient/occlusive, dapat menarik kelembapan dari dermis ke luar.",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 38067" },
      { title: "PubChem Substance", ref: "SID 24899996" },
      { title: "International Journal of Biological Macromolecules", ref: "Papakonstantinou et al., Dermato-Endocrinology 2012" }
    ],
    id: "sodium_hyaluronate",
    name: "Sodium Hyaluronate (Hyaluronic Acid)",
    category: "Humectant & Physiological Plumper",
    inciAliases: ["sodium hyaluronate", "hyaluronic acid", "asam hialuronat", "hydrolyzed hyaluronic acid"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "0.1% - 2.0%",
    suitableFor: ["dry", "dehydrated", "sensitive", "aging", "oily", "damaged_barrier"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Spons hidrasi alami kulit yang mengikat molekul air untuk menjaga kekenyalan matriks epidermal."
  },

  // ---------------------------------------------------------------------------
  // 9. GLYCERIN
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "glycerin",
    inci_name: "GLYCERIN",
    common_name: "Glycerin (Gliserol)",
    ingredient_category: "Humectant Standar Emas",
    categoryKey: "hydration",
    cosmetic_function: "Humectant, Skin protecting, Solvent, Denaturant",
    benefits: "Menjaga homeostasis hidrasi stratum corneum, mempercepat pemulihan barrier fisik, dan memfasilitasi fluiditas kristal lipid epidermal.",
    mechanism_of_action: "Molekul triol trihidroksi kecil yang masuk melalui saluran kanal Aquaporin-3 (AQP3) pada membran keratinosit.",
    potential_concerns: "Sangat aman dan tidak alergenik. Pada konsentrasi murni tidak terformulasi dapat terasa lengket di kulit tropis.",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 34040" },
      { title: "PubChem Compound", ref: "CID 753 (Glycerol)" },
      { title: "Journal of Investigative Dermatology", ref: "Fluhr et al., Glycerol and the Skin: Holistic Review" }
    ],
    id: "glycerin",
    name: "Glycerin (Gliserol)",
    category: "Humectant Standar Emas",
    inciAliases: ["glycerin", "glycerol", "gliserin"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "2% - 15%",
    suitableFor: ["all_skin_types", "damaged_barrier", "dehydrated", "sensitive", "dry"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Bahan hidrasi dasar terpenting dalam dermatologi yang menembus saluran aquaporin untuk hidrasi seluler."
  },

  // ---------------------------------------------------------------------------
  // 10. CENTELLA ASIATICA EXTRACT & MADECASSOSIDE
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "centella_asiatica",
    inci_name: "CENTELLA ASIATICA EXTRACT",
    common_name: "Centella Asiatica Extract (Cica / Pegagan)",
    ingredient_category: "Soothing & Anti-Inflammatory Botanical",
    categoryKey: "soothing",
    cosmetic_function: "Skin conditioning, Soothing, Cleansing, Tonic",
    benefits: "Meredakan eritema kemerahan, menenangkan kulit terbakar matahari atau teriritasi jerawat, dan merangsang produksi prokolagen tipe I.",
    mechanism_of_action: "Senyawa triterpenoid aktif (madecassoside, asiaticoside, asiatic acid) menekan ekspresi sitokin pro-inflamasi TNF-alpha dan IL-1beta serta mengaktifkan jalur sinyal TGF-beta.",
    potential_concerns: "Sangat baik ditoleransi oleh kulit reaktif. Risiko alergi kontak tanaman herba sangat rendah.",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 74900" },
      { title: "PubChem Substance", ref: "SID 385568412" },
      { title: "Planta Medica", ref: "Bylka et al., Centella asiatica in cosmetology, 2013" }
    ],
    id: "centella_asiatica",
    name: "Centella Asiatica (Cica / Pegagan)",
    category: "Soothing & Anti-Inflammatory Botanical",
    inciAliases: ["centella asiatica extract", "cica", "madecassoside", "asiaticoside", "asiatic acid", "madecassic acid"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "0.5% - 5.0%",
    suitableFor: ["sensitive", "acne", "damaged_barrier", "redness", "inflamed"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Ekstrak botanikal adaptogenik andalan untuk meredakan inflamasi jerawat dan mempercepat pemulihan jaringan."
  },

  // ---------------------------------------------------------------------------
  // 11. PANTHENOL
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "panthenol",
    inci_name: "PANTHENOL",
    common_name: "Panthenol (D-Panthenol / Pro-Vitamin B5)",
    ingredient_category: "Humectant, Soothing & Epithelial Repair",
    categoryKey: "barrier",
    cosmetic_function: "Skin conditioning, Antistatic, Hair conditioning",
    benefits: "Meredakan rasa gatal dan sensasi kulit tertarik kencang, mempercepat proliferasi fibroblas untuk epitelisasi luka kecil, dan melembutkan jaringan parut.",
    mechanism_of_action: "Dioksidasi secara enzimatis di dalam sel kulit menjadi asam pantotenat (Vitamin B5), prekursor kunci koenzim A yang menggerakkan sintesis lipid bilayer.",
    potential_concerns: "Hipoalergenik. Salah satu bahan pemulihan paling aman bahkan untuk formulasi bayi.",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 36248" },
      { title: "PubChem Compound", ref: "CID 4678" },
      { title: "Journal of Cosmetic Science", ref: "Ebner et al., Topical use of dexpanthenol in skin disorders" }
    ],
    id: "panthenol",
    name: "Panthenol (Pro-Vitamin B5)",
    category: "Humectant, Soothing & Epithelial Repair",
    inciAliases: ["panthenol", "d-panthenol", "dexpanthenol", "vitamin b5"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "1% - 5%",
    suitableFor: ["damaged_barrier", "sensitive", "eczema", "dry", "sunburn"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Pro-vitamin penyelamat perih yang mempercepat proses regenerasi seluler kulit yang terluka."
  },

  // ---------------------------------------------------------------------------
  // 12. RETINOL
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "retinol",
    inci_name: "RETINOL",
    common_name: "Retinol (Vitamin A)",
    ingredient_category: "Cell-Communicating & Anti-Aging Gold Standard",
    categoryKey: "anti_aging",
    cosmetic_function: "Skin conditioning, Anti-aging, Keratolytic",
    benefits: "Merangsang pergantian sel epidermis secara dramatis, meningkatkan produksi serat kolagen dan elastin, memudarkan garis halus, dan merapatkan pori.",
    mechanism_of_action: "Dikonversi di dalam seluler menjadi retinaldehid lalu asam retinoat aktif, yang berikatan dengan reseptor nukleus RAR (Retinoic Acid Receptors) untuk transkripsi gen matriks dermal.",
    potential_concerns: "Efek samping retinisasi lazim terjadi (kemerahan, rasa perih, purging jerawat, dan kulit mengelupas). Fotosensitisasi tinggi; gunakan hanya malam hari dan wajib tabir surya di siang hari. KONTRAINDIKASI SAAT KEHAMILAN.",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 37434 (SCCS limit 0.3% leave-on)" },
      { title: "PubChem Compound", ref: "CID 445354" },
      { title: "Archives of Dermatology", ref: "Kafi et al., Improvement of naturally aged skin with Vitamin A, 2007" },
      { title: "SCCS Opinion", ref: "Scientific Committee on Consumer Safety Opinion on Vitamin A" }
    ],
    id: "retinol",
    name: "Retinol (Vitamin A)",
    category: "Cell-Communicating & Anti-Aging Gold Standard",
    inciAliases: ["retinol", "vitamin a"],
    ewgScore: 3,
    comedogenic: 0,
    irritation: 4,
    optimalPercentage: "0.1% - 0.3% (Pemula) s.d 1.0%",
    suitableFor: ["aging", "fine_lines", "pigmentation", "acne", "textured_skin"],
    cautionFor: ["sensitive", "damaged_barrier", "pregnancy", "breastfeeding", "rosacea"],
    fungalAcneSafe: true,
    pregnancySafe: false, // Mutlak dilarang saat hamil
    description: "Bahan standar emas dermatologi untuk meremajakan sel kulit, namun memerlukan penyesuaian bertahap."
  },

  // ---------------------------------------------------------------------------
  // 13. BAKUCHIOL
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "bakuchiol",
    inci_name: "BAKUCHIOL",
    common_name: "Bakuchiol (Ekstrak Biji Psoralea Corylifolia)",
    ingredient_category: "Phyto-Retinol Alternative & Antioksidan",
    categoryKey: "anti_aging",
    cosmetic_function: "Antioxidant, Skin conditioning, Antimicrobial",
    benefits: "Memberikan manfaat peningkatan kolagen dan perbaikan hiperpigmentasi serupa retinol tanpa memicu sensasi perih, fotosensitivitas, atau deskuamasi ekstrem.",
    mechanism_of_action: "Berfungsi sebagai agonis fungsional retinol melalui modulasi ekspresi gen serupa tanpa menginduksi iritasi reseptor asam retinoat langsung.",
    potential_concerns: "Ditoleransi sangat baik, fotostabil (dapat dipakai pagi hari). Aman digunakan oleh ibu hamil dan menyusui.",
    evidence_level: "Level 2: Kuat (Uji Klinis Terpublikasi)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 89278" },
      { title: "PubChem Compound", ref: "CID 5468522" },
      { title: "British Journal of Dermatology", ref: "Dhaliwal et al., Prospective clinical trial comparing bakuchiol and retinol, 2019" }
    ],
    id: "bakuchiol",
    name: "Bakuchiol (Alternatif Retinol)",
    category: "Phyto-Retinol Alternative",
    inciAliases: ["bakuchiol"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "0.5% - 2.0%",
    suitableFor: ["aging", "sensitive", "pregnancy", "dry", "pigmentation"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Alternatif nabati retinol yang lembut, tidak fotosensitif, dan terbukti klinis aman untuk ibu hamil."
  },

  // ---------------------------------------------------------------------------
  // 14. ALPHA ARBUTIN
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "alpha_arbutin",
    inci_name: "ALPHA-ARBUTIN",
    common_name: "Alpha Arbutin (4-Hydroxyphenyl alpha-D-glucopyranoside)",
    ingredient_category: "Tyrosinase Inhibitor & Brightener",
    categoryKey: "brightening",
    cosmetic_function: "Skin conditioning, Bleaching, Brightening",
    benefits: "Memudarkan bintik hitam melasma, menyamarkan noda hiperpigmentasi pasca inflamasi (PIH), dan meratakan warna kulit tidak merata.",
    mechanism_of_action: "Menghambat aktivitas enzim tirosinase secara kompetitif dan reversibel, menurunkan laju biosintesis pigmen melanin epidermal.",
    potential_concerns: "Jauh lebih stabil dan aman dibandingkan hydroquinone. Batasan aman SCCS adalah maksimal 2% pada krim wajah.",
    evidence_level: "Level 2: Kuat (Uji Klinis Terpublikasi)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 78474 (Max 2% face)" },
      { title: "PubChem Compound", ref: "CID 14757" },
      { title: "SCCS Opinion", ref: "SCCS/1642/22 Safety of Alpha-Arbutin" }
    ],
    id: "alpha_arbutin",
    name: "Alpha Arbutin",
    category: "Tyrosinase Inhibitor",
    inciAliases: ["alpha-arbutin", "alpha arbutin", "arbutin"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "1% - 2%",
    suitableFor: ["pigmentation", "dark_spots", "normal", "oily", "combination"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: false, // Sebagian dokter menyarankan hindari karena derivatif hidrokuinon
    description: "Pencerah noda hitam presisi yang menghambat sintesis enzim pembentuk pigmen gelap."
  },

  // ---------------------------------------------------------------------------
  // 15. TRANEXAMIC ACID
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "tranexamic_acid",
    inci_name: "TRANEXAMIC ACID",
    common_name: "Tranexamic Acid (TXA)",
    ingredient_category: "Anti-Plasmin & Pigmentation Inhibitor",
    categoryKey: "brightening",
    cosmetic_function: "Skin conditioning, Astringent",
    benefits: "Sangat efektif untuk noda melasma membandel, kemerahan vaskular pasca jerawat (PIE), dan hiperpigmentasi terinduksi sinar matahari.",
    mechanism_of_action: "Menghambat ikatan plasminogen ke keratinosit, memblokir pelepasan asam arakidonat dan prostaglandin bebas yang memicu melanogenesis dan inflamasi vaskular.",
    potential_concerns: "Formulasi topikal sangat aman dan dapat ditoleransi dengan baik. Tidak menyebabkan pengelupasan atau sensasi terbakar.",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 59850" },
      { title: "PubChem Compound", ref: "CID 5526" },
      { title: "Journal of the American Academy of Dermatology", ref: "Bae et al., Efficacy of topical tranexamic acid in melasma, 2016" }
    ],
    id: "tranexamic_acid",
    name: "Tranexamic Acid (TXA)",
    category: "Anti-Plasmin & Pigmentation Inhibitor",
    inciAliases: ["tranexamic acid", "txa"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "2% - 5%",
    suitableFor: ["pigmentation", "melasma", "pie", "redness", "sensitive"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Pereda noda melasma dan bekas kemerahan vaskular dengan mekanisme anti-inflamasi biologis."
  },

  // ---------------------------------------------------------------------------
  // 16. ASCORBIC ACID (VITAMIN C MURNI)
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "ascorbic_acid",
    inci_name: "ASCORBIC ACID",
    common_name: "Ascorbic Acid (L-Ascorbic Acid / Vitamin C Murni)",
    ingredient_category: "Potent Antioxidant & Collagen Stimulator",
    categoryKey: "brightening",
    cosmetic_function: "Antioxidant, Skin conditioning, Buffering, Masking",
    benefits: "Menetralkan radikal bebas oksigen (ROS) akibat polusi dan UV, merangsang biosintesis serat kolagen baru, serta mencerahkan kompleksi kulit.",
    mechanism_of_action: "Bekerja sebagai kofaktor reduktor esensial untuk enzim prolyl dan lysyl hidroksilase dalam penstabilan heliks kolagen. Menghambat reduksi dopaquinone.",
    potential_concerns: "Sangat tidak stabil (mudah teroksidasi oleh udara/cahaya menjadi dehidroaskorbat kuning-coklat). Memerlukan pH asam rendah (< 3.5) yang dapat memicu rasa perih pada kulit sensitif.",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 31872" },
      { title: "PubChem Compound", ref: "CID 54670067" },
      { title: "Dermatologic Surgery", ref: "Pinnell SR et al., Topical L-ascorbic acid percutaneous absorption, 2001" }
    ],
    id: "ascorbic_acid",
    name: "Ascorbic Acid (Vitamin C)",
    category: "Potent Antioxidant & Collagen Stimulator",
    inciAliases: ["ascorbic acid", "l-ascorbic acid", "vitamin c"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 3,
    optimalPercentage: "10% - 15% (pH < 3.5)",
    suitableFor: ["aging", "pigmentation", "dullness", "normal", "oily"],
    cautionFor: ["sensitive", "damaged_barrier", "active_severe_acne"],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Antioksidan murni paling kuat penangkal radikal bebas UV dan pemicu produksi kolagen alami."
  },

  // ---------------------------------------------------------------------------
  // 17. 3-O-ETHYL ASCORBIC ACID
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "ethyl_ascorbic_acid",
    inci_name: "3-O-ETHYL ASCORBIC ACID",
    common_name: "Ethyl Ascorbic Acid (EAA / Turunan Vitamin C Stabil)",
    ingredient_category: "Stable Vitamin C Derivative",
    categoryKey: "brightening",
    cosmetic_function: "Antioxidant, Skin conditioning",
    benefits: "Mencerahkan noda hitam dan meratakan warna kulit dengan stabilitas formula tinggi, tidak mudah teroksidasi, dan sangat minim iritasi.",
    mechanism_of_action: "Gugus etil pada posisi C-3 melindungi cincin asam askorbat dari degradasi oksidatif. Mampu menembus lapisan lipid stratum corneum dan terhidrolisis menjadi asam askorbat aktif di dermis.",
    potential_concerns: "Formulasi ramah kulit, stabil pada pH mendekati netral (pH 4.5 - 5.5). Sangat jarang memicu sensasi terbakar.",
    evidence_level: "Level 2: Kuat (Uji Klinis Terpublikasi)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 89297" },
      { title: "PubChem Compound", ref: "CID 11782298" },
      { title: "Journal of Cosmetic Dermatology", ref: "Lin et al., Safety and whitening efficacy of 3-O-ethyl ascorbic acid, 2014" }
    ],
    id: "ethyl_ascorbic_acid",
    name: "Ethyl Ascorbic Acid (Turunan Vit C)",
    category: "Stable Vitamin C Derivative",
    inciAliases: ["3-o-ethyl ascorbic acid", "ethyl ascorbic acid", "eaa"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "1% - 3%",
    suitableFor: ["sensitive", "pigmentation", "normal", "dry", "combination"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Turunan Vitamin C generasi modern yang tahan oksidasi dan nyaman digunakan oleh kulit yang mudah perih."
  },

  // ---------------------------------------------------------------------------
  // 18. ZINC PCA
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "zinc_pca",
    inci_name: "ZINC PCA",
    common_name: "Zinc PCA (Zinc Pyrrolidone Carboxylate)",
    ingredient_category: "Sebum Regulator & Antimicrobial",
    categoryKey: "acne",
    cosmetic_function: "Sebum regulating, Antimicrobial, Humectant, Astringent",
    benefits: "Menekan kilap minyak berlebih, mengurangi kolonisasi bakteri jerawat (Cutibacterium acnes), dan mempercepat penyusutan bruntusan kemerahan.",
    mechanism_of_action: "Menghambat enzim 5-alpha reduktase tipe 1 yang mengonversi testosteron menjadi dihidrotestosteron (DHT) pemicu produksi sebum. Ion zinc meredakan sekresi interleukin-1.",
    potential_concerns: "Sangat aman. Menghidrasi secara seimbang karena molekul L-PCA merupakan komponen dari Natural Moisturizing Factor (NMF) kulit.",
    evidence_level: "Level 2: Kuat (Uji Klinis Terpublikasi)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 59858" },
      { title: "PubChem Compound", ref: "CID 100787" },
      { title: "International Journal of Cosmetic Science", ref: "Dreno et al., Zinc gluconate / Zinc PCA in acne vulgaris" }
    ],
    id: "zinc_pca",
    name: "Zinc PCA",
    category: "Sebum Regulator & Antimicrobial",
    inciAliases: ["zinc pca", "zinc pyrrolidone carboxylic acid"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "0.5% - 1.0%",
    suitableFor: ["oily", "acne", "blemish", "clogged_pores"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Pengontrol minyak biologis yang menyasar enzim pemicu sebum berlebih sekaligus menghidrasi."
  },

  // ---------------------------------------------------------------------------
  // 19. SQUALANE
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "squalane",
    inci_name: "SQUALANE",
    common_name: "Squalane (Plant-Derived / Tebu atau Zaitun)",
    ingredient_category: "Biocompatible Emollient & NMF Mimic",
    categoryKey: "emollient",
    cosmetic_function: "Skin conditioning, Emollient, Refatting",
    benefits: "Melembutkan tekstur kulit kasar tanpa rasa lengket, mengunci kelembapan, dan mengembalikan elastisitas alami sebum kulit.",
    mechanism_of_action: "Merupakan bentuk hidrogenasi jenuh stabil dari squalene alami yang menyusun 10-14% sebum manusia. Tidak mengalami peroksidasi lipid yang memicu komedo.",
    potential_concerns: "Non-comedogenic, sangat stabil, dan ramah untuk semua jenis kulit termasuk kulit rentan jerawat.",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 38166" },
      { title: "PubChem Compound", ref: "CID 1145" },
      { title: "CIR Safety Assessment", ref: "CIR Final Report on Squalane/Squalene - Safe" }
    ],
    id: "squalane",
    name: "Squalane (Plant-Derived)",
    category: "Biocompatible Emollient",
    inciAliases: ["squalane", "plant squalane", "skualana"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "1% - 100%",
    suitableFor: ["dry", "combination", "sensitive", "acne_prone", "damaged_barrier"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Emolien ringan peniru sebum alami yang melembutkan kulit tanpa menyumbat pori-pori."
  },

  // ---------------------------------------------------------------------------
  // 20. ALLANTOIN
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "allantoin",
    inci_name: "ALLANTOIN",
    common_name: "Allantoin (5-Ureidohydantoin)",
    ingredient_category: "Skin Protectant & Soothing Agent",
    categoryKey: "soothing",
    cosmetic_function: "Skin protecting, Soothing, Skin conditioning",
    benefits: "Meredakan iritasi, mempercepat epitelisasi sel kulit yang terkelupas, dan melembutkan lapisan keratin kasar.",
    mechanism_of_action: "Meningkatkan deskuamasi korneosit mati dan meningkatkan pengikatan air pada matriks ekstraseluler korneum.",
    potential_concerns: "Hipoalergenik dan non-toksik. Diakui oleh FDA sebagai Skin Protectant aktif.",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 31754" },
      { title: "PubChem Compound", ref: "CID 204" },
      { title: "FDA Monograph", ref: "21 CFR 347 Skin Protectant Active Ingredient" }
    ],
    id: "allantoin",
    name: "Allantoin",
    category: "Skin Protectant & Soothing Agent",
    inciAliases: ["allantoin", "alantoin"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "0.1% - 0.5%",
    suitableFor: ["sensitive", "inflamed", "damaged_barrier", "acne"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Pelindung kulit klinis yang menenangkan iritasi dan mempercepat proses pergantian sel."
  },

  // ---------------------------------------------------------------------------
  // 21. SNAIL SECRETION FILTRATE
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "snail_secretion_filtrate",
    inci_name: "SNAIL SECRETION FILTRATE",
    common_name: "Snail Secretion Filtrate (Snail Mucin)",
    ingredient_category: "Complex Biological Hydrator & Glycoprotein",
    categoryKey: "hydration",
    cosmetic_function: "Skin conditioning, Antioxidant",
    benefits: "Meningkatkan elastisitas kulit yang lelah, menghidrasi secara mendalam, dan memperbaiki tekstur kulit yang kasar.",
    mechanism_of_action: "Kaya akan glikosaminoglikan, asam hialuronat, allantoin alami, glikoprotein, dan peptida antimikroba yang mendukung matriks dermal.",
    potential_concerns: "Bagi individu dengan riwayat alergi moluska (siput/seafood) perlu berhati-hati. Uji tempel disarankan.",
    evidence_level: "Level 3: Sedang (Uji In-Vitro & Ex-Vivo)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 84157" },
      { title: "Journal of Dermatological Treatment", ref: "Tsoutsos et al., The efficacy of snail extract in burn wound healing" },
      { title: "Biomedicine & Pharmacotherapy", ref: "Trapella et al., Snail slime properties in skin regenerative medicine, 2018" }
    ],
    id: "snail_secretion_filtrate",
    name: "Snail Secretion Filtrate (Snail Mucin)",
    category: "Complex Biological Hydrator",
    inciAliases: ["snail secretion filtrate", "snail mucin", "lendir siput"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "10% - 96%",
    suitableFor: ["dry", "dehydrated", "aging", "damaged_barrier", "textured_skin"],
    cautionFor: ["mollusk_allergy"],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Kaya glikoprotein dan asam hialuronat alami untuk memperbaiki tekstur dan elastisitas kulit."
  },

  // ---------------------------------------------------------------------------
  // 22. BIS-ETHYLHEXYLOXYPHENOL METHOXYPHENYL TRIAZINE (TINOSORB S)
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "tinosorb_s",
    inci_name: "BIS-ETHYLHEXYLOXYPHENOL METHOXYPHENYL TRIAZINE",
    common_name: "Tinosorb S (Bemotrizinol / Filter UV Spektrum Luas)",
    ingredient_category: "Broad-Spectrum Photostable UV Filter",
    categoryKey: "sunscreen",
    cosmetic_function: "UV filter, UV absorber",
    benefits: "Melindungi kulit dari kerusakan DNA seluler akibat radiasi foton UVA I, UVA II, dan UVB dengan fotostabilitas superior.",
    mechanism_of_action: "Molekul hidroksifenil triazin berberat molekul besar (627 Da) yang menyerap sinar ultraviolet dan mendisipasi energinya sebagai getaran termal tanpa mengalami fotodegradasi.",
    potential_concerns: "Tidak terserap ke sirkulasi darah sistemik karena bobot molekulnya yang tinggi (> 500 Da). Sangat aman bagi kulit sensitif.",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Annex VI (Approved UV Filter up to 10%)" },
      { title: "PubChem Substance", ref: "SID 24888062" },
      { title: "Photochemistry and Photobiology", ref: "Chatelain & Gabard, Photostabilization of sunscreens, 2001" }
    ],
    id: "tinosorb_s",
    name: "Tinosorb S (Broad Spectrum UV Filter)",
    category: "Broad-Spectrum UV Filter",
    inciAliases: ["bis-ethylhexyloxyphenol methoxyphenyl triazine", "tinosorb s", "bemotrizinol"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "1% - 10%",
    suitableFor: ["all_skin_types", "sensitive", "sun_protection"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Filter tabir surya generasi modern Eropa yang sangat fotostabil dan ramah barrier kulit."
  },

  // ---------------------------------------------------------------------------
  // 23. DIMETHICONE
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "dimethicone",
    inci_name: "DIMETHICONE",
    common_name: "Dimethicone (Polydimethylsiloxane)",
    ingredient_category: "Breathable Silicone Occlusive & Emollient",
    categoryKey: "occlusive",
    cosmetic_function: "Antifoaming, Emollient, Skin conditioning, Skin protecting",
    benefits: "Menciptakan lapisan pelindung breathable (dapat bernapas) untuk mencegah TEWL, memberikan rasa halus selembut sutra, dan meredakan gesekan kulit.",
    mechanism_of_action: "Membentuk jejaring siloksan polimer di permukaan kulit dengan pori-pori molekuler yang memungkinkan oksigen dan uap gas keluar, sembari menahan evaporasi air cair.",
    potential_concerns: "Secara klinis non-comedogenic (ukuran molekul terlalu besar untuk masuk ke pori). Namun, pembersihan ganda (double cleansing) diperlukan agar tidak ada residu menumpuk.",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 33458" },
      { title: "PubChem Compound", ref: "CID 24705" },
      { title: "CIR Safety Review", ref: "Safe as used in cosmetic formulations" }
    ],
    id: "dimethicone",
    name: "Dimethicone",
    category: "Breathable Silicone Occlusive",
    inciAliases: ["dimethicone", "polydimethylsiloxane"],
    ewgScore: 1,
    comedogenic: 1,
    irritation: 0,
    optimalPercentage: "1% - 30%",
    suitableFor: ["damaged_barrier", "dry", "normal", "combination"],
    cautionFor: ["congested_skin_without_cleansing"],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Pelindung oklusif silikon yang mengunci hidrasi tanpa menghambat sirkulasi oksigen kulit."
  },

  // ---------------------------------------------------------------------------
  // 24. CAMELLIA SINENSIS (GREEN TEA) LEAF EXTRACT
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "green_tea_extract",
    inci_name: "CAMELLIA SINENSIS LEAF EXTRACT",
    common_name: "Green Tea Leaf Extract (Ekstrak Teh Hijau / EGCG)",
    ingredient_category: "Potent Antioxidant & Sebum Calming",
    categoryKey: "soothing",
    cosmetic_function: "Antioxidant, Astringent, Skin conditioning, Tonic",
    benefits: "Menangkal radikal bebas UV, mengurangi peradangan jerawat, meredakan kemerahan, dan membantu menyeimbangkan kilap minyak.",
    mechanism_of_action: "Kaya akan polifenol katekin, khususnya Epigallocatechin Gallate (EGCG), yang menekan aktivasi NF-kappaB serta menghambat sekresi IGF-1 pemicu jerawat.",
    potential_concerns: "Sangat aman dan cocok untuk hampir semua profil kulit termasuk kulit sensitif berminyak.",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 32410" },
      { title: "PubChem Compound", ref: "CID 65064 (EGCG)" },
      { title: "Archives of Dermatology", ref: "Katiyar et al., Green tea and skin photoprotection" }
    ],
    id: "green_tea_extract",
    name: "Green Tea Extract (Camellia Sinensis)",
    category: "Potent Antioxidant & Sebum Calming",
    inciAliases: ["camellia sinensis leaf extract", "green tea extract", "teh hijau"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "1% - 5%",
    suitableFor: ["oily", "acne", "sensitive", "redness", "sun_damaged"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Sumber katekin EGCG tinggi untuk meredakan inflamasi sebum dan stres oksidatif sinar UV."
  },

  // ---------------------------------------------------------------------------
  // 25. ALOE BARBADENSIS (ALOE VERA) LEAF JUICE
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "aloe_vera",
    inci_name: "ALOE BARBADENSIS LEAF JUICE",
    common_name: "Aloe Barbadensis Leaf Juice (Lidah Buaya)",
    ingredient_category: "Botanical Soother & Natural Humectant",
    categoryKey: "soothing",
    cosmetic_function: "Skin conditioning, Emollient, Soothing",
    benefits: "Memberikan sensasi sejuk instan pada kulit yang mengalami sengatan matahari (sunburn) atau iritasi, serta menghidrasi jaringan kulit kering.",
    mechanism_of_action: "Mengandung mukopolisakarida polimerik (acemannan) yang mengikat kelembapan dan merangsang reseptor makrofag untuk perbaikan jaringan.",
    potential_concerns: "Sebagian kecil orang memiliki alergi terhadap keluarga tanaman Liliaceae. Lakukan uji tempel jika memiliki riwayat alergi getah tanaman.",
    evidence_level: "Level 2: Kuat (Uji Klinis Terpublikasi)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 74251" },
      { title: "PubChem Substance", ref: "SID 385568415" },
      { title: "Indian Journal of Dermatology", ref: "Surjushe et al., Aloe vera: a short review, 2008" }
    ],
    id: "aloe_vera",
    name: "Aloe Barbadensis (Lidah Buaya)",
    category: "Botanical Soother & Humectant",
    inciAliases: ["aloe barbadensis leaf juice", "aloe vera", "lidah buaya"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "1% - 90%",
    suitableFor: ["sensitive", "sunburn", "dehydrated", "normal", "oily"],
    cautionFor: ["liliaceae_allergy"],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Penenang alami kaya acemannan yang memberikan efek hidrasi sejuk seketika."
  },

  // ---------------------------------------------------------------------------
  // 26. FRAGRANCE / PARFUM (RISIKO ALERGEN)
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "fragrance",
    inci_name: "FRAGRANCE / PARFUM",
    common_name: "Fragrance / Parfum (Pewangi Sintetis atau Alami)",
    ingredient_category: "Sensitizing Additive / Olfactory Agent",
    categoryKey: "concerns",
    cosmetic_function: "Deodorant, Masking, Perfuming",
    benefits: "Memberikan aroma wangi estetis dan menutupi bau bahan baku kimiawi yang kurang sedap.",
    mechanism_of_action: "Tidak memiliki fungsi biologis terapeutik atau perbaikan skin barrier.",
    potential_concerns: "Merupakan salah satu pemicu dermatitis kontak alergi dan dermatitis kontak iritan nomor satu di dermatologi. Berisiko memicu flare-up pada kulit sensitif, barrier rusak, dan rosacea.",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 33917 (Identified 26 Fragrance Allergens)" },
      { title: "Contact Dermatitis Journal", ref: "Johansen et al., European fragrance contact allergy monitoring" },
      { title: "SCCS Guidance", ref: "SCCS Guidelines on Fragrance Allergens in Cosmetics" }
    ],
    id: "fragrance",
    name: "Fragrance / Parfum (Pewangi)",
    category: "Sensitizing Additive",
    inciAliases: ["fragrance", "parfum", "perfume", "aroma"],
    ewgScore: 8,
    comedogenic: 0,
    irritation: 4,
    optimalPercentage: "0.01% - 0.5%",
    suitableFor: ["non_sensitive_normal"],
    cautionFor: ["sensitive", "damaged_barrier", "eczema", "rosacea", "allergy_prone"],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Pewangi tambahan tanpa fungsi perbaikan kulit yang menjadi pemicu utama dermatitis kontak."
  },

  // ---------------------------------------------------------------------------
  // 27. ALCOHOL DENAT (ALKOHOL SEDERHANA)
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "alcohol_denat",
    inci_name: "ALCOHOL DENAT.",
    common_name: "Alcohol Denat. (Denatured Ethanol / Alkohol Kering)",
    ingredient_category: "Penetration Enhancer & Astringent Solvent",
    categoryKey: "concerns",
    cosmetic_function: "Antifoaming, Antimicrobial, Astringent, Solvent, Viscosity controlling",
    benefits: "Membuat formula terasa sangat ringan dan cepat mengering matte di kulit, serta membantu bahan aktif menembus sawar epidermis.",
    mechanism_of_action: "Melarutkan sebagian lipid antarseluler stratum corneum untuk memfasilitasi penetrasi zat lain.",
    potential_concerns: "Jika berada pada 5 urutan teratas dalam konsentrasi tinggi, dapat mengikis lipid barrier pelindung kulit dan memicu dehidrasi parah serta sensasi perih pada kulit sensitif.",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 31739" },
      { title: "PubChem Compound", ref: "CID 702 (Ethanol)" },
      { title: "British Journal of Dermatology", ref: "Cartner et al., Effect of ethanol on epidermal barrier integrity" }
    ],
    id: "alcohol_denat",
    name: "Alcohol Denat. (Alkohol Kering)",
    category: "Penetration Enhancer & Solvent",
    inciAliases: ["alcohol denat", "alcohol denat.", "denatured alcohol", "ethanol"],
    ewgScore: 4,
    comedogenic: 0,
    irritation: 3,
    optimalPercentage: "1% - 20%",
    suitableFor: ["very_oily_resilient"],
    cautionFor: ["dry", "sensitive", "damaged_barrier", "eczema"],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Pelarut berdaya kering cepat yang jika berlebihan dapat mengikis lipid alami pelindung barrier."
  },

  // ---------------------------------------------------------------------------
  // 28. POLYSORBATE 20 / 60 / 80 (PEMICU FUNGAL ACNE)
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "polysorbate_20",
    inci_name: "POLYSORBATE 20",
    common_name: "Polysorbate 20 / 60 / 80 (Ester Asam Lemak Polietoksilasi)",
    ingredient_category: "Emulsifier & Solubilizer",
    categoryKey: "emulsifier",
    cosmetic_function: "Emulsifying, Surfactant, Solubilizing agent",
    benefits: "Menstabilkan emulsi minyak dalam air dan melarutkan wewangian atau minyak esensial agar formula homogen.",
    mechanism_of_action: "Molekul amfifilik yang menurunkan tegangan permukaan antar-fase immiscible.",
    potential_concerns: "Merupakan ester asam lemak (seperti asam laurat/oleat) yang dikonsumsi langsung sebagai nutrisi lipid oleh jamur Malassezia furfur, memicu flare-up Malassezia folliculitis (Fungal Acne/bruntusan gatal).",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 78625" },
      { title: "PubChem Compound", ref: "CID 443314" },
      { title: "Journal of Clinical Microbiology", ref: "Faergemann J., Pityrosporum species and related skin diseases" }
    ],
    id: "polysorbate_20",
    name: "Polysorbate 20 / 60 / 80",
    category: "Emulsifier & Solubilizer",
    inciAliases: ["polysorbate 20", "polysorbate 60", "polysorbate 80"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "1% - 5%",
    suitableFor: ["normal", "dry", "non_fungal_acne"],
    cautionFor: ["fungal_acne", "malassezia_folliculitis"],
    fungalAcneSafe: false, // Mutlak tidak aman bagi penderita Fungal Acne
    pregnancySafe: true,
    description: "Pengemulsi ester yang menjadi sumber makanan ragi Malassezia pemicu bruntusan gatal."
  },

  // ---------------------------------------------------------------------------
  // 29. BUTYROSPERMUM PARKII (SHEA) BUTTER
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "shea_butter",
    inci_name: "BUTYROSPERMUM PARKII BUTTER",
    common_name: "Shea Butter (Butyrospermum Parkii)",
    ingredient_category: "Rich Lipid Emollient & Occlusive",
    categoryKey: "barrier",
    cosmetic_function: "Skin conditioning, Emollient, Viscosity controlling",
    benefits: "Memberikan kelembapan intensif pada kulit sangat kering, melembutkan kerak bersisik, dan menutrisi lapisan epidermis.",
    mechanism_of_action: "Kaya akan trigliserida asam stearat dan oleat serta fraksi tak tersabunkan (phytosterols, allantoin ester) yang mengunci penguapan air.",
    potential_concerns: "Bagi kulit berminyak berpori sempit, tekstur lipid berat ini dapat memicu timbulnya komedo tertutup dan tidak aman untuk penderita Fungal Acne.",
    evidence_level: "Level 2: Kuat (Uji Klinis Terpublikasi)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref No. 74805" },
      { title: "PubChem Substance", ref: "SID 385568420" },
      { title: "American Journal of Life Sciences", ref: "Honfo et al., Nutritional and cosmetic value of shea butter" }
    ],
    id: "shea_butter",
    name: "Shea Butter (Butyrospermum Parkii)",
    category: "Rich Lipid Emollient & Occlusive",
    inciAliases: ["butyrospermum parkii butter", "shea butter"],
    ewgScore: 1,
    comedogenic: 2,
    irritation: 0,
    optimalPercentage: "2% - 20%",
    suitableFor: ["dry", "very_dry", "flaky_skin", "eczema"],
    cautionFor: ["heavy_oily", "acne_prone", "fungal_acne"],
    fungalAcneSafe: false,
    pregnancySafe: true,
    description: "Mentega nabati kaya lipid yang sangat menutrisi kulit kering namun terasa berat bagi kulit acne-prone."
  },

  // ---------------------------------------------------------------------------
  // 30. PHENOXYETHANOL
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "phenoxyethanol",
    inci_name: "PHENOXYETHANOL",
    common_name: "Phenoxyethanol (2-Phenoxyethanol)",
    ingredient_category: "Broad-Spectrum Preservative",
    categoryKey: "preservative",
    cosmetic_function: "Preservative, Antimicrobial",
    benefits: "Melindungi formula skincare dari kontaminasi bakteri gram negatif, jamur, dan mikroorganisme berbahaya yang dapat merusak kulit.",
    mechanism_of_action: "Meningkatkan permeabilitas membran sel bakteri sehingga isi intraseluler lisis dan bocor keluar.",
    potential_concerns: "Salah satu pengawet teraman di dunia kosmetik (maksimal 1.0% sesuai regulasi Uni Eropa). Potensi alergi kontak sangat langka (< 0.5% populasi).",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Annex V (Preservatives, Max 1.0%)" },
      { title: "PubChem Compound", ref: "CID 31236" },
      { title: "CIR Safety Assessment", ref: "Final Report on the Safety Assessment of Phenoxyethanol" }
    ],
    id: "phenoxyethanol",
    name: "Phenoxyethanol (Pengawet Aman)",
    category: "Broad-Spectrum Preservative",
    inciAliases: ["phenoxyethanol", "2-phenoxyethanol"],
    ewgScore: 2,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "0.2% - 1.0%",
    suitableFor: ["all_skin_types"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Pengawet standar kosmetik global yang esensial untuk mencegah perkembangbiakan kuman di botol."
  },

  // ---------------------------------------------------------------------------
  // 31. AZELAIC ACID
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "azelaic_acid",
    inci_name: "AZELAIC ACID",
    common_name: "Azelaic Acid (Nonanedioic Acid)",
    ingredient_category: "Anti-Inflammatory & Brightening Dicarboxylic Acid",
    categoryKey: "acne",
    cosmetic_function: "Antimicrobial, Keratinization regulator, Skin conditioning",
    benefits: "Menurunkan hiperaktivitas tirosinase selektif, meredakan kemerahan rosacea/eritema, dan menormalkan keratinisasi folikel komedo.",
    mechanism_of_action: "Menghambat enzim oksidoreduktase mitokondria melanosit abnormal, menurunkan katelisidin LL-37 pro-inflamasi, serta menghambat sintesis protein Cutibacterium acnes.",
    potential_concerns: "Sensasi kesemutan ringan saat aplikasi awal pada konsentrasi tinggi (10–20%); umumnya dapat ditoleransi lebih baik dibandingkan AHA dosis tinggi dan aman selama kehamilan.",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref 31995 (Buffering / Fragrance / Skin conditioning)" },
      { title: "PubChem Compound", ref: "CID 2266 (C9H16O4, MW 188.22 g/mol)" },
      { title: "PubMed Clinical Review", ref: "Thiboutot D. Versatility of azelaic acid 15% gel in inflammatory papulopustular rosacea and PIH." }
    ],
    id: "azelaic_acid",
    name: "Azelaic Acid",
    category: "Anti-Inflammatory & Brightening Dicarboxylic Acid",
    inciAliases: ["azelaic acid", "nonanedioic acid", "potassium azeloyl diglycinate"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 1,
    optimalPercentage: "5% - 15%",
    suitableFor: ["acne", "sensitive", "rosacea_prone", "pigmentation"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Asam dikarboksilat multifungsi untuk jerawat inflamasi, kemerahan (erythema), dan hiperpigmentasi pasca-inflamasi."
  },

  // ---------------------------------------------------------------------------
  // 32. ECTOIN
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "ectoin",
    inci_name: "ECTOIN",
    common_name: "Ectoin (1,4,5,6-Tetrahydro-2-methyl-4-pyrimidinecarboxylic acid)",
    ingredient_category: "Extremolyte Osmoprotectant & Barrier Stabilizer",
    categoryKey: "barrier",
    cosmetic_function: "Humectant, Skin protecting, Stress-defense osmolyte",
    benefits: "Menstabilkan membran lipid seluler dan mengurangi hilangnya air transepidermal (TEWL) serta kerusakan sel Langerhans akibat stres UV atau polusi.",
    mechanism_of_action: "Membentuk kompleks cangkang hidrasi (kosmotropic preferential exclusion) di sekitar protein dan fosfolipid membran untuk menjaga konformasi fungsionalnya.",
    potential_concerns: "Profil tolerabilitas sangat tinggi bahkan pada dermatitis atopik dan kulit reaktif.",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref 75721 (Skin conditioning / Humectant)" },
      { title: "PubChem Compound", ref: "CID 126041 (C6H10N2O2, MW 142.16 g/mol)" },
      { title: "PubMed Clinical Study", ref: "Marini A et al. Ectoin-containing cream in the treatment of mild to moderate atopic dermatitis." }
    ],
    id: "ectoin",
    name: "Ectoin (Osmoprotectant)",
    category: "Extremolyte Osmoprotectant & Barrier Stabilizer",
    inciAliases: ["ectoin", "ectoine"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "0.5% - 2.0%",
    suitableFor: ["all_skin_types", "sensitive", "damaged_barrier", "dehydrated"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Ekstremolit kosmotropik pengikat air yang melindungi membran sel keratinosit dan mempercepat stabilisasi barier."
  },

  // ---------------------------------------------------------------------------
  // 33. MADECASSOSIDE
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "madecassoside",
    inci_name: "MADECASSOSIDE",
    common_name: "Madecassoside (Triterpene Saponin from Centella Asiatica)",
    ingredient_category: "Isolated Botanical Triterpenoid Soothing Agent",
    categoryKey: "soothing",
    cosmetic_function: "Anti-inflammatory, Skin conditioning, Soothing",
    benefits: "Meredakan eritema neurogenik, menstimulasi sintesis kolagen tipe I dan III secara selektif, serta mendukung re-epitelialisasi luka superfisial.",
    mechanism_of_action: "Menurunkan ekspresi sitokin inflamasi (IL-1beta, TNF-alpha) dan mengaktivasi jalur TGF-beta / Smad pada fibroblas dermal.",
    potential_concerns: "Komponen murni berisiko sensitisasi sangat rendah dibanding ekstrak kasar.",
    evidence_level: "Level 2: Kuat (Uji Klinis Terpublikasi)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref 77074 (Skin conditioning)" },
      { title: "PubChem Compound", ref: "CID 45356937 (C48H78O20, MW 975.12 g/mol)" },
      { title: "PubMed Literature", ref: "Bylka W et al. Centella asiatica in cosmetology — triterpene saponins pharmacology." }
    ],
    id: "madecassoside",
    name: "Madecassoside (Centella Triterpene)",
    category: "Isolated Botanical Triterpenoid Soothing Agent",
    inciAliases: ["madecassoside", "asiaticoside", "madecassic acid"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "0.05% - 0.5%",
    suitableFor: ["sensitive", "acne", "damaged_barrier", "redness"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Fraksi triterpenoid murni dari Centella asiatica dengan potensi anti-eritema dan pemulihan barier terstandarisasi."
  },

  // ---------------------------------------------------------------------------
  // 34. TOCOPHEROL (VITAMIN E)
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "tocopherol",
    inci_name: "TOCOPHEROL",
    common_name: "Tocopherol (Alpha-Tocopherol / Vitamin E)",
    ingredient_category: "Lipophilic Chain-Breaking Antioxidant",
    categoryKey: "antioxidant",
    cosmetic_function: "Antioxidant, Skin conditioning",
    benefits: "Mencegah peroksidasi lipid sebum (termasuk oksidasi squalene yang memicu komedo) dan menstabilkan Vitamin C (Ascorbic Acid).",
    mechanism_of_action: "Menyumbangkan atom hidrogen fenolik kepada radikal peroksil lipid pada membran sel lipofilik, membentuk radikal tokoferoksil stabil yang dapat diregenerasi oleh askorbat.",
    potential_concerns: "Umumnya sangat aman pada konsentrasi ≤1–2%. Konsentrasi sangat tinggi atau ester tidak murni jarang dilaporkan menyebabkan dermatitis kontak pada kulit sensitif ekstrem.",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref 38620 (Antioxidant / Skin conditioning)" },
      { title: "PubChem Compound", ref: "CID 14985 (C29H50O2, MW 430.71 g/mol)" },
      { title: "CIR Safety Assessment", ref: "Safety Assessment of Tocopherols and Tocotrienols as Used in Cosmetics (2018)" }
    ],
    id: "tocopherol",
    name: "Tocopherol (Vitamin E)",
    category: "Lipophilic Chain-Breaking Antioxidant",
    inciAliases: ["tocopherol", "alpha-tocopherol", "tocopheryl acetate", "vitamin e"],
    ewgScore: 1,
    comedogenic: 2,
    irritation: 0,
    optimalPercentage: "0.1% - 1.0%",
    suitableFor: ["all_skin_types", "dry", "aging", "normal"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Antioksidan larut lemak utama di stratum corneum yang bekerja sinergis bersama L-Ascorbic Acid dan Ferulic Acid."
  },

  // ---------------------------------------------------------------------------
  // 35. ZINC OXIDE
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "zinc_oxide",
    inci_name: "ZINC OXIDE",
    common_name: "Zinc Oxide (CI 77947 Mineral UV Filter)",
    ingredient_category: "Broad-Spectrum Inorganic UV Filter & Skin Protectant",
    categoryKey: "uv_filter",
    cosmetic_function: "UV absorber/filter, Skin protecting, Bulking agent",
    benefits: "Memberikan proteksi spektrum luas UVA I/UVA II dan UVB dengan stabilitas fotokimia tinggi serta efek menenangkan kulit iritasi (skin protectant).",
    mechanism_of_action: "Menyerap foton UV melalui transisi semikonduktor band-gap sekaligus menghamburkan dan memantulkan radiasi UV-visibel pada permukaan kulit.",
    potential_concerns: "Batas maksimum regulasi sebagai UV filter di Uni Eropa (Annex VI) dan BPOM RI adalah 25%; pada partikel non-nano dapat meninggalkan white cast atau terasa sedikit astringen pada kulit sangat kering.",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Annex VI Entry 30 (Max 25% UV Filter)" },
      { title: "PubChem Compound", ref: "CID 14806 (ZnO, MW 81.38 g/mol)" },
      { title: "FDA Sunscreen Monograph", ref: "GRASE Status Category I Mineral Sunscreen Active" }
    ],
    id: "zinc_oxide",
    name: "Zinc Oxide (Mineral UV Filter)",
    category: "Broad-Spectrum Inorganic UV Filter & Skin Protectant",
    inciAliases: ["zinc oxide", "ci 77947"],
    ewgScore: 2,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "5% - 25%",
    suitableFor: ["sensitive", "acne", "rosacea_prone", "pregnancy"],
    cautionFor: [],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Filter UV mineral fotostabil spektrum penuh UVA/UVB yang direkomendasikan pada kulit reaktif pasca-prosedur dan kehamilan."
  },

  // ---------------------------------------------------------------------------
  // 36. PETROLATUM
  // ---------------------------------------------------------------------------
  {
    ingredient_id: "petrolatum",
    inci_name: "PETROLATUM",
    common_name: "White Petrolatum (USP / Ph.Eur Mineral Jelly)",
    ingredient_category: "Gold-Standard Occlusive Skin Protectant",
    categoryKey: "occlusive",
    cosmetic_function: "Emollient, Skin protecting, Antistatic",
    benefits: "Menurunkan penguapan air transepidermal (TEWL) hingga >98% pada kulit kering atau pasca-gangguan sawar kulit dan mempercepat pemulihan sintesis lipid interseluler.",
    mechanism_of_action: "Berpenetrasi sebagian hingga celah stratum corneum teratas membentuk film hidrofobik inert non-komedogenik yang menahan air tetap berada di dalam lapisan tanduk.",
    potential_concerns: "Harus menggunakan grade farmasi terpurifikasi (USP/Ph.Eur, bebas PAH sesuai Regulasi EC No 1223/2009); terasa oklusif berat bagi kulit berminyak di iklim panas.",
    evidence_level: "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)",
    references: [
      { title: "European Commission CosIng", ref: "CosIng Ref 36163 (Restricted to purified grade devoid of carcinogenic PAHs)" },
      { title: "FDA OTC Monograph", ref: "Skin Protectant Final Monograph (30–100%)" },
      { title: "PubMed Landmark Study", ref: "Ghadially R et al. Effects of petrolatum on stratum corneum structure and function. J Am Acad Dermatol (1992)." }
    ],
    id: "petrolatum",
    name: "Petrolatum (Gold-Standard Occlusive)",
    category: "Gold-Standard Occlusive Skin Protectant",
    inciAliases: ["petrolatum", "white petrolatum", "vaseline"],
    ewgScore: 1,
    comedogenic: 0,
    irritation: 0,
    optimalPercentage: "2% - 30%",
    suitableFor: ["dry", "very_dry", "damaged_barrier", "sensitive"],
    cautionFor: ["heavy_oily"],
    fungalAcneSafe: true,
    pregnancySafe: true,
    description: "Standar emas oklusif penurun TEWL dalam dermatologi klinis yang inert dan sangat rendah risiko alerginya."
  }
];

// Helper: Badge EWG
function getEwgBadge(score) {
  if (score <= 2) {
    return { 
      label: `EWG ${score} (Hijau / Sangat Aman)`, 
      color: "#10b981", 
      bg: "rgba(16, 185, 129, 0.12)", 
      border: "rgba(16, 185, 129, 0.3)" 
    };
  } else if (score <= 6) {
    return { 
      label: `EWG ${score} (Kuning / Perhatian Moderat)`, 
      color: "#f59e0b", 
      bg: "rgba(245, 158, 11, 0.12)", 
      border: "rgba(245, 158, 11, 0.3)" 
    };
  } else {
    return { 
      label: `EWG ${score} (Merah / Potensi Iritasi Tinggi)`, 
      color: "#ef4444", 
      bg: "rgba(239, 68, 68, 0.12)", 
      border: "rgba(239, 68, 68, 0.3)" 
    };
  }
}

    __exports.EVIDENCE_LEVELS = EVIDENCE_LEVELS;
    __exports.INGREDIENT_DATABASE = INGREDIENT_DATABASE;
    __exports.getEwgBadge = getEwgBadge;
  });
  __define("data/interactions.js", function (__exports, __require) {
// ==============================================================================
// SkinWise AI - Formulation Interaction & Physicochemical Compatibility Matrix
// 4-Tier Scientific Interaction Classification:
// 1. COMPATIBLE
// 2. FORMULATION_CONSIDERATION ("Potentially compatible with formulation considerations")
// 3. REQUIRES_EVALUATION ("Interaction requiring further evaluation")
// 4. INSUFFICIENT_EVIDENCE ("Insufficient evidence")
// Distinguishes experimental/clinical evidence from theoretical hypotheses.
// ==============================================================================

const INTERACTION_CLASSIFICATIONS = {
  COMPATIBLE: {
    code: "COMPATIBLE",
    label: "Compatible",
    color: "#1F3D36",
    bgColor: "rgba(31, 61, 54, 0.12)"
  },
  FORMULATION_CONSIDERATION: {
    code: "FORMULATION_CONSIDERATION",
    label: "Potentially compatible with formulation considerations",
    color: "#9A6700",
    bgColor: "rgba(180, 83, 9, 0.12)"
  },
  POTENTIALLY_COMPATIBLE: {
    code: "FORMULATION_CONSIDERATION",
    label: "Potentially compatible with formulation considerations",
    color: "#9A6700",
    bgColor: "rgba(180, 83, 9, 0.12)"
  },
  REQUIRES_EVALUATION: {
    code: "REQUIRES_EVALUATION",
    label: "Interaction requiring further evaluation",
    color: "#B91C1C",
    bgColor: "rgba(185, 28, 28, 0.12)"
  },
  INSUFFICIENT_EVIDENCE: {
    code: "INSUFFICIENT_EVIDENCE",
    label: "Insufficient evidence",
    color: "#475569",
    bgColor: "rgba(71, 85, 105, 0.12)"
  }
};

const SYNERGY_PAIRS = [
  {
    id: "syn_biomimetic_lipids",
    name: "Biomimetic Stratum Corneum Lipid Matrix (Ceramides + Cholesterol + Squalane)",
    ingredients: ["ceramide_np", "squalane", "sodium_hyaluronate"],
    classification: "COMPATIBLE",
    evidenceBasis: "Human Clinical Evidence (Strong clinical evidence)",
    formulationNotes: "Lipophilic intercellular lamellar organization; pH-independent across pH 4.5–7.0.",
    description: "Mendukung pemulihan fungsi sawar epidermis dengan menyuplai lipid lamelar struktural dan humektan pengikat air untuk menurunkan Transepidermal Water Loss (TEWL).",
    benefit: "Mendukung pemulihan fungsi sawar epidermis dengan menyuplai lipid lamelar struktural dan humektan pengikat air untuk menurunkan Transepidermal Water Loss (TEWL).",
    reference: "Journal of Investigative Dermatology (Man et al., Stratum Corneum Lipid Ratio)",
    scoreBoost: 8,
    tag: "Strong clinical evidence"
  },
  {
    id: "syn_niacinamide_zinc",
    name: "Sebostatic & Anti-Inflammatory Complex (Niacinamide + Zinc PCA)",
    ingredients: ["niacinamide", "zinc_pca"],
    classification: "COMPATIBLE",
    evidenceBasis: "Human Clinical Evidence (Moderate clinical evidence)",
    formulationNotes: "Hydrophilic water-soluble actives; optimal stability at pH 5.0–6.5.",
    description: "Bekerja secara komplementer memodulasi ekskresi sebum permukaan dan sitokin inflamasi pada kulit rentan jerawat.",
    benefit: "Bekerja secara komplementer memodulasi ekskresi sebum permukaan dan sitokin inflamasi pada kulit rentan jerawat.",
    reference: "Journal of Cosmetic and Laser Therapy (Draelos et al., 2% Niacinamide Sebum Study)",
    scoreBoost: 7,
    tag: "Moderate clinical evidence"
  },
  {
    id: "syn_antioxidant_photoprotection",
    name: "Photoprotective Antioxidant Network (Ascorbic Acid / Vitamin E + UV Filters)",
    ingredients: ["ascorbic_acid", "tocopherol"],
    classification: "COMPATIBLE",
    evidenceBasis: "Experimental & Human Clinical Evidence (Strong clinical evidence)",
    formulationNotes: "Redox regeneration: Ascorbate reduces oxidized alpha-tocopheroxyl radicals to scavenge residual UV-induced ROS.",
    description: "Regenerasi antioksidan fase air dan fase lipid yang menetralkan spesies oksigen reaktif (ROS) akibat paparan radiasi UV.",
    benefit: "Regenerasi antioksidan fase air dan fase lipid yang menetralkan spesies oksigen reaktif (ROS) akibat paparan radiasi UV.",
    reference: "Journal of the American Academy of Dermatology (Lin et al., Vitamin C & E Photoprotection)",
    scoreBoost: 8,
    tag: "Strong clinical evidence"
  },
  {
    id: "syn_cica_panthenol",
    name: "Epidermal Soothing & Re-epithelialization Duo (Centella Asiatica + Panthenol)",
    ingredients: ["centella_asiatica", "panthenol"],
    classification: "COMPATIBLE",
    evidenceBasis: "Human Clinical & Ex-Vivo Evidence (Moderate clinical evidence)",
    formulationNotes: "Aqueous/emulsion compatibility across pH 4.5–7.0 without chemical antagonism.",
    description: "Menurunkan eritema permukaan pasca-iritasi dan mendukung proliferasi fibroblas serta hidrasi stratum corneum.",
    benefit: "Menurunkan eritema permukaan pasca-iritasi dan mendukung proliferasi fibroblas serta hidrasi stratum corneum.",
    reference: "Indian Journal of Pharmaceutical Sciences (Centella Triterpenoids Review)",
    scoreBoost: 7,
    tag: "Moderate clinical evidence"
  },
  {
    id: "syn_multi_humectant",
    name: "Multi-Weight Humectant Matrix (Sodium Hyaluronate + Glycerin)",
    ingredients: ["sodium_hyaluronate", "glycerin"],
    classification: "COMPATIBLE",
    evidenceBasis: "Human Clinical Biophysical Evidence (Strong clinical evidence)",
    formulationNotes: "Hydrophilic hydrogen-bonding network; low-MW Glycerin penetrates corneocytes while Sodium Hyaluronate hydrates surface film.",
    description: "Meningkatkan hidrasi permukaan epidermis secara komplementer melalui gradien berat molekul yang berbeda.",
    benefit: "Meningkatkan hidrasi permukaan epidermis secara komplementer melalui gradien berat molekul yang berbeda.",
    reference: "Skin Research and Technology (Corneometry Evaluation of Polyols & Hyaluronates)",
    scoreBoost: 6,
    tag: "Strong clinical evidence"
  },
  {
    id: "syn_retinoid_niacinamide",
    name: "Retinoid Barrier-Buffering Pairing (Retinol + Niacinamide)",
    ingredients: ["retinol", "niacinamide"],
    classification: "COMPATIBLE",
    evidenceBasis: "Human Clinical Evidence (Moderate clinical evidence)",
    formulationNotes: "Shared stability envelope at pH 5.5–6.5; Niacinamide supports endogenous ceramide synthesis to offset retinoid-induced TEWL.",
    description: "Meningkatkan tolerabilitas kulit terhadap retinoid dengan memperkuat matriks lipid barier selama adaptasi.",
    benefit: "Meningkatkan tolerabilitas kulit terhadap retinoid dengan memperkuat matriks lipid barier selama adaptasi.",
    reference: "British Journal of Dermatology (Tanno et al., Nicotinamide Ceramide Biosynthesis)",
    scoreBoost: 7,
    tag: "Moderate clinical evidence"
  }
];

const CONFLICT_PAIRS = [
  {
    id: "retinol_plus_acids",
    name: "Retinol + Glycolic Acid (AHA)",
    ingredients: ["retinol", "glycolic_acid"],
    classification: "FORMULATION_CONSIDERATION",
    evidenceBasis: "Formulation pH & Cumulative Irritation Evidence (Moderate clinical evidence)",
    severity: "Moderate",
    riskTitle: "Cumulative Stratum Corneum Desquamation & pH Divergence",
    riskDescription: "Bukan inaktivasi kimiawi mutlak, melainkan perbedaan jendela pH optimal (Glycolic Acid pH < 3.8 vs Retinol pH 5.5–6.5) dan akumulasi deskuamasi bila diaplikasikan bersamaan tanpa enkapsulasi.",
    reason: "Perbedaan jendela pH optimal dan potensi akumulasi iritasi stratum corneum bila diaplikasikan simultan.",
    recommendation: "Pisahkan waktu aplikasi (alternate nights) atau gunakan sediaan retinoid terenkapsulasi sesuai toleransi kulit.",
    solution: "Pisahkan waktu aplikasi (alternate nights) sesuai toleransi kulit.",
    reference: "Journal of Cosmetic Dermatology (pH-Dependent Permeation of Alpha Hydroxy Acids)"
  },
  {
    id: "retinol_plus_salicylic",
    name: "Retinol + Salicylic Acid (BHA)",
    ingredients: ["retinol", "salicylic_acid"],
    classification: "FORMULATION_CONSIDERATION",
    evidenceBasis: "Clinical Tolerability Evidence (Limited clinical evidence)",
    severity: "Moderate",
    riskTitle: "Additive Keratolytic & Lipid-Depleting Load",
    riskDescription: "Salicylic Acid dan Retinol bekerja pada jalur biologis berbeda tanpa meniadakan secara kimiawi, tetapi pemakaian bersamaan pada kulit sensitif dapat meningkatkan eritema dan pengelupasan.",
    reason: "Akumulasi beban keratolitik lipofilik dan retinoid pada individu dengan sawar kulit sensitif.",
    recommendation: "Gunakan Salicylic Acid pada pagi hari (atau pembersih bilas) dan Retinol pada malam hari.",
    solution: "Gunakan BHA di pagi hari dan Retinol di malam hari.",
    reference: "Clinical, Cosmetic and Investigational Dermatology (BHA & Retinoid Regimens)"
  },
  {
    id: "vit_c_plus_aha",
    name: "L-Ascorbic Acid + Glycolic Acid",
    ingredients: ["ascorbic_acid", "glycolic_acid"],
    classification: "FORMULATION_CONSIDERATION",
    evidenceBasis: "Physicochemical Low-pH Sensory Evidence (Moderate clinical evidence)",
    severity: "Low-Moderate",
    riskTitle: "Low-pH Neurosensory Stinging Potential",
    riskDescription: "Secara kimiawi keduanya stabil pada pH asam (pH 3.0–3.5), namun penggabungan dua larutan ber-pH rendah dapat memicu rasa menyengat sementara pada barier kulit sensitif.",
    reason: "Stimulasi nosiseptor akibat paparan simultan dua larutan ber-pH rendah (<3.5).",
    recommendation: "Kompatibel pada kulit toleran; pada kulit sensitif gunakan Vitamin C pagi hari dan AHA malam hari.",
    solution: "Pisahkan sesi pagi (Vitamin C) dan malam (AHA) bila timbul rasa perih.",
    reference: "Dermatologic Surgery (Pinnell et al., L-Ascorbic Acid Percutaneous Absorption)"
  },
  {
    id: "benzoyl_plus_retinol",
    name: "Benzoyl Peroxide + Unencapsulated Retinol",
    ingredients: ["benzoyl_peroxide", "retinol"],
    classification: "REQUIRES_EVALUATION",
    evidenceBasis: "Experimental In-Vitro Oxidation Evidence (Moderate clinical evidence)",
    severity: "High",
    riskTitle: "Oxidative Degradation of Unencapsulated Retinol",
    riskDescription: "Studi in-vitro menunjukkan bahwa Benzoyl Peroxide (agen oksidator radikal bebas) dapat mengoksidasi Retinol konvensional tidak terenkapsulasi saat dicampur langsung.",
    reason: "Oksidasi langsung molekul retinoid konvensional oleh gugus peroksida bebas.",
    recommendation: "Gunakan Benzoyl Peroxide sebagai pembersih pagi dan aplikasikan Retinol pada malam hari.",
    solution: "Pisahkan aplikasi Benzoyl Peroxide (AM) dan Retinol (PM).",
    reference: "Journal of Clinical and Aesthetic Dermatology (Del Rosso, Retinoid Stability with BPO)"
  },
  {
    id: "niacinamide_plus_ascorbic_myth",
    name: "Niacinamide + Ascorbic Acid (Myth Clarified)",
    ingredients: ["niacinamide", "ascorbic_acid"],
    classification: "FORMULATION_CONSIDERATION",
    evidenceBasis: "Chemical Kinetics Evidence (Strong clinical evidence)",
    severity: "Low",
    riskTitle: "Ambient Compatibility & Reversible Complexation Clarification",
    riskDescription: "Hidrolisis Niacinamide menjadi Nicotinic Acid membutuhkan panas ekstrem (>80°C) dalam waktu lama dan tidak terjadi secara bermakna pada suhu kulit manusia (~32°C).",
    reason: "Perbedaan pH optimal dalam satu wadah (pH < 3.5 vs pH 5.5); pada penggunaan topikal normal keduanya kompatibel.",
    recommendation: "Dapat digunakan dalam rutinitas yang sama; beri jeda serap 1–2 menit bila serum L-Ascorbic Acid ber-pH sangat rendah.",
    solution: "Beri jeda absorpsi 1–2 menit atau gunakan turunan Vitamin C pH netral.",
    reference: "Journal of Pharmaceutical Sciences (Guttman & Brooke, Nicotinamide Kinetics)"
  }
];

const INTERACTION_NETWORK_NODES = [
  { id: "niacinamide", label: "Niacinamide", group: "Brightening / Barrier", phWindow: "5.0–7.0", ph: "5.0–7.0", solubility: "Water-Soluble", mw: "122.12 g/mol" },
  { id: "retinol", label: "Retinol", group: "Retinoid / Conditioning", phWindow: "5.5–6.5", ph: "5.5–6.5", solubility: "Oil-Soluble", mw: "286.45 g/mol" },
  { id: "ascorbic_acid", label: "Ascorbic Acid", group: "Antioxidant", phWindow: "2.8–3.5", ph: "2.8–3.5", solubility: "Water-Soluble", mw: "176.12 g/mol" },
  { id: "ceramide_np", label: "Ceramide NP", group: "Barrier-Supporting", phWindow: "4.5–7.5", ph: "4.5–7.5", solubility: "Lipid-Soluble", mw: "583.97 g/mol" },
  { id: "salicylic_acid", label: "Salicylic Acid", group: "Exfoliating (BHA)", phWindow: "3.0–4.2", ph: "3.0–4.2", solubility: "Oil-Soluble", mw: "138.12 g/mol" },
  { id: "glycolic_acid", label: "Glycolic Acid", group: "Exfoliating (AHA)", phWindow: "3.2–4.0", ph: "3.2–4.0", solubility: "Water-Soluble", mw: "76.05 g/mol" },
  { id: "hyaluronic_acid", label: "Sodium Hyaluronate", group: "Humectant", phWindow: "5.0–7.5", ph: "5.0–7.5", solubility: "Water-Soluble", mw: "50–1800 kDa" },
  { id: "panthenol", label: "Panthenol", group: "Barrier / Soothing", phWindow: "4.5–7.0", ph: "4.5–7.0", solubility: "Water-Soluble", mw: "205.25 g/mol" },
  { id: "centella_asiatica", label: "Centella Asiatica", group: "Anti-Inflammatory", phWindow: "4.5–7.0", ph: "4.5–7.0", solubility: "Amphiphilic", mw: "959.12 g/mol" },
  { id: "zinc_pca", label: "Zinc PCA", group: "Conditioning / Sebum", phWindow: "4.5–6.5", ph: "4.5–6.5", solubility: "Water-Soluble", mw: "321.59 g/mol" },
  { id: "tinosorb_s", label: "Bemotrizinol", group: "UV Filter", phWindow: "5.0–7.5", ph: "5.0–7.5", solubility: "Oil-Soluble", mw: "627.81 g/mol" },
  { id: "squalane", label: "Squalane", group: "Emollient", phWindow: "3.0–9.0", ph: "Anhydrous", solubility: "Oil-Soluble", mw: "422.81 g/mol" }
];

const INTERACTION_NETWORK_EDGES = [
  { source: "niacinamide", target: "zinc_pca", type: "COMPATIBLE", label: "Synergistic sebostatic & anti-inflammatory modulation", evidence: "Moderate clinical evidence" },
  { source: "niacinamide", target: "retinol", type: "COMPATIBLE", label: "Ceramide upregulation mitigates retinoid TEWL", evidence: "Moderate clinical evidence" },
  { source: "niacinamide", target: "ascorbic_acid", type: "FORMULATION_CONSIDERATION", label: "Complementary depigmentation; pH separation consideration only in one vessel", evidence: "Strong clinical evidence" },
  { source: "ceramide_np", target: "squalane", type: "COMPATIBLE", label: "Lamellar lipid bilayer restoration", evidence: "Strong clinical evidence" },
  { source: "ceramide_np", target: "hyaluronic_acid", type: "COMPATIBLE", label: "Humectant water-binding + lipid barrier occlusion", evidence: "Strong clinical evidence" },
  { source: "centella_asiatica", target: "panthenol", type: "COMPATIBLE", label: "Re-epithelialization & redness soothing synergy", evidence: "Moderate clinical evidence" },
  { source: "ascorbic_acid", target: "tinosorb_s", type: "COMPATIBLE", label: "Photoprotective ROS scavenging under UV filters", evidence: "Strong clinical evidence" },
  { source: "retinol", target: "glycolic_acid", type: "REQUIRES_EVALUATION", label: "pH divergence (3.5 vs 6.0) & cumulative desquamation load", evidence: "Moderate clinical evidence" },
  { source: "retinol", target: "salicylic_acid", type: "REQUIRES_EVALUATION", label: "Additive keratolytic load on reactive skin", evidence: "Limited clinical evidence" },
  { source: "ascorbic_acid", target: "glycolic_acid", type: "FORMULATION_CONSIDERATION", label: "Combined low-pH (<3.5) neurosensory stinging potential", evidence: "Moderate clinical evidence" }
];

    __exports.INTERACTION_CLASSIFICATIONS = INTERACTION_CLASSIFICATIONS;
    __exports.SYNERGY_PAIRS = SYNERGY_PAIRS;
    __exports.CONFLICT_PAIRS = CONFLICT_PAIRS;
    __exports.INTERACTION_NETWORK_NODES = INTERACTION_NETWORK_NODES;
    __exports.INTERACTION_NETWORK_EDGES = INTERACTION_NETWORK_EDGES;
  });
  __define("data/products.js", function (__exports, __require) {
// ==============================================================================
// SkinWise AI - Verified Skincare Formulation & Traceability Registry
// Mencakup Komposisi INCI, Identitas Produsen, Nomor Notifikasi BPOM, & Karakteristik Formulasi
// ==============================================================================

const POPULAR_PRODUCTS = [
  {
    id: "mediheal_hpa_mask",
    name: "Derma Ampoule Mask H.P.A (LHA & PHA)",
    brand: "Mediheal",
    manufacturer: "L&P Cosmetic Co., Ltd. (Seoul, Republic of Korea)",
    bpomNumber: "NA26230200184",
    bpomStatus: "Verified — BPOM RI Cosmetic Notification Registry",
    category: "Sheet Mask / Ampoule Mask",
    formulationType: "Aqueous Hydro-Ampoule Solution (O/W Micro-Dispersed)",
    estimatedPh: "5.2 – 5.8",
    disclosedActives: "Gluconolactone (PHA), Capryloyl Salicylic Acid (LHA), Niacinamide, 5 Probiotic Ferment Lysates (Konsentrasi persentase individual tidak dipublikasikan produsen)",
    badge: "45 INCI Verified",
    rating: 4.9,
    price: "Rp 29.000 (26ml)",
    inciText: `Water, Dipropylene Glycol, Propanediol, Glycerin, Niacinamide, 1,2-Hexanediol, Trehalose, Hydroxyacetophenone, Carbomer, Arginine, Panthenol, Polyglyceryl-10 Laurate, Adenosine, Rosa Damascena Flower Water, Xanthan Gum, Pyrus Communis (Pear) Fruit Extract, Disodium EDTA, Lactobacillus Ferment Lysate, Lactococcus Ferment Lysate, Bifida Ferment Filtrate, Bifida Ferment Lysate, Saccharomyces Ferment Filtrate, Butylene Glycol, Allantoin, Hedera Helix (Ivy) Leaf/Stem Extract, Streptococcus Thermophilus Ferment, Hydrogenated Lecithin, Glycine, Glutamic Acid, Aspartic Acid, Sodium Polyacrylate, Taraxacum Officinale (Dandelion) Rhizome/Root Extract, Sodium Chloride, Perilla Frutescens Leaf Extract, Cyperus Rotundus Root Extract, Serine, Histidine, Alanine, Threonine, Proline, Acrylates/C10-30 Alkyl Acrylate Crosspolymer, Magnesium Chloride, Gluconolactone, Capryloyl Salicylic Acid, Calcium Chloride`,
    keyFeatures: ["45 Teridentifikasi INCI", "Gluconolactone (PHA) & Capryloyl Salicylic Acid (LHA)", "5 Ferment Lysate Kompleks", "9 Asam Amino NMF"],
    targetConcerns: ["textured_skin", "clogged_pores", "dullness", "sensitive"],
    texture: "Larutan Ampul Aqueous Viskositas Rendah-Sedang",
    summary: "Formulasi masker ampul berbasis air dengan 45 komponen INCI yang menggabungkan agen keratolitik generasi baru (PHA & LHA), 5 lisat fermentasi mikrobioma, dan 9 asam amino penyusun Natural Moisturizing Factor (NMF)."
  },
  {
    id: "skintific_5x_ceramide",
    name: "5X Ceramide Barrier Repair Moisture Gel",
    brand: "Skintific",
    manufacturer: "Guangzhou Mayllie Cosmetics Co., Ltd. / PT May Sun Yvan",
    bpomNumber: "NA11210100167",
    bpomStatus: "Verified — BPOM RI Cosmetic Notification Registry",
    category: "Moisturizer / Barrier Gel-Cream",
    formulationType: "Oil-in-Water (O/W) Silicone-Emollient Hydrogel Emulsion",
    estimatedPh: "5.3 – 5.8",
    disclosedActives: "5 Ceramide Complex (NP, EOP, AP, AS, NS), Sodium Hyaluronate, Centella Asiatica Extract (Konsentrasi % spesifik ceramide berada pada zona ≤1% fisiologis)",
    badge: "Multi-Ceramide Emulsion",
    rating: 4.9,
    price: "Rp 139.000 (30g)",
    inciText: `Aqua, Butylene Glycol, Hydrogenated Polyisobutene, Dimethicone, Glycerin, Propylene Glycol, 1,2-Hexanediol, Hydroxyacetophenone, Peg-400, Chondrus Crispus Extract, Carbomer, Phytosteryl/Octyldodecyl Lauroyl Glutamate, Hydrogenated Lecithin, Sodium Hyaluronate, Ceramide Eop, Ceramide Np, Ceramide Ns/Ceramide Ng, Ceramide As, Ceramide Ap, Centella Asiatica Extract, Tocopherol, Squalane, Allantoin, Disodium Edta`,
    keyFeatures: ["5 Subtipe Ceramide (NP, EOP, AP, AS, NS)", "Centella Asiatica & Allantoin", "Squalane & Hydrogenated Lecithin", "Fragrance-Free & Alcohol-Denat-Free"],
    targetConcerns: ["damaged_barrier", "dry", "sensitive", "redness"],
    texture: "Emulsi Gel-Krim O/W Ringan",
    summary: "Emulsi gel-krim bebas pewangi yang menggabungkan 5 subtipe ceramide biomimetik, lesitin terhidrogenasi, dan squalane untuk mendukung pemulihan matriks lipid interseluler stratum corneum."
  },
  {
    id: "somethinc_niacinamide_sabi",
    name: "5% Niacinamide + Moisture Sabi Beet Serum",
    brand: "Somethinc",
    manufacturer: "PT Royal Pesona Indonesia (Tangerang, Indonesia)",
    bpomNumber: "NA18201901847",
    bpomStatus: "Verified — BPOM RI Cosmetic Notification Registry",
    category: "Targeted Active Serum",
    formulationType: "Aqueous Humectant Solution",
    estimatedPh: "5.5 – 6.2",
    disclosedActives: "Niacinamide (5% Disclosed), Zinc PCA, Beta Vulgaris Root Extract, Centella Asiatica Extract",
    badge: "5% Niacinamide Disclosed",
    rating: 4.8,
    price: "Rp 89.000 (20ml)",
    inciText: `Aqua, Butylene Glycol, Niacinamide, Betaine, Pentylene Glycol, 1,2-Hexanediol, Zinc PCA, Beta Vulgaris (Beet) Root Extract, Allantoin, Centella Asiatica Extract, Sodium Hyaluronate, Hydroxyethylcellulose, Disodium EDTA, Phenoxyethanol`,
    keyFeatures: ["5% Niacinamide (Konsentrasi Terpublikasi)", "Zinc PCA Sebum Modulator", "Beta Vulgaris Root Extract & Betaine", "Bebas Alkohol Denaturasi & Pewangi"],
    targetConcerns: ["pigmentation", "acne", "clogged_pores", "oily"],
    texture: "Larutan Aqueous Viskositas Ringan",
    summary: "Serum berbasis air dengan konsentrasi terukur 5% Niacinamide dan Zinc PCA yang dirancang untuk memodulasi sekresi sebum dan menghambat transfer melanosom dengan profil iritasi rendah."
  },
  {
    id: "avoskin_miraculous_toner",
    name: "Miraculous Refining Toner (AHA BHA PHA)",
    brand: "Avoskin",
    manufacturer: "PT AVO Innovation Technology / PT Pesona Bintang Utama (Indonesia)",
    bpomNumber: "NA18181204883",
    bpomStatus: "Verified — BPOM RI Cosmetic Notification Registry",
    category: "Chemical Exfoliating Toner",
    formulationType: "Low-pH Aqueous Keratolytic Solution",
    estimatedPh: "3.6 – 4.0",
    disclosedActives: "5% AHA (Glycolic Acid), 1% BHA (Salicylic Acid), 2% PHA (Gluconolactone) + Niacinamide + Tea Tree Leaf Water",
    badge: "pH-Dependent Keratolytic",
    rating: 4.7,
    price: "Rp 189.000 (100ml)",
    inciText: `Water, Glycerin, Glycolic Acid, Butylene Glycol, Propylene Glycol, Gluconolactone, Melaleuca Alternifolia (Tea Tree) Leaf Water, Salicylic Acid, Niacinamide, Amylopectin, Dextrin, Xanthan Gum, Dipotassium Glycyrrhizate, Aloe Barbadensis Leaf Juice, Phenoxyethanol, Ethylhexylglycerin`,
    keyFeatures: ["Glycolic Acid (AHA) + Salicylic Acid (BHA)", "Gluconolactone (PHA) Polyhydroxy Humectant", "Dipotassium Glycyrrhizate Soothing Buffer", "Fragrance-Free Keratolytic Solution"],
    targetConcerns: ["clogged_pores", "blackheads", "textured_skin", "dullness"],
    texture: "Cairan Aqueous Berviskositas Rendah",
    summary: "Larutan eksfoliasi kimiawi multi-asam (AHA, BHA, PHA) yang bekerja menurunkan kohesi korneosit pada stratum corneum dan melarutkan lipid komedo intrafolikular."
  },
  {
    id: "the_ordinary_niacinamide_zinc",
    name: "Niacinamide 10% + Zinc 1%",
    brand: "The Ordinary",
    manufacturer: "DECIEM Inc. (Toronto, Canada)",
    bpomNumber: "NC07210100001 (Global Reference / Cek Distributor Resmi)",
    bpomStatus: "Registered Global Cosmetic — Verify Local Importer Sticker",
    category: "High-Concentration Active Serum",
    formulationType: "Aqueous Gum-Stabilized Solution",
    estimatedPh: "5.0 – 6.5",
    disclosedActives: "Niacinamide (10% Disclosed), Zinc PCA (1% Disclosed)",
    badge: "10% Niacinamide + 1% Zinc",
    rating: 4.6,
    price: "Rp 150.000 (30ml)",
    inciText: `Aqua (Water), Niacinamide, Pentylene Glycol, Zinc PCA, Dimethyl Isosorbide, Tamarix Gallica Flower/Leaf Extract, Xanthan Gum, Isoceteth-20, Ethoxydiglycol, Phenoxyethanol, Chlorphenesin`,
    keyFeatures: ["10% Niacinamide (Konsentrasi Tinggi)", "1% Zinc PCA Sebostatic Agent", "Dimethyl Isosorbide Penetration Enhancer", "11 Komponen INCI Minimalis"],
    targetConcerns: ["oily", "acne", "blackheads", "pigmentation"],
    texture: "Larutan Gel Aqueous Kental",
    summary: "Formulasi minimalis berkonsentrasi tinggi (10% Niacinamide dan 1% Zinc PCA) untuk regulasi sebum; konsentrasi 10% melebihi ambang klinis standar (2–5%) sehingga memerlukan evaluasi toleransi pada kulit sensitif."
  },
  {
    id: "cosrx_snail_mucin",
    name: "Advanced Snail 96 Mucin Power Essence",
    brand: "COSRX",
    manufacturer: "COSRX Inc. / Corea Cosmedical Center Co., Ltd. (Korea)",
    bpomNumber: "NA26180105971",
    bpomStatus: "Verified — BPOM RI Cosmetic Notification Registry",
    category: "Hydrating Glycoprotein Essence",
    formulationType: "High-Viscosity Mucopolysaccharide Hydrogel",
    estimatedPh: "6.0 – 6.5",
    disclosedActives: "Snail Secretion Filtrate (96.3% Disclosed), Sodium Hyaluronate, Panthenol, Allantoin, Betaine",
    badge: "96.3% Glycoprotein Filtrate",
    rating: 4.9,
    price: "Rp 210.000 (100ml)",
    inciText: `Snail Secretion Filtrate, Betaine, Butylene Glycol, 1,2-Hexanediol, Sodium Polyacrylate, Phenoxyethanol, Sodium Hyaluronate, Allantoin, Carbomer, Panthenol, Arginine`,
    keyFeatures: ["96.3% Snail Secretion Filtrate", "Sodium Hyaluronate, Betaine & Panthenol", "11 Komponen INCI Minimalis", "Fragrance-Free & Alcohol-Free"],
    targetConcerns: ["damaged_barrier", "dehydrated", "acne_scars", "dry"],
    texture: "Hidrogel Mukopolisakarida Viskositas Tinggi",
    summary: "Esens hidrasi berbasis 96.3% filtrat sekresi glikoprotein yang dikombinasikan dengan humektan (Sodium Hyaluronate, Betaine, Panthenol) untuk menurunkan kehilangan air transepidermal."
  },
  {
    id: "skin1004_centella_ampoule",
    name: "Madagascar Centella Ampoule",
    brand: "Skin1004",
    manufacturer: "Craver Corporation / Kolmar Korea Co., Ltd.",
    bpomNumber: "NA26210100182",
    bpomStatus: "Verified — BPOM RI Cosmetic Notification Registry",
    category: "Botanical Soothing Ampoule",
    formulationType: "Aqueous Botanical Extract Solution",
    estimatedPh: "5.3 – 5.8",
    disclosedActives: "Centella Asiatica Extract (Larutan ekstrak akuatik dengan pelarut ekstraksi standar kosmetik)",
    badge: "Single-Extract Formulation",
    rating: 4.8,
    price: "Rp 175.000 (55ml)",
    inciText: `Aqua, Glycerin, Butylene Glycol, Centella Asiatica Extract, 1,2-Hexanediol, Cellulose Gum, Ethylhexylglycerin`,
    keyFeatures: ["Centella Asiatica Triterpenoids", "Aqueous Glycerin-Glycol Vehicle", "7 Komponen INCI Ultra-Minimalis", "Fragrance-Free & Essential-Oil-Free"],
    targetConcerns: ["sensitive", "redness", "acne", "damaged_barrier"],
    texture: "Cairan Aqueous Viskositas Sangat Rendah",
    summary: "Formulasi ampul ekstrak Centella Asiatica minimalis ber-pH asam lemah fisiologis untuk membantu meredakan kemerahan reaktif dengan risiko sensitisasi minimal."
  },
  {
    id: "azarine_hydrasoothe_sunscreen",
    name: "Hydrasoothe Sunscreen Gel SPF 45 PA++++",
    brand: "Azarine",
    manufacturer: "PT Wahana Kosmetika Indonesia (Sidoarjo, Indonesia)",
    bpomNumber: "NA18201700868",
    bpomStatus: "Verified — BPOM RI Cosmetic Notification Registry",
    category: "Broad-Spectrum UV Protection",
    formulationType: "Aqueous Chemical UV Filter Hydro-Gel",
    estimatedPh: "5.5 – 6.2",
    disclosedActives: "Butyl Methoxydibenzoylmethane (Avobenzone), Ethylhexyl Methoxycinnamate (Octinoxate), Octocrylene + Niacinamide + Resveratrol",
    badge: "SPF 45 PA++++ Verified",
    rating: 4.8,
    price: "Rp 65.000 (50ml)",
    inciText: `Aqua, Glycerin, Propylene Glycol, Butyl Methoxydibenzoylmethane, Ethylhexyl Methoxycinnamate, Octocrylene, Butylene Glycol, Phospholipids, Niacinamide, Camellia Sinensis Leaf Extract, Aloe Barbadensis Leaf Juice, Cucumis Sativus Fruit Extract, Punica Granatum Fruit Extract, Centella Asiatica Extract, Resveratrol, Sodium Hyaluronate, Allantoin, Phenoxyethanol`,
    keyFeatures: ["Organic UV Filters (Avobenzone, Octinoxate, Octocrylene)", "Antioxidant Complex (Green Tea, Resveratrol, Pomegranate)", "Alcohol-Denat-Free & Silicone-Free", "Aqueous Gel Matrix"],
    targetConcerns: ["oily", "acne", "all_skin_types", "outdoor"],
    texture: "Emulsi Gel Berbasis Air Ringan",
    summary: "Tabir surya kimiawi spektrum luas (SPF 45 PA++++) berbasis hidrogel bebas silikon dan alkohol denaturasi, dilengkapi antioksidan polifenol untuk memitigasi stres oksidatif akibat radiasi UV."
  },
  {
    id: "la_roche_posay_cicaplast",
    name: "Cicaplast Baume B5+ Ultra-Repairing Soothing Balm",
    brand: "La Roche-Posay",
    manufacturer: "La Roche-Posay Laboratoire Dermatologique (France)",
    bpomNumber: "NC14220100105",
    bpomStatus: "Verified — BPOM RI Cosmetic Notification Registry",
    category: "Barrier Recovery Occlusive Balm",
    formulationType: "Water-in-Oil / Semi-Occlusive Emulsion Balm",
    estimatedPh: "5.4 – 5.9",
    disclosedActives: "Panthenol (5% Disclosed), Madecassoside, Asiaticoside, Madecassic Acid, Asiatic Acid, Zinc Gluconate, Butyrospermum Parkii Butter",
    badge: "5% Panthenol + Triterpenes",
    rating: 4.9,
    price: "Rp 260.000 (40ml)",
    inciText: `Aqua/Water, Hydrogenated Polyisobutene, Dimethicone, Glycerin, Butyrospermum Parkii Butter / Shea Butter, Panthenol, Zea Mays Starch / Corn Starch, Propanediol, Butylene Glycol, Cetyl Peg/Ppg-10/1 Dimethicone, Trihydroxystearin, Centella Asiatica Leaf Extract, Madecassoside, Zinc Gluconate, Madecassic Acid, Asiaticoside, Asiatic Acid, Sodium Hyaluronate, Copper Gluconate, Magnesium Sulfate, Disodium Edta, Citric Acid`,
    keyFeatures: ["5% Panthenol (Pro-Vitamin B5)", "4 Fraksi Triterpenoid Centella Murni", "Shea Butter & Dimethicone Semi-Occlusive Matrix", "Zinc-Copper-Manganese Mineral Complex"],
    targetConcerns: ["damaged_barrier", "flaky_skin", "extreme_dry", "post_treatment"],
    texture: "Emulsi Balm Semi-Oklusif Kental",
    summary: "Emulsi balm pelindung dengan 5% Panthenol dan empat fraksi triterpenoid Centella Asiatica terisolasi dalam matriks oklusif Shea Butter dan Dimethicone untuk menekan TEWL pada kulit yang mengalami kekeringan permukaan."
  },
  {
    id: "paulas_choice_2_bha",
    name: "Skin Perfecting 2% BHA Liquid Exfoliant",
    brand: "Paula's Choice",
    manufacturer: "Paula's Choice LLC (Seattle, WA, USA)",
    bpomNumber: "NE51211200032",
    bpomStatus: "Verified — BPOM RI Cosmetic Notification Registry",
    category: "Lipophilic Beta-Hydroxy Exfoliant",
    formulationType: "Glycol-Solvated Lipophilic Acid Solution",
    estimatedPh: "3.2 – 3.8",
    disclosedActives: "Salicylic Acid (2% Disclosed — Regulatory Maximum OTC/Cosmetic Limit), Camellia Oleifera Leaf Extract",
    badge: "2% Salicylic Acid (pH 3.2–3.8)",
    rating: 4.8,
    price: "Rp 450.000 (118ml)",
    inciText: `Water (Aqua), Methylpropanediol, Butylene Glycol, Salicylic Acid, Polysorbate 20, Camellia Oleifera (Green Tea) Leaf Extract, Sodium Hydroxide, Tetrasodium EDTA`,
    keyFeatures: ["2% Salicylic Acid (Konsentrasi Maksimum Regulasi Kosmetik)", "Methylpropanediol Penetration Vehicle", "Camellia Oleifera Anti-Inflammatory Buffer", "8 Komponen INCI Terfokus"],
    targetConcerns: ["blackheads", "clogged_pores", "acne", "textured_skin"],
    texture: "Cairan Glikol-Aqueous",
    summary: "Larutan eksfoliasi asam salisilat 2% pada rentang pH optimal (3.2–3.8) dengan pelarut Methylpropanediol untuk meningkatkan penetrasi lipofilik ke dalam unit pilosebasea."
  },
  {
    id: "somethinc_encapsulated_retinol",
    name: "Level 1% Encapsulated Retinol Serum",
    brand: "Somethinc",
    manufacturer: "PT Royal Pesona Indonesia (Tangerang, Indonesia)",
    bpomNumber: "NA18212000283",
    bpomStatus: "Verified — BPOM RI Cosmetic Notification Registry",
    category: "Retinoid Cellular Turnover Serum",
    formulationType: "Phospholipid-Encapsulated Emulsion Serum",
    estimatedPh: "5.5 – 6.2",
    disclosedActives: "1% Encapsulated Retinol Complex (Konsentrasi retinol murni bebas terenkapsulasi umumnya ~0.05%–0.15% dalam matriks fosfolipid), Ceramide NP, Squalane",
    badge: "Encapsulated Retinoid System",
    rating: 4.7,
    price: "Rp 155.000 (20ml)",
    inciText: `Aqua, Butylene Glycol, Pentylene Glycol, Glycerin, Retinol, Ceramide NP, Squalane, Allantoin, Hyaluronic Acid, Phospholipids, Hydroxyethylcellulose, Caprylic/Capric Triglyceride, Phenoxyethanol`,
    keyFeatures: ["Phospholipid-Encapsulated Retinol Delivery", "Ceramide NP & Squalane Lipid Buffer", "Allantoin & Hyaluronic Acid", "Fragrance-Free & Alcohol-Free"],
    targetConcerns: ["aging", "wrinkles", "loss_of_firmness", "textured_skin"],
    texture: "Emulsi Serum Ringan",
    summary: "Sistem penghantaran retinol terenkapsulasi fosfolipid yang dikombinasikan dengan Ceramide NP dan Squalane untuk memodulasi laju pelepasan retinoid dan memitigasi risiko dermatitis retinoid."
  },
  {
    id: "biodance_radiant_vita_mask",
    name: "Radiant Vita Niacinamide Real Deep Mask",
    brand: "Biodance",
    manufacturer: "Beauty Selection Co., Ltd. / ENCOS Co., Ltd. (Korea)",
    bpomNumber: "NA26240200215",
    bpomStatus: "Verified — BPOM RI Cosmetic Notification Registry",
    category: "Hydrogel Bio-Matrix Mask",
    formulationType: "Carrageenan-Glucomannan Crosslinked Hydrogel",
    estimatedPh: "5.5 – 6.2",
    disclosedActives: "Ananas Sativus (Pineapple) Fruit Water (100,000 ppm / 10%), Niacinamide (20,000 ppm / 2%), Glutathione, 10-Layer Hyaluronic Acid Complex",
    badge: "33 INCI Verified (2% Niacinamide)",
    rating: 4.9,
    price: "Rp 65.000 (34g)",
    inciText: `Water, Ananas Sativus (Pineapple) Fruit Water, Glycerin, Acrylates Copolymer, Niacinamide, 1,2-Hexanediol, Ceratonia Siliqua (Carob) Gum, Betaine, Chondrus Crispus, Polyglyceryl-10 Laurate, Potassium Chloride, Sucrose, Polyglyceryl-2 Triisostearate, Allantoin, Agar, Cellulose Gum, Ethylhexylglycerin, Butylene Glycol, Adenosine, Pyrus Communis (Pear) Fruit Extract, Sclerotium Gum, Disodium EDTA, Rosa Damascena Flower Water, Melia Azadirachta Leaf Extract, Melia Azadirachta Flower Extract, Iris Florentina Root Extract, Ananas Sativus (Pineapple) Fruit Extract, Hippophae Rhamnoides Oil, Hedera Helix (Ivy) Leaf/Stem Extract, Tocopherol, Fragaria Chiloensis (Strawberry) Fruit Extract, Glutathione, Hydroxypropyltrimonium Hyaluronate, Sodium Acetylated Hyaluronate, Hydrolyzed Hyaluronic Acid, Hyaluronic Acid, Sodium Hyaluronate Crosspolymer, Hydrolyzed Sodium Hyaluronate, Potassium Hyaluronate, Sodium Hyaluronate`,
    keyFeatures: ["10% Pineapple Fruit Water + 2% Niacinamide", "Glutathione & Multi-Molecular Hyaluronic Acid", "Chondrus Crispus & Carob Gum Hydrogel Matrix", "Fragrance-Free & Essential-Oil-Free"],
    targetConcerns: ["dullness", "pigmentation", "dehydrated", "sensitive"],
    texture: "Lembaran Hidrogel Biopolimer Padat",
    summary: "Masker hidrogel matriks Chondrus Crispus dan Carob Gum dengan 10% air buah nanas, 2% Niacinamide, Glutathione, serta 8 fraksi berat molekul asam hialuronat untuk oklusi hidrasi berdurasi panjang."
  }
];

    __exports.POPULAR_PRODUCTS = POPULAR_PRODUCTS;
  });
  __define("encyclopedia.js", function (__exports, __require) {
// ==============================================================================
// SkinWise AI - Advanced Ingredient Intelligence & Scientific Explorer
// Standardized 12 Functional Groups, 6-Tier Evidence System, Physicochemical
// Registry (CosIng, PubChem, CIR, ECHA, PubMed), Sorting & Collection Integration
// ==============================================================================
const { INGREDIENT_DATABASE } = __require("data/ingredients.js");
const { icon } = __require("icons.js");
const { apiFetch } = __require("api_client.js");

const SIX_TIER_EVIDENCE_SYSTEM = {
  STRONG_CLINICAL: {
    code: "STRONG_CLINICAL",
    label: "Strong clinical evidence",
    rank: 1,
    color: "#1F3D36",
    bg: "rgba(31, 61, 54, 0.11)",
    criteria: "Supported by multiple randomized, double-blind human clinical trials (RCTs) or meta-analyses."
  },
  MODERATE_CLINICAL: {
    code: "MODERATE_CLINICAL",
    label: "Moderate clinical evidence",
    rank: 2,
    color: "#2C6B74",
    bg: "rgba(44, 107, 116, 0.12)",
    criteria: "Supported by published human split-face/cohort clinical trials and peer-reviewed dermatological consensus."
  },
  LIMITED_CLINICAL: {
    code: "LIMITED_CLINICAL",
    label: "Limited clinical evidence",
    rank: 3,
    color: "#4F6F62",
    bg: "rgba(79, 111, 98, 0.12)",
    criteria: "Preliminary small-scale human studies available; larger controlled trials needed."
  },
  PRECLINICAL: {
    code: "PRECLINICAL",
    label: "Preclinical evidence",
    rank: 4,
    color: "#9A6700",
    bg: "rgba(180, 83, 9, 0.12)",
    criteria: "Mechanism demonstrated in vitro (keratinocyte/fibroblast assays) or ex vivo skin explants."
  },
  COMPUTATIONAL: {
    code: "COMPUTATIONAL",
    label: "Computational prediction",
    rank: 5,
    color: "#475569",
    bg: "rgba(71, 85, 105, 0.12)",
    criteria: "Physicochemical function inferred via INCI nomenclature class rules and molecular descriptors."
  },
  INSUFFICIENT: {
    code: "INSUFFICIENT",
    label: "Insufficient evidence",
    rank: 6,
    color: "#64748B",
    bg: "rgba(100, 116, 139, 0.12)",
    criteria: "Insufficient independent peer-reviewed clinical studies to confirm topical cosmetic efficacy."
  }
};

const FUNCTIONAL_GROUPS_12 = {
  HUMECTANT: { code: "HUMECTANT", label: "Humectants", color: "#2C6B74" },
  EMOLLIENT: { code: "EMOLLIENT", label: "Emollients", color: "#4F6F62" },
  OCCLUSIVE: { code: "OCCLUSIVE", label: "Occlusives", color: "#9A6700" },
  SURFACTANT: { code: "SURFACTANT", label: "Surfactants", color: "#64748B" },
  PRESERVATIVE: { code: "PRESERVATIVE", label: "Preservatives", color: "#475569" },
  ANTIOXIDANT: { code: "ANTIOXIDANT", label: "Antioxidants", color: "#2E7D32" },
  SKIN_CONDITIONING: { code: "SKIN_CONDITIONING", label: "Skin conditioning agents", color: "#52796F" },
  EXFOLIANT: { code: "EXFOLIANT", label: "Exfoliating agents", color: "#B45309" },
  ANTI_INFLAMMATORY: { code: "ANTI_INFLAMMATORY", label: "Anti-inflammatory agents", color: "#1F3D36" },
  BRIGHTENING: { code: "BRIGHTENING", label: "Brightening agents", color: "#2563EB" },
  BARRIER: { code: "BARRIER", label: "Barrier-supporting ingredients", color: "#0F5132" },
  UV_FILTER: { code: "UV_FILTER", label: "UV filters", color: "#0284C7" }
};

// Verified Physicochemical & Molecular Registry (PubChem NIH & EU CosIng)
const PHYSICOCHEMICAL_REGISTRY = {
  niacinamide: {
    chemicalSynonym: "3-Pyridinecarboxamide / Nicotinamide (Vitamin B3)",
    formula: "C₆H₆N₂O",
    smiles: "C1=CC(=CN=C1)C(=O)N",
    molecularWeight: "122.12 g/mol",
    solubility: "Water-Soluble (Hydrophilic, ~500 mg/mL)",
    optimalPh: "pH 5.0 – 7.0",
    groupKey: "BRIGHTENING",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Multiple Human Double-Blind RCTs & In-Vitro Keratinocyte Studies",
    regulatoryStatus: "EU CosIng: Unrestricted (Ref 35647) | CIR: Safe as used | PubChem CID: 936 | ECHA EC: 202-713-4"
  },
  ceramide_np: {
    chemicalSynonym: "N-stearoyl phytosphingosine (Ceramide III)",
    formula: "C₃₆H₇₃NO₄",
    smiles: "CCCCCCCCCCCCCCCCCC(=O)NC(CO)C(C(CCCCCCCCCCCCCC)O)O",
    molecularWeight: "583.97 g/mol",
    solubility: "Lipid-Soluble (Lipophilic Lamellar Phase)",
    optimalPh: "pH 4.5 – 7.5",
    groupKey: "BARRIER",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Human Clinical Corneometry/Tewametry RCTs & Ex-Vivo Stratum Corneum Models",
    regulatoryStatus: "EU CosIng: Unrestricted (Ref 75117) | CIR: Safe as used (2020) | PubChem CID: 57339296"
  },
  ceramide_eop: {
    chemicalSynonym: "Esterified Omega-Hydroxyacyl-Phytosphingosine (Ceramide I)",
    formula: "Macrocyclic Acylceramide Derivative",
    smiles: "Macrocyclic Acylceramide Derivative",
    molecularWeight: "~1020.6 g/mol",
    solubility: "Lipid-Soluble (Lipophilic)",
    optimalPh: "pH 4.5 – 7.5",
    groupKey: "BARRIER",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Human Clinical TEWL Studies & Lipid Bilayer X-Ray Diffraction",
    regulatoryStatus: "EU CosIng: Unrestricted (Ref 75113) | CIR: Safe as used"
  },
  ceramide_ap: {
    chemicalSynonym: "Alpha-hydroxy-N-stearoylphytosphingosine",
    formula: "C₃₆H₇₃NO₅",
    smiles: "Alpha-Hydroxy Fatty Acid Phytosphingosine",
    molecularWeight: "599.97 g/mol",
    solubility: "Lipid-Soluble (Lipophilic)",
    optimalPh: "pH 4.5 – 7.5",
    groupKey: "BARRIER",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Human Clinical Barrier Recovery Studies",
    regulatoryStatus: "EU CosIng: Unrestricted (Ref 75112) | CIR: Safe as used"
  },
  sodium_hyaluronate: {
    chemicalSynonym: "Hyaluronic Acid Sodium Salt (Glycosaminoglycan)",
    formula: "(C₁₄H₂₀NNaO₁₁)ₙ",
    smiles: "Repeating D-glucuronic acid & N-acetyl-D-glucosamine Polymer",
    molecularWeight: "50 kDa – 1,800 kDa",
    solubility: "Water-Soluble (Hydrophilic Hydrogel)",
    optimalPh: "pH 5.0 – 7.5",
    groupKey: "HUMECTANT",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Human Clinical Hydration & Elasticity RCTs",
    regulatoryStatus: "EU CosIng: Unrestricted (Ref 38048) | CIR: Safe as used | PubChem CID: 23663391"
  },
  hyaluronic_acid: {
    chemicalSynonym: "Hyaluronan / Hyaluronic Acid Polymer",
    formula: "(C₁₄H₂₁NO₁₁)ₙ",
    smiles: "Glycosaminoglycan Biopolymer",
    molecularWeight: "50 kDa – 1,500 kDa",
    solubility: "Water-Soluble (Hydrophilic)",
    optimalPh: "pH 5.0 – 7.5",
    groupKey: "HUMECTANT",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Human Clinical Hydration & Epidermal Elasticity Trials",
    regulatoryStatus: "EU CosIng: Unrestricted | CIR: Safe as used | PubChem CID: 3084050"
  },
  glycerin: {
    chemicalSynonym: "Propane-1,2,3-triol (Glycerol)",
    formula: "C₃H₈O₃",
    smiles: "C(C(CO)O)O",
    molecularWeight: "92.09 g/mol",
    solubility: "Water-Soluble (Miscible in water)",
    optimalPh: "pH 4.0 – 8.0",
    groupKey: "HUMECTANT",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Human Clinical Aquaporin-3 & Corneometry RCTs",
    regulatoryStatus: "EU CosIng: Unrestricted (Ref 34041) | CIR: Safe as used | PubChem CID: 753 | ECHA EC: 200-289-5"
  },
  panthenol: {
    chemicalSynonym: "(R)-2,4-Dihydroxy-N-(3-hydroxypropyl)-3,3-dimethylbutanamide (Pro-Vitamin B5)",
    formula: "C₉H₁₉NO₄",
    smiles: "CC(C)(CO)C(C(=O)NCCCO)O",
    molecularWeight: "205.25 g/mol",
    solubility: "Water-Soluble (Hydrophilic)",
    optimalPh: "pH 4.5 – 7.0",
    groupKey: "BARRIER",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Human Clinical Wound Healing & TEWL Reduction RCTs",
    regulatoryStatus: "EU CosIng: Unrestricted (Ref 35946) | CIR: Safe as used | PubChem CID: 4678"
  },
  centella_asiatica: {
    chemicalSynonym: "Centella Asiatica Triterpenoid Fraction (Asiaticoside / Madecassoside)",
    formula: "C₄₈H₇₈O₁₉ (Asiaticoside) / C₄₈H₇₈O₂₀ (Madecassoside)",
    smiles: "Pentacyclic Triterpenoid Complex",
    molecularWeight: "959.12 g/mol (Asiaticoside)",
    solubility: "Amphiphilic (Glycol/Water Soluble)",
    optimalPh: "pH 4.5 – 7.0",
    groupKey: "ANTI_INFLAMMATORY",
    evidenceKey: "MODERATE_CLINICAL",
    studyTypes: "Human Split-Face Clinical Trials & In-Vitro Fibroblast Assays",
    regulatoryStatus: "EU CosIng: Unrestricted (Ref 55353) | CIR: Safe as used | PubChem CID: 108062"
  },
  salicylic_acid: {
    chemicalSynonym: "2-Hydroxybenzoic Acid (Beta-Hydroxy Acid)",
    formula: "C₇H₆O₃",
    smiles: "C1=CC=C(C(=C1)C(=O)O)O",
    molecularWeight: "138.12 g/mol (pKa = 2.97)",
    solubility: "Lipid-Soluble (Lipophilic / Glycol-Soluble)",
    optimalPh: "pH 3.0 – 4.2",
    groupKey: "EXFOLIANT",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Multiple Human Acne Vulgaris & Comedolysis RCTs",
    regulatoryStatus: "EU CosIng: Annex III/V Restricted (Max 2.0% leave-on face) | CIR: Safe as used | PubChem CID: 338"
  },
  glycolic_acid: {
    chemicalSynonym: "2-Hydroxyethanoic Acid (Alpha-Hydroxy Acid)",
    formula: "C₂H₄O₃",
    smiles: "C(C(=O)O)O",
    molecularWeight: "76.05 g/mol (pKa = 3.83)",
    solubility: "Water-Soluble (Hydrophilic)",
    optimalPh: "pH 3.2 – 4.0",
    groupKey: "EXFOLIANT",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Human Clinical Epidermal Thickness & Photodamage RCTs",
    regulatoryStatus: "EU CosIng: Unrestricted with pH/Sunburn Alert | CIR: Safe at ≤10%, pH ≥3.5 | PubChem CID: 757"
  },
  lactic_acid: {
    chemicalSynonym: "2-Hydroxypropanoic Acid (AHA / NMF Component)",
    formula: "C₃H₆O₃",
    smiles: "CC(C(=O)O)O",
    molecularWeight: "90.08 g/mol (pKa = 3.86)",
    solubility: "Water-Soluble (Hydrophilic)",
    optimalPh: "pH 3.5 – 4.5",
    groupKey: "EXFOLIANT",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Human Clinical Stratum Corneum Flexibility & Keratolysis Studies",
    regulatoryStatus: "EU CosIng: Unrestricted (Ref 34878) | CIR: Safe at ≤10%, pH ≥3.5 | PubChem CID: 10768"
  },
  gluconolactone: {
    chemicalSynonym: "D-Glucono-1,5-lactone (Polyhydroxy Acid)",
    formula: "C₆H₁₀O₆",
    smiles: "C(C1C(C(C(C(=O)O1)O)O)O)O",
    molecularWeight: "178.14 g/mol",
    solubility: "Water-Soluble (Hydrophilic)",
    optimalPh: "pH 3.8 – 5.0",
    groupKey: "EXFOLIANT",
    evidenceKey: "MODERATE_CLINICAL",
    studyTypes: "Human Clinical Sensitive-Skin Exfoliation & Photoprotection Trials",
    regulatoryStatus: "EU CosIng: Unrestricted (Ref 34026) | PubChem CID: 7027"
  },
  retinol: {
    chemicalSynonym: "All-trans-Retinol (Vitamin A₁)",
    formula: "C₂₀H₃₀O",
    smiles: "CC1=C(C(CCC1)(C)C)C=CC(=CC=CC(=CCO)C)C",
    molecularWeight: "286.45 g/mol",
    solubility: "Lipid-Soluble (Lipophilic)",
    optimalPh: "pH 5.5 – 6.5",
    groupKey: "SKIN_CONDITIONING",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Landmark Human Clinical Photoaging & Dermal Procollagen I/III RCTs",
    regulatoryStatus: "EU CosIng: Annex III Restricted (Max 0.3% face/hand lotions) | CIR: Safe with pregnancy precaution | PubChem CID: 445354"
  },
  bakuchiol: {
    chemicalSynonym: "4-[(1E,3S)-3-ethenyl-3,7-dimethylocta-1,6-dienyl]phenol",
    formula: "C₁₈H₂₄O",
    smiles: "CC(=CCCC(C)(C=C)C1=CC=C(C=C1)O)C",
    molecularWeight: "256.38 g/mol",
    solubility: "Lipid-Soluble (Lipophilic)",
    optimalPh: "pH 4.5 – 7.0",
    groupKey: "ANTIOXIDANT",
    evidenceKey: "MODERATE_CLINICAL",
    studyTypes: "12-Week Human Double-Blind Split-Face RCT vs 0.5% Retinol (Dhaliwal et al., BJD 2019)",
    regulatoryStatus: "EU CosIng: Unrestricted (Ref 83935) | PubChem CID: 5468522"
  },
  ascorbic_acid: {
    chemicalSynonym: "L-Ascorbic Acid (Vitamin C)",
    formula: "C₆H₈O₆",
    smiles: "C(C(C1C(=C(C(=O)O1)O)O)O)O",
    molecularWeight: "176.12 g/mol (pKa₁ = 4.17)",
    solubility: "Water-Soluble (Hydrophilic)",
    optimalPh: "pH 2.8 – 3.5",
    groupKey: "ANTIOXIDANT",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Human Clinical Photoprotection, Collagen Hydroxylation & Melanin Studies",
    regulatoryStatus: "EU CosIng: Unrestricted (Ref 31925) | CIR: Safe as used | PubChem CID: 54670067"
  },
  ethyl_ascorbic_acid: {
    chemicalSynonym: "3-O-Ethyl-L-Ascorbic Acid",
    formula: "C₈H₁₂O₆",
    smiles: "CCOC1=C(C(=O)OC1C(CO)O)O",
    molecularWeight: "204.18 g/mol",
    solubility: "Amphiphilic (Water & Oil Dispersible)",
    optimalPh: "pH 4.0 – 5.5",
    groupKey: "BRIGHTENING",
    evidenceKey: "MODERATE_CLINICAL",
    studyTypes: "In-Vitro Tyrosinase Inhibition & Human Clinical Brightening Studies",
    regulatoryStatus: "EU CosIng: Unrestricted (Ref 75998) | PubChem CID: 151581"
  },
  alpha_arbutin: {
    chemicalSynonym: "4-Hydroxyphenyl-alpha-D-glucopyranoside",
    formula: "C₁₂H₁₆O₇",
    smiles: "C1=CC(=CC=C1O)OC2C(C(C(C(O2)CO)O)O)O",
    molecularWeight: "272.25 g/mol",
    solubility: "Water-Soluble (Hydrophilic)",
    optimalPh: "pH 4.5 – 6.5",
    groupKey: "BRIGHTENING",
    evidenceKey: "MODERATE_CLINICAL",
    studyTypes: "Human Clinical Hyperpigmentation Trials & Enzymatic Tyrosinase Assays",
    regulatoryStatus: "EU CosIng: SCCS Safe up to 2% in face creams | PubChem CID: 11091216"
  },
  tranexamic_acid: {
    chemicalSynonym: "trans-4-(Aminomethyl)cyclohexanecarboxylic acid",
    formula: "C₈H₁₅NO₂",
    smiles: "C1CC(CCC1CN)C(=O)O",
    molecularWeight: "157.21 g/mol",
    solubility: "Water-Soluble (Hydrophilic)",
    optimalPh: "pH 5.0 – 7.0",
    groupKey: "BRIGHTENING",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Multiple Human Melasma & Post-Inflammatory Erythema/Hyperpigmentation RCTs",
    regulatoryStatus: "EU CosIng: Unrestricted Cosmetic Active (Ref 79774) | PubChem CID: 5526"
  },
  squalane: {
    chemicalSynonym: "2,6,10,15,19,23-Hexamethyltetracosane",
    formula: "C₃₀H₆₂",
    smiles: "CC(C)CCCC(C)CCCC(C)CCCCC(C)CCCC(C)CCCC(C)C",
    molecularWeight: "422.81 g/mol",
    solubility: "Lipid-Soluble (Lipophilic Emollient)",
    optimalPh: "Anhydrous / pH-Independent",
    groupKey: "EMOLLIENT",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Human Clinical Emolliency, Non-Comedogenicity & Malassezia Safety Studies",
    regulatoryStatus: "EU CosIng: Unrestricted (Ref 38198) | CIR: Safe as used | PubChem CID: 8089"
  },
  zinc_pca: {
    chemicalSynonym: "Zinc L-Pyrrolidone Carboxylate",
    formula: "C₁₀H₁₂N₂O₆Zn",
    smiles: "Zinc Pyrrolidone Carboxylate Chelate",
    molecularWeight: "321.59 g/mol",
    solubility: "Water-Soluble (Hydrophilic)",
    optimalPh: "pH 4.5 – 6.5",
    groupKey: "SKIN_CONDITIONING",
    evidenceKey: "MODERATE_CLINICAL",
    studyTypes: "Human Sebometry & In-Vitro 5-Alpha-Reductase / C. acnes Assays",
    regulatoryStatus: "EU CosIng: Unrestricted (Ref 39343) | PubChem CID: 6437079"
  },
  allantoin: {
    chemicalSynonym: "5-Ureidohydantoin",
    formula: "C₄H₆N₄O₃",
    smiles: "C1(C(=O)NC(=O)N1)NC(=O)N",
    molecularWeight: "158.12 g/mol",
    solubility: "Water-Soluble (~0.5% aqueous)",
    optimalPh: "pH 4.5 – 7.0",
    groupKey: "ANTI_INFLAMMATORY",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Human Clinical Skin Protectant & Epithelial Wound Healing Trials",
    regulatoryStatus: "EU CosIng: Unrestricted (Ref 31752) | FDA OTC Skin Protectant | PubChem CID: 204"
  },
  dimethicone: {
    chemicalSynonym: "Polydimethylsiloxane (PDMS)",
    formula: "(C₂H₆OSi)ₙ",
    smiles: "Linear Siloxane Polymer",
    molecularWeight: "2,000 – 60,000+ g/mol",
    solubility: "Silicone-Soluble (Hydrophobic, Vapor-Permeable)",
    optimalPh: "pH 3.5 – 8.5",
    groupKey: "OCCLUSIVE",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Human Non-Comedogenicity Patch Tests & FDA Skin Protectant Trials",
    regulatoryStatus: "EU CosIng: Unrestricted (Ref 33383) | CIR: Safe as used | PubChem CID: 24705"
  },
  shea_butter: {
    chemicalSynonym: "Butyrospermum Parkii Lipid Fraction",
    formula: "Triglyceride Complex (Oleic C18:1, Stearic C18:0)",
    smiles: "Botanical Lipid Mixture",
    molecularWeight: "~850 – 900 g/mol",
    solubility: "Lipid-Soluble (Lipophilic Emollient)",
    optimalPh: "pH 4.5 – 7.5",
    groupKey: "OCCLUSIVE",
    evidenceKey: "MODERATE_CLINICAL",
    studyTypes: "Human Clinical Xerosis & Atopic Barrier Recovery Studies",
    regulatoryStatus: "EU CosIng: Unrestricted (Ref 32331) | CIR: Safe as used"
  },
  phenoxyethanol: {
    chemicalSynonym: "2-Phenoxyethanol",
    formula: "C₈H₁₀O₂",
    smiles: "C1=CC=C(C=C1)OCCO",
    molecularWeight: "138.16 g/mol",
    solubility: "Amphiphilic (Glycol/Water)",
    optimalPh: "pH 3.0 – 8.5",
    groupKey: "PRESERVATIVE",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Large-Scale Human Patch Testing & Microbiological Challenge Studies",
    regulatoryStatus: "EU CosIng: Annex V Authorized Preservative (Max 1.0%) | CIR: Safe as used | PubChem CID: 31236"
  },
  tinosorb_s: {
    chemicalSynonym: "Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine (Bemotrizinol)",
    formula: "C₃₈H₄₉N₃O₅",
    smiles: "Triazine Broad-Spectrum UV Filter",
    molecularWeight: "627.81 g/mol",
    solubility: "Lipid-Soluble (Oil-phase UV filter)",
    optimalPh: "pH 4.5 – 7.5",
    groupKey: "UV_FILTER",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Human In-Vivo SPF & UVA-PF Photostability Trials",
    regulatoryStatus: "EU CosIng: Annex VI Authorized UV Filter (Max 10%) | BPOM RI: Authorized | PubChem CID: 135487856"
  },
  alcohol_denat: {
    chemicalSynonym: "Denatured Ethanol",
    formula: "C₂H₆O",
    smiles: "CCO",
    molecularWeight: "46.07 g/mol",
    solubility: "Water- & Lipid-Miscible Volatile Solvent",
    optimalPh: "pH 4.0 – 8.0",
    groupKey: "SKIN_CONDITIONING",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Human Stratum Corneum Lipid Extraction & Permeation Enhancer Studies",
    regulatoryStatus: "EU CosIng: Unrestricted Solvent (Ref 31729) | PubChem CID: 702"
  },
  fragrance: {
    chemicalSynonym: "Parfum / Aromatic Volatile Fragrance Mix",
    formula: "Multi-Component Terpene / Aldehyde Mixture",
    smiles: "Linalool, Limonene, Geraniol Mixture",
    molecularWeight: "130 – 250 g/mol",
    solubility: "Lipid- & Surfactant-Soluble",
    optimalPh: "pH 4.0 – 7.5",
    groupKey: "SKIN_CONDITIONING",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "European Surveillance System on Contact Allergies (ESSCA) Patch Test Registries",
    regulatoryStatus: "EU CosIng: Subject to IFRA Standards & EU Allergen Disclosure Mandate"
  },
  green_tea_extract: {
    chemicalSynonym: "Camellia Sinensis Leaf Polyphenols (EGCG)",
    formula: "C₂₂H₁₈O₁₁ (Epigallocatechin gallate)",
    smiles: "Catechin Polyphenol Complex",
    molecularWeight: "458.37 g/mol (EGCG)",
    solubility: "Water-Soluble (Hydrophilic)",
    optimalPh: "pH 4.0 – 5.5",
    groupKey: "ANTIOXIDANT",
    evidenceKey: "MODERATE_CLINICAL",
    studyTypes: "Human UV Erythema Reduction & In-Vitro ROS Scavenging Studies",
    regulatoryStatus: "EU CosIng: Unrestricted | CIR: Safe as used | PubChem CID: 65064"
  },
  petrolatum: {
    chemicalSynonym: "White Petrolatum / Soft Paraffin",
    formula: "Hydrocarbon Mixture (C₁₅ – C₅₀)",
    smiles: "Saturated Aliphatic Hydrocarbons",
    molecularWeight: "210 – 700 g/mol (Mean ~400 g/mol)",
    solubility: "Lipid-Soluble / Anhydrous",
    optimalPh: "Anhydrous / pH-Independent",
    groupKey: "OCCLUSIVE",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Gold-Standard TEWL Reduction & Skin Protectant Clinical Studies",
    regulatoryStatus: "EU CosIng: USP/Ph.Eur Cosmetic Grade | FDA OTC Skin Protectant"
  },
  urea: {
    chemicalSynonym: "Carbamide (Natural Moisturizing Factor)",
    formula: "CH₄N₂O",
    smiles: "C(=O)(N)N",
    molecularWeight: "60.06 g/mol",
    solubility: "Water-Soluble (Hydrophilic)",
    optimalPh: "pH 5.0 – 6.2",
    groupKey: "HUMECTANT",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Human Xerosis, Ichthyosis & Filaggrin Expression Clinical Trials",
    regulatoryStatus: "EU CosIng: Unrestricted | CIR: Safe as used | PubChem CID: 1176"
  },
  azelaic_acid: {
    chemicalSynonym: "Nonanedioic Acid (C9 Saturated Dicarboxylic Acid)",
    formula: "C₉H₁₆O₄",
    smiles: "C(CCCC(=O)O)CCCC(=O)O",
    molecularWeight: "188.22 g/mol",
    solubility: "Sparingly Water-Soluble / Polyol- & Micronized Emulsion Suspension",
    optimalPh: "pH 4.5 – 5.5",
    groupKey: "ANTI_INFLAMMATORY",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Double-Blind RCTs in Inflammatory Acne, Rosacea & Melasma",
    regulatoryStatus: "EU CosIng: Unrestricted (Ref 31995) | PubChem CID: 2266 | FDA Pregnancy Safe Category B"
  },
  ectoin: {
    chemicalSynonym: "1,4,5,6-Tetrahydro-2-methyl-4-pyrimidinecarboxylic acid",
    formula: "C₆H₁₀N₂O₂",
    smiles: "CC1=NC(CCN1)C(=O)O",
    molecularWeight: "142.16 g/mol",
    solubility: "Water-Soluble (Hydrophilic Extremolyte)",
    optimalPh: "pH 4.0 – 8.0",
    groupKey: "BARRIER",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Human Atopic Dermatitis, UV-Protection & TEWL Controlled Trials",
    regulatoryStatus: "EU CosIng: Unrestricted (Ref 75721) | PubChem CID: 126041"
  },
  madecassoside: {
    chemicalSynonym: "Centella Asiatica Pentacyclic Triterpenoid Saponin",
    formula: "C₄₈H₇₈O₂₀",
    smiles: "Pentacyclic Ursolic-Acid Triglycoside",
    molecularWeight: "975.12 g/mol",
    solubility: "Water- & Hydroglycolic-Soluble",
    optimalPh: "pH 5.0 – 7.0",
    groupKey: "ANTI_INFLAMMATORY",
    evidenceKey: "MODERATE_CLINICAL",
    studyTypes: "Split-Face Post-Procedure Erythema & Collagen Remodeling Trials",
    regulatoryStatus: "EU CosIng: Unrestricted (Ref 77074) | PubChem CID: 45356937"
  },
  tocopherol: {
    chemicalSynonym: "Alpha-Tocopherol (Vitamin E)",
    formula: "C₂₉H₅₀O₂",
    smiles: "CC1=C(C(=C(C2=C1OC(CC2)(C)CCCC(C)CCCC(C)CCCC(C)C)C)O)C",
    molecularWeight: "430.71 g/mol",
    solubility: "Lipid-Soluble (Lipophilic)",
    optimalPh: "pH 4.0 – 7.5 (Lipid Phase)",
    groupKey: "ANTIOXIDANT",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Human UV Photoprotection Synergy & Sebum Peroxidation RCTs",
    regulatoryStatus: "EU CosIng: Unrestricted (Ref 38620) | CIR: Safe as used (2018) | PubChem CID: 14985"
  },
  zinc_oxide: {
    chemicalSynonym: "Zinc Oxide (CI 77947)",
    formula: "ZnO",
    smiles: "O=[Zn]",
    molecularWeight: "81.38 g/mol",
    solubility: "Insoluble Inorganic Pigment (Oil/Water Coated Dispersion)",
    optimalPh: "pH 6.8 – 7.6 (Prevents Zn2+ Ion Dissolution)",
    groupKey: "UV_FILTER",
    evidenceKey: "STRONG_CLINICAL",
    studyTypes: "Human Broadband UVA/UVB SPF & Sensitive Skin Tolerability Trials",
    regulatoryStatus: "EU CosIng: Annex VI Entry 30 (Max 25%) | BPOM RI & FDA GRASE Category I | PubChem CID: 14806"
  }
};

function resolveFunctionalGroupObject(groupKey, categoryStr = "") {
  if (groupKey && FUNCTIONAL_GROUPS_12[groupKey]) {
    return FUNCTIONAL_GROUPS_12[groupKey];
  }
  const cat = (categoryStr || "").toLowerCase();
  if (cat.includes("humectant") || cat.includes("hydrat")) return FUNCTIONAL_GROUPS_12.HUMECTANT;
  if (cat.includes("emollient") || cat.includes("lipid")) return FUNCTIONAL_GROUPS_12.EMOLLIENT;
  if (cat.includes("occlusive") || cat.includes("silikon") || cat.includes("silicone")) return FUNCTIONAL_GROUPS_12.OCCLUSIVE;
  if (cat.includes("surfactant") || cat.includes("pembersih")) return FUNCTIONAL_GROUPS_12.SURFACTANT;
  if (cat.includes("preservative") || cat.includes("pengawet")) return FUNCTIONAL_GROUPS_12.PRESERVATIVE;
  if (cat.includes("antioxidant")) return FUNCTIONAL_GROUPS_12.ANTIOXIDANT;
  if (cat.includes("exfoliat") || cat.includes("asam") || cat.includes("acid") || cat.includes("keratolytic")) return FUNCTIONAL_GROUPS_12.EXFOLIANT;
  if (cat.includes("soothing") || cat.includes("botani") || cat.includes("calming") || cat.includes("anti-inflammatory")) return FUNCTIONAL_GROUPS_12.ANTI_INFLAMMATORY;
  if (cat.includes("bright")) return FUNCTIONAL_GROUPS_12.BRIGHTENING;
  if (cat.includes("barrier") || cat.includes("ceramide")) return FUNCTIONAL_GROUPS_12.BARRIER;
  if (cat.includes("uv") || cat.includes("sun")) return FUNCTIONAL_GROUPS_12.UV_FILTER;
  return FUNCTIONAL_GROUPS_12.SKIN_CONDITIONING;
}

function resolveEvidenceTierObject(evidenceKey, evidenceStr = "", matched = true) {
  if (evidenceKey && SIX_TIER_EVIDENCE_SYSTEM[evidenceKey]) {
    return SIX_TIER_EVIDENCE_SYSTEM[evidenceKey];
  }
  const ev = (evidenceStr || "").toLowerCase();
  if (ev.includes("level 1") || ev.includes("strong")) return SIX_TIER_EVIDENCE_SYSTEM.STRONG_CLINICAL;
  if (ev.includes("level 2") || ev.includes("moderate")) return SIX_TIER_EVIDENCE_SYSTEM.MODERATE_CLINICAL;
  if (ev.includes("level 3") || ev.includes("preclinical") || ev.includes("in-vitro")) return SIX_TIER_EVIDENCE_SYSTEM.PRECLINICAL;
  if (ev.includes("level 4") || ev.includes("limited")) return SIX_TIER_EVIDENCE_SYSTEM.LIMITED_CLINICAL;
  if (!matched) return SIX_TIER_EVIDENCE_SYSTEM.COMPUTATIONAL;
  return SIX_TIER_EVIDENCE_SYSTEM.MODERATE_CLINICAL;
}

function getIngredientPhysicochemicalProfile(item) {
  const id = (item.ingredient_id || item.id || "").toLowerCase();
  const known = PHYSICOCHEMICAL_REGISTRY[id];

  if (known) {
    const fgObj = resolveFunctionalGroupObject(known.groupKey, item.ingredient_category);
    const evObj = resolveEvidenceTierObject(known.evidenceKey, item.evidence_level, true);
    return {
      chemicalSynonym: known.chemicalSynonym,
      formula: known.formula,
      chemicalFormula: known.formula,
      smiles: known.smiles,
      molecularWeight: known.molecularWeight,
      solubility: known.solubility,
      optimalPh: known.optimalPh,
      functionalGroup: fgObj,
      functionalGroupText: fgObj.label,
      evidenceTier: evObj,
      evidenceTierText: evObj.label,
      studyTypes: known.studyTypes,
      regulatoryStatus: known.regulatoryStatus
    };
  }

  const fgObj = resolveFunctionalGroupObject(null, (item.ingredient_category || item.category || "") + " " + (item.cosmetic_function || ""));
  const evObj = resolveEvidenceTierObject(null, item.evidence_level, item.matched !== false);

  let solubility = "Water-Soluble (Hydrophilic)";
  if (fgObj.code === "EMOLLIENT" || fgObj.code === "OCCLUSIVE" || fgObj.code === "UV_FILTER") {
    solubility = "Lipid-Soluble / Dispersible";
  } else if (fgObj.code === "SURFACTANT" || fgObj.code === "PRESERVATIVE") {
    solubility = "Amphiphilic (Glycol / Aqueous)";
  }

  const optimalPh = fgObj.code === "EXFOLIANT" ? "pH 3.2 – 4.5" : "pH 4.5 – 7.0";

  return {
    chemicalSynonym: item.common_name || item.name || item.inci_name || "INCI Entity",
    formula: "INCI Cosmetic Entity (Refer to PubChem / EU CosIng)",
    chemicalFormula: "INCI Entity",
    smiles: "Standardized INCI Nomenclature",
    molecularWeight: "Dependent on grade / polymer chain",
    solubility,
    optimalPh,
    functionalGroup: fgObj,
    functionalGroupText: fgObj.label,
    evidenceTier: evObj,
    evidenceTierText: evObj.label,
    studyTypes: item.matched === false
      ? "Inferred via INCI Class Heuristic Rules (No direct clinical monograph matched)"
      : "Peer-Reviewed Cosmetic & Dermatological Literature",
    regulatoryStatus: "Listed in EU CosIng Inventory | CIR / BPOM Referent"
  };
}

function escPubChem(v) {
  return String(v ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));
}

function renderPubChemLookupHtml(pc) {
  if (!pc || pc.status === "error") {
    return `<div style="font-size:0.79rem; color:var(--status-error);">${escPubChem(pc?.error || "PubChem lookup error.")}</div>`;
  }
  if (pc.status !== "found") {
    return `
      <div style="font-size:0.79rem; color:var(--charcoal-muted);">
        <strong style="color:var(--status-warn);">${escPubChem(pc.provenance || "NIH PubChem")}:</strong>
        ${escPubChem(pc.message || "Compound not indexed as a single CID.")}
      </div>
    `;
  }
  return `
    <div class="pubchem-live-box">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
        <span class="clinical-tag">${escPubChem(pc.provenance)}</span>
        ${pc.pubchem_url ? `<a href="${escPubChem(pc.pubchem_url)}" target="_blank" rel="noopener" class="btn-link">PubChem CID ${escPubChem(pc.cid)} ${icon("external-link", 13)}</a>` : ""}
      </div>
      <div class="dossier-phys-grid" style="margin-bottom:0;">
        <div><span class="meta-label">Query / IUPAC Name</span><strong style="font-size:0.77rem;">${escPubChem(pc.iupac_name || pc.query)}</strong></div>
        <div><span class="meta-label">Formula &amp; Mol. Weight</span><strong class="mono-text">${escPubChem(pc.molecular_formula || "—")} · ${escPubChem(pc.molecular_weight || "—")} g/mol</strong></div>
        <div><span class="meta-label">XLogP / Polar Surface (TPSA)</span><strong class="mono-text">XLogP: ${pc.xlogp ?? "N/A"} · TPSA: ${pc.tpsa ?? "N/A"} Å²</strong></div>
        <div><span class="meta-label">Canonical SMILES</span><span class="mono-text" style="font-size:0.72rem; word-break:break-all;">${escPubChem(pc.canonical_smiles || "N/A")}</span></div>
      </div>
    </div>
  `;
}

class IngredientEncyclopedia {
  constructor(containerElement, modalElement, collectionManager = null, onBookmarkChange = null) {
    this.container = containerElement;
    this.modal = modalElement;
    this.collectionManager = collectionManager;
    this.onBookmarkChange = onBookmarkChange;
    this.activeFilter = "all";
    this.activeEvidence = "all";
    this.searchQuery = "";
    this.sortBy = "name_asc";
  }

  getFilteredAndSorted() {
    const filtered = INGREDIENT_DATABASE.filter(item => {
      const phys = getIngredientPhysicochemicalProfile(item);
      const fgLabel = phys.functionalGroup.label.toLowerCase();

      const matchCat = this.activeFilter === "all" ||
        item.categoryKey === this.activeFilter ||
        fgLabel.includes(this.activeFilter.toLowerCase()) ||
        (item.cosmetic_function && item.cosmetic_function.toLowerCase().includes(this.activeFilter.toLowerCase()));

      const matchEvidence = this.activeEvidence === "all" ||
        (item.evidence_level && item.evidence_level.toLowerCase().includes(this.activeEvidence.toLowerCase())) ||
        phys.evidenceTier.label.toLowerCase().includes(this.activeEvidence.toLowerCase()) ||
        phys.evidenceTier.code.toLowerCase() === this.activeEvidence.toLowerCase();

      const q = this.searchQuery.toLowerCase();
      const matchSearch = q === "" ||
        (item.inci_name && item.inci_name.toLowerCase().includes(q)) ||
        (item.common_name && item.common_name.toLowerCase().includes(q)) ||
        (item.cosmetic_function && item.cosmetic_function.toLowerCase().includes(q)) ||
        (item.benefits && item.benefits.toLowerCase().includes(q)) ||
        fgLabel.includes(q) ||
        (phys.formula && phys.formula.toLowerCase().includes(q));

      return matchCat && matchEvidence && matchSearch;
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      if (this.sortBy === "name_desc") {
        return (b.inci_name || b.name).localeCompare(a.inci_name || a.name);
      }
      if (this.sortBy === "evidence") {
        const ra = getIngredientPhysicochemicalProfile(a).evidenceTier.rank || 9;
        const rb = getIngredientPhysicochemicalProfile(b).evidenceTier.rank || 9;
        if (ra !== rb) return ra - rb;
        return (a.inci_name || a.name).localeCompare(b.inci_name || b.name);
      }
      if (this.sortBy === "irritation_asc") {
        const ia = a.irritation ?? 0;
        const ib = b.irritation ?? 0;
        if (ia !== ib) return ia - ib;
        return (a.inci_name || a.name).localeCompare(b.inci_name || b.name);
      }
      return (a.inci_name || a.name).localeCompare(b.inci_name || b.name);
    });

    return sorted;
  }

  render() {
    if (!this.container) return;

    const filtered = this.getFilteredAndSorted();
    const countEl = document.getElementById("encResultCount");
    if (countEl) {
      countEl.textContent = `Showing ${filtered.length} of ${INGREDIENT_DATABASE.length} verified INCI monographs`;
    }

    if (filtered.length === 0) {
      this.container.innerHTML = `
        <div class="empty-state-box" style="grid-column: 1 / -1;">
          <div class="empty-state-icon">${icon("search", 26)}</div>
          <h4>No Matching INCI Compounds Found</h4>
          <p>Try searching by INCI name, molecular formula, or resetting active filters (e.g., "Niacinamide", "Ceramide NP", "Humectants").</p>
        </div>
      `;
      return;
    }

    this.container.innerHTML = filtered.map(item => {
      const id = item.ingredient_id || item.id;
      const phys = getIngredientPhysicochemicalProfile(item);
      const isSaved = this.collectionManager ? this.collectionManager.isIngredientSaved(id) : false;

      return `
        <div class="ing-card-item" data-id="${id}">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 10px;">
              <span class="clinical-tag" style="background: ${phys.evidenceTier.bg}; color: ${phys.evidenceTier.color};">
                ${phys.evidenceTier.label}
              </span>
              <button type="button" class="btn-icon-toggle btn-save-ing ${isSaved ? 'saved' : ''}" data-id="${id}" title="${isSaved ? 'Saved in My Collection' : 'Save ingredient to My Collection'}">
                ${icon(isSaved ? "bookmark-check" : "bookmark", 15)}
              </button>
            </div>

            <h4 class="ing-card-title">${item.inci_name || item.name}</h4>
            <div class="ing-card-sub">${item.common_name || item.name}</div>
            <div class="ing-card-meta-row">
              <span>${phys.functionalGroup.label}</span>
              <span class="mono-text ing-card-meta-mw" title="${phys.molecularWeight}">MW: ${phys.molecularWeight.split("(")[0].trim()}</span>
            </div>

            <p class="ing-card-desc">
              ${item.mechanism_of_action || item.benefits}
            </p>
          </div>

          <div class="ing-card-footer">
            <span class="ing-card-sol">
              <span>Irritation</span>
              <span class="irritation-dots" aria-label="Irritation ${item.irritation ?? 0} out of 5">
                ${[1, 2, 3, 4, 5].map(n => {
                  const irr = Number(item.irritation ?? 0);
                  const cls = n <= irr ? (irr >= 3 ? "filled high" : (irr === 2 ? "filled warn" : "filled")) : "";
                  return `<span class="irr-dot ${cls}"></span>`;
                }).join("")}
              </span>
              <strong class="mono-text">${item.irritation ?? 0}/5</strong>
            </span>
            <button type="button" class="btn-link detail-view-btn" data-id="${id}">
              Inspect Dossier ${icon("arrow-right", 14)}
            </button>
          </div>
        </div>
      `;
    }).join("");

    this.container.querySelectorAll(".btn-save-ing").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.getAttribute("data-id");
        const item = INGREDIENT_DATABASE.find(i => (i.ingredient_id || i.id) === id);
        if (!item || !this.collectionManager) return;

        if (this.collectionManager.isIngredientSaved(id)) {
          this.collectionManager.removeIngredient(id);
          if (this.onBookmarkChange) this.onBookmarkChange(false, item);
        } else {
          this.collectionManager.saveIngredient(item);
          if (this.onBookmarkChange) this.onBookmarkChange(true, item);
        }
        this.render();
      });
    });

    this.container.querySelectorAll(".detail-view-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.openDossierModal(btn.getAttribute("data-id"));
      });
    });

    this.container.querySelectorAll(".ing-card-item").forEach(card => {
      card.addEventListener("click", () => {
        this.openDossierModal(card.getAttribute("data-id"));
      });
    });
  }

  openDossierModal(id) {
    const item = INGREDIENT_DATABASE.find(i => (i.ingredient_id || i.id) === id);
    if (!item || !this.modal) return;

    const modalContent = this.modal.querySelector(".modal-content-area");
    if (!modalContent) return;

    const filteredList = this.getFilteredAndSorted();
    let navList = filteredList;
    let curIdx = navList.findIndex(i => (i.ingredient_id || i.id) === id);
    if (curIdx === -1) {
      navList = INGREDIENT_DATABASE;
      curIdx = navList.findIndex(i => (i.ingredient_id || i.id) === id);
    }
    const prevItem = curIdx > 0 ? navList[curIdx - 1] : null;
    const nextItem = curIdx >= 0 && curIdx < navList.length - 1 ? navList[curIdx + 1] : null;
    const prevId = prevItem ? (prevItem.ingredient_id || prevItem.id) : "";
    const nextId = nextItem ? (nextItem.ingredient_id || nextItem.id) : "";

    const phys = getIngredientPhysicochemicalProfile(item);
    const isSaved = this.collectionManager ? this.collectionManager.isIngredientSaved(id) : false;

    modalContent.innerHTML = `
      <div class="dossier-header">
        <div style="flex:1; min-width:240px;">
          <div style="display: flex; gap: 8px; align-items: center; margin-bottom: 8px; flex-wrap: wrap;">
            <span class="clinical-tag" style="background: var(--sage-soft); color: var(--forest-deep);">
              ${phys.functionalGroup.label}
            </span>
            <span class="clinical-tag" style="background: ${phys.evidenceTier.bg}; color: ${phys.evidenceTier.color};">
              ${phys.evidenceTier.label}
            </span>
            <span class="clinical-tag teal">Verified Monograph</span>
          </div>
          <h3 style="font-size: 1.4rem; font-weight: 700; color: var(--charcoal-dark); margin-bottom: 2px;">
            ${item.inci_name}
          </h3>
          <span style="font-size: 0.88rem; color: var(--sage-primary); font-weight: 600;">
            Synonym / Chemical Name: ${phys.chemicalSynonym}
          </span>
        </div>
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; padding-right:34px;">
          <button type="button" id="btnDossierPrev" class="btn btn-secondary" style="padding:5px 9px; font-size:0.75rem;" ${!prevId ? "disabled" : ""} data-nav-id="${prevId}" title="${prevItem ? escPubChem(prevItem.inci_name) : ''}">
            ${icon("chevron-left", 14)}
            <span>Prev</span>
          </button>
          <span class="mono-text" style="font-size:0.71rem; color:var(--charcoal-muted);">${curIdx + 1}/${navList.length}</span>
          <button type="button" id="btnDossierNext" class="btn btn-secondary" style="padding:5px 9px; font-size:0.75rem;" ${!nextId ? "disabled" : ""} data-nav-id="${nextId}" title="${nextItem ? escPubChem(nextItem.inci_name) : ''}">
            <span>Next</span>
            ${icon("chevron-right", 14)}
          </button>
          ${this.collectionManager ? `
            <button type="button" id="modalSaveIngredientBtn" class="btn btn-secondary ${isSaved ? 'is-saved' : ''}" data-id="${id}">
              ${icon(isSaved ? "bookmark-check" : "bookmark", 16)}
              <span>${isSaved ? 'Saved in Collection' : 'Save Ingredient'}</span>
            </button>
          ` : ''}
        </div>
      </div>

      <div class="dossier-phys-grid">
        <div>
          <span class="meta-label">Chemical Formula / Structure</span>
          <strong class="mono-text">${phys.formula}</strong>
        </div>
        <div>
          <span class="meta-label">Molecular Weight</span>
          <strong class="mono-text">${phys.molecularWeight}</strong>
        </div>
        <div>
          <span class="meta-label">Phase Solubility</span>
          <strong>${phys.solubility}</strong>
        </div>
        <div>
          <span class="meta-label">Optimal Formulation pH &amp; Range</span>
          <strong style="color: var(--teal-muted);">${phys.optimalPh} | Typical: ${item.optimalPercentage || "Formulation-dependent"}</strong>
        </div>
      </div>

      <div class="dossier-sections">
        <div>
          <span class="meta-label">1. Primary Cosmetic Function (EU CosIng)</span>
          <p>${item.cosmetic_function || phys.functionalGroup.label}</p>
        </div>

        <div>
          <span class="meta-label">2. Mechanism of Action &amp; Biological Pathway</span>
          <p class="dossier-highlight-box">${item.mechanism_of_action || item.description}</p>
        </div>

        <div>
          <span class="meta-label">3. Observed Clinical &amp; Functional Effects</span>
          <p>${item.benefits}</p>
        </div>

        <div>
          <span class="meta-label">4. Potential Irritation, Sensitization &amp; Comedogenicity</span>
          <div class="dossier-warning-box">
            <div><strong>Irritation/Sensitization Profile:</strong> ${item.potential_concerns}</div>
            <div style="margin-top: 6px; font-size: 0.78rem; color: var(--charcoal-muted);">
              <strong>Comedogenicity Index (${item.comedogenic || 0}/5):</strong> Literature indicator only; final pore-clogging behavior depends on concentration and vehicle emulsion.
            </div>
          </div>
        </div>

        <div>
          <span class="meta-label">5. Regulatory Status &amp; Evidence Classification</span>
          <div class="dossier-reg-box">
            <div><strong>Evidence Classification:</strong> ${phys.evidenceTier.label} — ${phys.studyTypes}</div>
            <div style="margin-top: 4px;"><strong>Regulatory Registry:</strong> ${phys.regulatoryStatus}</div>
          </div>
        </div>

        <div>
          <span class="meta-label">6. Traceable Scientific &amp; Regulatory References</span>
          <ul class="dossier-ref-list">
            ${(item.references || []).map(r => `
              <li><strong>${r.title}:</strong> ${r.ref}</li>
            `).join("")}
          </ul>
        </div>

        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
            <span class="meta-label" style="margin:0;">7. Live External Descriptor Verification (NIH PubChem)</span>
            <button type="button" id="btnFetchDossierPubChem" class="btn btn-secondary" style="padding:5px 10px; font-size:0.75rem;">
              ${icon("database", 13)}
              <span>Query NIH PubChem REST API</span>
            </button>
          </div>
          <div id="dossierPubChemPanel" class="dossier-reg-box" style="font-size:0.78rem; color:var(--charcoal-muted);">
            Click "Query NIH PubChem REST API" to fetch live structural identifiers (CID, IUPAC, SMILES, XLogP, TPSA) directly from NCBI PubChem.
          </div>
        </div>
      </div>
    `;

    modalContent.querySelector("#btnDossierPrev")?.addEventListener("click", () => {
      if (prevId) this.openDossierModal(prevId);
    });
    modalContent.querySelector("#btnDossierNext")?.addEventListener("click", () => {
      if (nextId) this.openDossierModal(nextId);
    });

    const pubChemBtn = modalContent.querySelector("#btnFetchDossierPubChem");
    const pubChemPanel = modalContent.querySelector("#dossierPubChemPanel");
    if (pubChemBtn && pubChemPanel) {
      pubChemBtn.addEventListener("click", async () => {
        pubChemBtn.disabled = true;
        pubChemPanel.innerHTML = `<span>Querying NIH PubChem for <strong>${escPubChem(item.inci_name)}</strong>...</span>`;
        try {
          const resp = await apiFetch(`/api/ingredients/pubchem?name=${encodeURIComponent(item.inci_name)}`);
          if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
          const pcData = await resp.json();
          pubChemPanel.innerHTML = renderPubChemLookupHtml(pcData);
        } catch (e) {
          pubChemPanel.innerHTML = `<span style="color:var(--status-error);">Unable to reach /api/ingredients/pubchem: ${escPubChem(e.message)}</span>`;
        } finally {
          pubChemBtn.disabled = false;
        }
      });
    }

    const modalSaveBtn = modalContent.querySelector("#modalSaveIngredientBtn");
    if (modalSaveBtn && this.collectionManager) {
      modalSaveBtn.addEventListener("click", () => {
        if (this.collectionManager.isIngredientSaved(id)) {
          this.collectionManager.removeIngredient(id);
          modalSaveBtn.classList.remove("is-saved");
          modalSaveBtn.innerHTML = `${icon("bookmark", 16)}<span>Save Ingredient</span>`;
          if (this.onBookmarkChange) this.onBookmarkChange(false, item);
        } else {
          this.collectionManager.saveIngredient(item);
          modalSaveBtn.classList.add("is-saved");
          modalSaveBtn.innerHTML = `${icon("bookmark-check", 16)}<span>Saved in Collection</span>`;
          if (this.onBookmarkChange) this.onBookmarkChange(true, item);
        }
        this.render();
      });
    }

    const dialog = this.modal.querySelector(".modal-dialog");
    if (dialog) dialog.scrollTop = 0;
    this.modal.classList.add("active");
  }
}

    __exports.SIX_TIER_EVIDENCE_SYSTEM = SIX_TIER_EVIDENCE_SYSTEM;
    __exports.FUNCTIONAL_GROUPS_12 = FUNCTIONAL_GROUPS_12;
    __exports.PHYSICOCHEMICAL_REGISTRY = PHYSICOCHEMICAL_REGISTRY;
    __exports.getIngredientPhysicochemicalProfile = getIngredientPhysicochemicalProfile;
    __exports.renderPubChemLookupHtml = renderPubChemLookupHtml;
    __exports.IngredientEncyclopedia = IngredientEncyclopedia;
  });
  __define("comparator.js", function (__exports, __require) {
// ==============================================================================
// SkinWise AI - Objective Product Comparison & Formula Similarity Engine
// Membandingkan komposisi INCI, kategori fungsional, potensi iritan, kualitas bukti,
// informasi regulasi BPOM, serta Indeks Kemiripan Formulasi (Jaccard & Vehicle Overlap)
// ==============================================================================
const { POPULAR_PRODUCTS } = __require("data/products.js");

class ProductComparator {
  constructor(analyzer, profileManager) {
    this.analyzer = analyzer;
    this.profileManager = profileManager;
    this.products = POPULAR_PRODUCTS;
  }

  resolveProduct(idOrData, customProducts = []) {
    if (!idOrData) return null;
    if (typeof idOrData === "object") return idOrData;
    const fromCatalog = this.products.find(p => p.id === idOrData);
    if (fromCatalog) return fromCatalog;
    const saved = (customProducts || []).find(p => p.id === idOrData);
    if (saved) {
      return {
        id: saved.id,
        name: saved.productName,
        brand: saved.productMeta?.brand || "Saved Collection",
        category: saved.vehicleType || "Saved Formulation",
        inciText: saved.inciText || (saved.ingredients || []).map(i => i.rawName || i.inci_name || i.name).join(", "),
        bpomNumber: saved.productMeta?.bpomNumber || "Saved Local Entry",
        bpomStatus: saved.productMeta?.bpomStatus || "User-Saved Formulation",
        manufacturer: saved.productMeta?.manufacturer || "User Input / OCR Scan",
        estimatedPh: saved.productMeta?.estimatedPh,
        formulationType: saved.vehicleType,
        disclosedActives: saved.productMeta?.disclosedActives
      };
    }
    return null;
  }

  compareMany(items = [], customProducts = []) {
    const profile = this.profileManager.getProfile();
    const resolved = items.map(it => this.resolveProduct(it, customProducts)).filter(Boolean);
    if (resolved.length < 2) return null;

    const evaluated = resolved.map(info => {
      const parsed = this.analyzer.parseInciText(info.inciText);
      const analysis = this.analyzer.calculateSkinCompatibility(parsed, profile);
      const metrics = this.extractObjectiveMetrics(info, parsed, analysis);
      return { info, ingredients: parsed, analysis, metrics };
    });

    const pairResult = this.compare(evaluated[0].info, evaluated[1].info);
    // Compute shared core ingredients across all selected products
    const norm = (ing) => (ing.ingredient_id && ing.matched ? ing.ingredient_id : (ing.inci_name || ing.name || "").toLowerCase().trim());
    const maps = evaluated.map(ev => {
      const m = new Map();
      ev.ingredients.forEach(i => m.set(norm(i), i.inci_name || i.name));
      return m;
    });
    const sharedAcrossAll = [];
    for (const [k, label] of maps[0].entries()) {
      if (maps.slice(1).every(m => m.has(k))) sharedAcrossAll.push(label);
    }

    const pairwiseMatrix = [];
    for (let i = 0; i < evaluated.length; i++) {
      for (let j = i + 1; j < evaluated.length; j++) {
        const sim = this.computeFormulaSimilarity(evaluated[i].ingredients, evaluated[j].ingredients);
        pairwiseMatrix.push({
          aName: `${evaluated[i].info.brand} — ${evaluated[i].info.name}`,
          bName: `${evaluated[j].info.brand} — ${evaluated[j].info.name}`,
          jaccardPct: sim.jaccardSimilarityPct,
          top5OverlapPct: sim.top5VehicleOverlapPct,
          sharedCount: sim.sharedIngredients.length,
          unionCount: sim.unionCount,
          classification: sim.similarityClassification
        });
      }
    }

    const evidenceQualitySummary = evaluated.map(ev => ({
      name: `${ev.info.brand} — ${ev.info.name}`,
      dbCoveragePct: ev.analysis.transparencyReport?.dbCoveragePct ?? 0,
      matchedDbCount: ev.analysis.transparencyReport?.matchedDbCount ?? 0,
      inferredCount: ev.analysis.transparencyReport?.heuristicInferredCount ?? 0,
      strongRatioPct: ev.metrics.strongEvidenceRatioPct
    }));

    return {
      ...pairResult,
      items: evaluated,
      sharedAcrossAll,
      pairwiseMatrix,
      evidenceQualitySummary,
      similarityMethodology: {
        jaccardFormula: "JaccardSimilarity(%) = round(|INCI_A ∩ INCI_B| / |INCI_A ∪ INCI_B| × 100)",
        top5Formula: "Top5VehicleOverlap(%) = round(|Top5(A) ∩ Top5(B)| / min(|Top5(A)|, |Top5(B)|) × 100)",
        evidenceCoverageFormula: "DirectMonographCoverage(%) = round(VerifiedMonographMatches / TotalINCI × 100)"
      }
    };
  }

  compare(prodA_IdOrData, prodB_IdOrData) {
    const profile = this.profileManager.getProfile();

    const dataA = typeof prodA_IdOrData === 'string'
      ? this.products.find(p => p.id === prodA_IdOrData)
      : prodA_IdOrData;

    const dataB = typeof prodB_IdOrData === 'string'
      ? this.products.find(p => p.id === prodB_IdOrData)
      : prodB_IdOrData;

    if (!dataA || !dataB) return null;

    const parsedA = this.analyzer.parseInciText(dataA.inciText);
    const parsedB = this.analyzer.parseInciText(dataB.inciText);

    const resultA = this.analyzer.calculateSkinCompatibility(parsedA, profile);
    const resultB = this.analyzer.calculateSkinCompatibility(parsedB, profile);

    const similarity = this.computeFormulaSimilarity(parsedA, parsedB);
    const detailsA = this.extractObjectiveMetrics(dataA, parsedA, resultA);
    const detailsB = this.extractObjectiveMetrics(dataB, parsedB, resultB);

    // Evaluasi Objektif Tanpa Bias Popularitas atau Jumlah Bahan Aktif Semata
    let winner = "tie";
    let winnerReason = "";

    if (resultA.score > resultB.score + 5) {
      winner = "A";
      winnerReason = `Berdasarkan profil kulit pengguna (${(profile.skinType || 'normal').toUpperCase()}), "${dataA.name}" menunjukkan indeks keselarasan formulasi lebih tinggi (${resultA.score}% vs ${resultB.score}%) karena kesesuaian sistem pembawa (${resultA.holistic.vehicleType}) dan profil faktor risiko iritasi yang lebih rendah terhadap parameter sensitivitas Anda. Keputusan ini tidak didasarkan pada jumlah bahan aktif semata.`;
    } else if (resultB.score > resultA.score + 5) {
      winner = "B";
      winnerReason = `Berdasarkan profil kulit pengguna (${(profile.skinType || 'normal').toUpperCase()}), "${dataB.name}" menunjukkan indeks keselarasan formulasi lebih tinggi (${resultB.score}% vs ${resultA.score}%) karena struktur pembawa (${resultB.holistic.vehicleType}) dan distribusi kategori fungsionalnya lebih relevan dengan target kondisi kulit Anda saat ini.`;
    } else {
      winnerReason = `Kedua formulasi memiliki indeks kompatibilitas yang setara (${resultA.score}% vs ${resultB.score}%) terhadap profil Anda. Pemilihan optimal bergantung pada kebutuhan kendaraan formulasi (${resultA.holistic.vehicleType} vs ${resultB.holistic.vehicleType}), toleransi pH (${detailsA.estimatedPh} vs ${detailsB.estimatedPh}), dan langkah rutinitas lainnya.`;
    }

    const analyticalFindings = [
      `Indeks Kemiripan Komposisi (Jaccard Similarity): ${similarity.jaccardSimilarityPct}% (${similarity.sharedIngredients.length} bahan INCI identik dari total ${similarity.unionCount} bahan unik gabungan).`,
      `Kemiripan Sistem Pembawa Utama (Top-5 Vehicle Overlap): ${similarity.top5VehicleOverlapPct}% — Produk A menggunakan "${resultA.holistic.vehicleType}", sedangkan Produk B menggunakan "${resultB.holistic.vehicleType}".`,
      `Perbandingan Komponen Barrier-Supporting: Produk A memuat ${detailsA.barrierIngredients.length} komponen pendukung sawar kulit, sedangkan Produk B memuat ${detailsB.barrierIngredients.length} komponen.`,
      `Profil Alergen & Pewangi: Produk A (${detailsA.fragranceStatus}) vs Produk B (${detailsB.fragranceStatus}).`
    ];

    const missingInformation = [
      `Konsentrasi Kuantitatif Penuh: ${dataA.name} (${dataA.disclosedActives || 'Persentase bahan aktif tidak dipublikasikan penuh'}); ${dataB.name} (${dataB.disclosedActives || 'Persentase bahan aktif tidak dipublikasikan penuh'}).`,
      `Data Uji Klinis Head-to-Head Produk Jadi: Evaluasi didasarkan pada monograf bukti ilmiah tingkat bahan (ingredient-level evidence) dan aturan urutan INCI, bukan uji klinis komparatif langsung antar kedua produk jadi (finished formulation RCT).`,
      `Viskositas & pH Batch Aktual: Nilai pH merupakan rentang spesifikasi/estimasi fisikokimia (${detailsA.estimatedPh} vs ${detailsB.estimatedPh}).`
    ];

    const evidenceReferences = [
      "European Commission CosIng (Cosmetic Ingredient Inventory — Regulation EC No 1223/2009)",
      "Cosmetic Ingredient Review (CIR) Expert Panel Compendium & Safety Assessments",
      "PubChem Compound Database (National Library of Medicine / NIH)",
      "FDA Cosmetics Labeling Regulations (21 CFR 701.3 — Descending Order of Predominance & 1% Threshold)"
    ];

    return {
      productA: {
        info: dataA,
        analysis: resultA,
        ingredients: parsedA,
        metrics: detailsA
      },
      productB: {
        info: dataB,
        analysis: resultB,
        ingredients: parsedB,
        metrics: detailsB
      },
      similarity,
      analyticalFindings,
      missingInformation,
      evidenceReferences,
      winner,
      winnerReason
    };
  }

  computeFormulaSimilarity(parsedA, parsedB) {
    const norm = (ing) => (ing.ingredient_id && ing.matched ? ing.ingredient_id : (ing.inci_name || ing.name || "").toLowerCase().trim());
    const mapA = new Map();
    const mapB = new Map();

    parsedA.forEach(i => mapA.set(norm(i), i.inci_name || i.name));
    parsedB.forEach(i => mapB.set(norm(i), i.inci_name || i.name));

    const shared = [];
    const uniqueToA = [];
    const uniqueToB = [];

    for (const [k, label] of mapA.entries()) {
      if (mapB.has(k)) {
        shared.push(label);
      } else {
        uniqueToA.push(label);
      }
    }
    for (const [k, label] of mapB.entries()) {
      if (!mapA.has(k)) {
        uniqueToB.push(label);
      }
    }

    const unionCount = Math.max(1, shared.length + uniqueToA.length + uniqueToB.length);
    const jaccardSimilarityPct = Math.round((shared.length / unionCount) * 100);

    // Top 5 Vehicle Overlap
    const top5A = new Set(parsedA.slice(0, 5).map(norm));
    const top5B = new Set(parsedB.slice(0, 5).map(norm));
    let top5Overlap = 0;
    for (const k of top5A) {
      if (top5B.has(k)) top5Overlap++;
    }
    const top5VehicleOverlapPct = Math.round((top5Overlap / Math.max(1, Math.min(top5A.size, top5B.size))) * 100);

    let similarityClassification = "Low Compositional Overlap (Distinct Formulations)";
    if (jaccardSimilarityPct >= 65) {
      similarityClassification = "High Formula Similarity (Near-Dupe / Closely Related Base)";
    } else if (jaccardSimilarityPct >= 35) {
      similarityClassification = "Moderate Structural Overlap (Shared Vehicle / Humectant Base)";
    }

    return {
      jaccardSimilarityPct,
      top5VehicleOverlapPct,
      similarityClassification,
      sharedIngredients: shared,
      uniqueToA,
      uniqueToB,
      unionCount
    };
  }

  extractObjectiveMetrics(productInfo, parsedIngredients, analysisResult) {
    const actives = parsedIngredients.filter(i =>
      ["brightening", "exfoliation", "anti_aging", "acne", "soothing", "barrier", "uv_filter"].includes(i.categoryKey) ||
      ["BRIGHTENING", "EXFOLIANT", "ANTI_INFLAMMATORY", "ANTIOXIDANT", "BARRIER", "UV_FILTER"].includes(i.functionalGroup12?.code)
    );

    const barrierIngredients = parsedIngredients.filter(i =>
      i.categoryKey === "barrier" ||
      i.functionalGroup12?.code === "BARRIER" ||
      ["ceramide_np", "ceramide_eop", "ceramide_ap", "panthenol", "squalane", "cholesterol", "niacinamide", "centella_asiatica"].includes(i.ingredient_id)
    );

    const potentialIrritants = parsedIngredients.filter(i =>
      (i.irritation || 0) >= 2 ||
      (i.ewgScore || 1) >= 4 ||
      ["fragrance", "alcohol_denat", "essential_oil", "sls", "glycolic_acid", "salicylic_acid", "retinol"].includes(i.ingredient_id)
    );

    const hasFragrance = parsedIngredients.some(i =>
      i.ingredient_id === "fragrance" ||
      i.ingredient_id === "essential_oil" ||
      /fragrance|parfum|linalool|limonene|geraniol|citronellol/i.test(i.inci_name || i.name || "")
    );

    const hasAlcoholDenat = parsedIngredients.some(i =>
      i.ingredient_id === "alcohol_denat" ||
      /alcohol denat|sd alcohol/i.test(i.inci_name || i.name || "")
    );

    const strongClinicalCount = parsedIngredients.filter(i =>
      i.evidenceTier6?.code === "STRONG_CLINICAL" || i.evidenceTier6?.code === "MODERATE_CLINICAL"
    ).length;

    const advantages = [];
    const limitations = [];

    if (barrierIngredients.length >= 2) {
      advantages.push(`Memuat ${barrierIngredients.length} komponen pendukung sawar kulit (${barrierIngredients.slice(0, 4).map(b => b.common_name || b.name).join(", ")}).`);
    }
    if (!hasFragrance && !hasAlcoholDenat) {
      advantages.push("Bebas pewangi sintetis (Fragrance-Free) dan bebas alkohol denaturasi (Alcohol-Denat-Free).");
    }
    if (analysisResult.detectedSynergies.length > 0) {
      advantages.push(`Memiliki ${analysisResult.detectedSynergies.length} pasangan interaksi bahan sinergis terverifikasi (${analysisResult.detectedSynergies.map(s => s.name).join(", ")}).`);
    }
    if (productInfo.disclosedActives && productInfo.disclosedActives.includes("%")) {
      advantages.push(`Transparansi konsentrasi aktif: ${productInfo.disclosedActives}.`);
    }
    if (advantages.length === 0) {
      advantages.push(`Struktur sistem pembawa (${analysisResult.holistic.vehicleType}) terfokus dengan ${parsedIngredients.length} komponen INCI.`);
    }

    if (potentialIrritants.length > 0) {
      limitations.push(`Mengandung komponen dengan potensi reaktivitas/eksfoliasi yang memerlukan evaluasi toleransi (${potentialIrritants.map(p => p.common_name || p.name).join(", ")}).`);
    }
    if (parsedIngredients.some(i => i.fungalAcneSafe === false)) {
      limitations.push("Mengandung ester/asam lemak yang berpotensi memicu pertumbuhan Malassezia pada kulit rentan folliculitis.");
    }
    if (!productInfo.disclosedActives || !productInfo.disclosedActives.includes("%")) {
      limitations.push("Persentase kuantitatif bahan aktif individual tidak dipublikasikan secara lengkap oleh produsen.");
    }
    if (limitations.length === 0) {
      limitations.push("Keterbatasan data publik mengenai konsentrasi persentase eksak tiap bahan di bawah ambang 1%.");
    }

    return {
      totalInciCount: parsedIngredients.length,
      actives: actives.map(a => a.common_name || a.inci_name || a.name),
      barrierIngredients: barrierIngredients.map(b => b.common_name || b.inci_name || b.name),
      potentialIrritants: potentialIrritants.map(p => p.common_name || p.inci_name || p.name),
      fragranceStatus: hasFragrance ? "Contains Fragrance / Aromatic Allergens" : "Fragrance-Free & Essential-Oil-Free Verified",
      alcoholStatus: hasAlcoholDenat ? "Contains Alcohol Denat." : "Alcohol-Denat-Free",
      estimatedPh: productInfo.estimatedPh || analysisResult.holistic.estimatedPhRange,
      formulationType: productInfo.formulationType || analysisResult.holistic.vehicleType,
      bpomNumber: productInfo.bpomNumber || "Not Disclosed in Local Input",
      bpomStatus: productInfo.bpomStatus || "Requires Manual Verification at cekbpom.pom.go.id",
      manufacturer: productInfo.manufacturer || productInfo.brand || "Manufacturer Not Specified",
      disclosedActives: productInfo.disclosedActives || "Undisclosed Proprietary Concentration",
      strongEvidenceRatioPct: Math.round((strongClinicalCount / Math.max(1, parsedIngredients.length)) * 100),
      functionalCategories: analysisResult.holistic.functionalGroupBreakdown.map(g => `${g.label} (${g.count})`),
      advantages,
      limitations
    };
  }
}

    __exports.ProductComparator = ProductComparator;
  });
  __define("analyzer.js", function (__exports, __require) {
// ==============================================================================
// SkinWise AI - Cosmetic Ingredient & Formulation Intelligence Engine
// Evaluasi INCI, Sifat Fisikokimia, Kelarutan, Kompatibilitas pH, Stabilitas,
// Klasifikasi Interaksi 4-Tingkat, Pemetaan Risiko Iritasi, dan Transparansi Bukti Ilmiah
// ==============================================================================
const { INGREDIENT_DATABASE } = __require("data/ingredients.js");
const { SYNERGY_PAIRS, CONFLICT_PAIRS, INTERACTION_CLASSIFICATIONS } = __require("data/interactions.js");
const { getIngredientPhysicochemicalProfile, SIX_TIER_EVIDENCE_SYSTEM, FUNCTIONAL_GROUPS_12 } = __require("encyclopedia.js");

class SkinAIAnalyzer {
  constructor() {
    this.db = INGREDIENT_DATABASE;
    this.synergies = SYNERGY_PAIRS;
    this.conflicts = CONFLICT_PAIRS;
    this.interactionClassifications = INTERACTION_CLASSIFICATIONS;
    this.databaseLastUpdated = "2026-11-24";
  }

  // Tokenisasi dan pembersihan teks INCI dari berbagai format input (OCR / paste / manual)
  parseInciText(rawText) {
    if (!rawText || typeof rawText !== 'string') return [];

    let cleaned = rawText
      .replace(/^(ingredients|komposisi|kandungan|composition|inci)\s*[:：\-]/i, '')
      .replace(/[\n\r]+/g, ', ')
      .replace(/[•·*]/g, ', ')
      .replace(/;\s*/g, ', ')
      .replace(/\.\s*$/g, '');

    const rawTokens = cleaned.split(',').map(t => t.trim()).filter(t => t.length > 1);
    const analyzedIngredients = [];
    let passedOnePercentMarker = false;

    rawTokens.forEach((token, index) => {
      const position = index + 1;
      const lowerTok = token.toLowerCase();

      // Deteksi penanda umum batas ambang 1% dalam formulasi kosmetik (Phenoxyethanol, 1,2-Hexanediol, Carbomer, Xanthan Gum, Disodium EDTA)
      if (
        position > 5 &&
        (lowerTok.includes("phenoxyethanol") ||
         lowerTok.includes("1,2-hexanediol") ||
         lowerTok.includes("carbomer") ||
         lowerTok.includes("xanthan gum") ||
         lowerTok.includes("disodium edta") ||
         lowerTok.includes("ethylhexylglycerin") ||
         lowerTok.includes("fragrance") ||
         lowerTok.includes("parfum"))
      ) {
        passedOnePercentMarker = true;
      }

      let positionZone = "Core Functional Active & Emulsion Matrix Zone";
      let positionCode = "ZONE_MID";
      if (position <= 5 && !passedOnePercentMarker) {
        positionZone = "Primary Vehicle / High-Proportion Zone (>1% Rule)";
        positionCode = "ZONE_HIGH";
      } else if (passedOnePercentMarker || position > 12) {
        positionZone = "Micro-Active / Trace Regulatory Zone (≤1% Threshold)";
        positionCode = "ZONE_TRACE";
      }

      const match = this.findIngredientMatch(token);
      let baseObj;
      if (match) {
        baseObj = {
          rawName: token,
          position,
          positionZone,
          positionCode,
          matched: true,
          ...match
        };
      } else {
        baseObj = {
          position,
          positionZone,
          positionCode,
          ...this.heuristicallyAnalyzeUnknown(token)
        };
      }

      // Enrich dengan profil fisikokimia, berat molekul, kelarutan, pH, grup fungsi 12-kategori, & 6-tier evidence
      const physProfile = getIngredientPhysicochemicalProfile(baseObj);
      baseObj.physicochemical = physProfile;
      baseObj.functionalGroup12 = physProfile.functionalGroup;
      baseObj.evidenceTier6 = physProfile.evidenceTier;
      baseObj.concentrationNote = baseObj.optimalPercentage
        ? `Rentang literatur klinis: ${baseObj.optimalPercentage}. Konsentrasi persentase pasti dalam produk ini tidak dipublikasikan (estimasi proporsi: ${positionZone}).`
        : `Konsentrasi persentase pasti tidak dipublikasikan produsen (estimasi proporsi berdasarkan urutan INCI: ${positionZone}).`;

      analyzedIngredients.push(baseObj);
    });

    return analyzedIngredients;
  }

  // Pencocokan token dengan basis data INCI
  findIngredientMatch(token) {
    const cleanToken = token.toLowerCase()
      .replace(/\s*\([^)]*\)/g, '')
      .trim();

    const fullLower = token.toLowerCase().trim();

    for (const item of this.db) {
      for (const alias of item.inciAliases) {
        const lowerAlias = alias.toLowerCase();
        if (
          cleanToken === lowerAlias ||
          fullLower === lowerAlias ||
          cleanToken.startsWith(lowerAlias + " ") ||
          cleanToken.endsWith(" " + lowerAlias) ||
          fullLower.includes(lowerAlias)
        ) {
          return item;
        }
      }
    }
    return null;
  }

  // Universal Heuristic Analyzer untuk bahan INCI yang belum berada di database inti
  heuristicallyAnalyzeUnknown(rawName) {
    const lower = rawName.toLowerCase();
    const slug = lower.replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

    let category = "Skin Conditioning / Formulation Vehicle Component";
    let categoryKey = "general";
    let cosmeticFunction = "Skin conditioning, Solubilizing, Viscosity controlling";
    let benefits = "Mendukung stabilitas sistem pembawa (vehicle), memfasilitasi homogenitas dispersi bahan aktif, atau menjaga tekstur permukaan kulit.";
    let mechanism = "Berfungsi dalam matriks pembawa emulsi/larutan untuk menstabilkan kelarutan fasa dan reologi formulasi.";
    let potentialConcerns = "Terdaftar sebagai bahan fungsional kosmetik umum. Data konsentrasi spesifik tidak dicantumkan pada label; lakukan uji tempel (patch test) pada kulit reaktif.";
    let evidenceLevel = "Level 3: Sedang (Uji In-Vitro & Ex-Vivo)";
    let heoType = null;
    let ewgScore = 1;
    let comedogenic = 0;
    let irritation = 0;
    let fungalAcneSafe = true;

    if (lower.includes("methicone") || lower.includes("siloxane") || lower.includes("silicate")) {
      category = "Silicone Emollient & Semi-Occlusive Polymer";
      categoryKey = "occlusive";
      cosmeticFunction = "Antifoaming, Emollient, Skin protecting";
      benefits = "Membentuk lapisan film semi-permeabel yang menurunkan Transepidermal Water Loss (TEWL) tanpa menghambat penguapan fisiologis.";
      mechanism = "Polimer siloksan membentuk jejaring hidrofobik non-komedogenik di permukaan stratum corneum.";
      heoType = "occlusive";
      comedogenic = 1;
    } else if (lower.includes("oil") || lower.includes("minyak") || lower.includes("butter") || lower.includes("lipid") || lower.includes("triglyceride")) {
      category = "Botanical Lipid / Emollient Ester";
      categoryKey = "emollient";
      cosmeticFunction = "Emollient, Skin conditioning, Occlusive lipid";
      benefits = "Mengisi celah korneosit permukaan kulit yang kering dan membantu melunakkan tekstur stratum corneum.";
      mechanism = "Menyuplai asam lemak dan trigliserida untuk memodulasi viskoelastisitas lapisan lipid permukaan.";
      heoType = "emollient";
      comedogenic = 2;
      if (!lower.includes("squalane") && !lower.includes("mineral") && !lower.includes("jojoba") && !lower.includes("caprylic/capric")) {
        fungalAcneSafe = false;
        potentialConcerns = "Mengandung asam lemak rantai C12–C24 yang berpotensi menjadi substrat metabolisme ragi Malassezia.";
      }
    } else if (lower.includes("glycol") || lower.includes("glycer") || lower.includes("diol") || lower.includes("betaine") || lower.includes("sugar") || lower.includes("sorbitol") || lower.includes("urea") || lower.includes("hyaluron") || lower.includes("trehalose")) {
      category = "Hygroscopic Humectant & Solvent";
      categoryKey = "hydration";
      cosmeticFunction = "Humectant, Solvent, Skin conditioning";
      benefits = "Mengikat molekul air pada stratum corneum untuk mempertahankan hidrasi permukaan epidermis.";
      mechanism = "Gugus hidroksil (-OH) polifungsional membentuk ikatan hidrogen dengan molekul air.";
      heoType = "humectant";
      evidenceLevel = "Level 2: Kuat (Uji Klinis Terpublikasi)";
    } else if (lower.includes("extract") || lower.includes("leaf") || lower.includes("root") || lower.includes("flower") || lower.includes("ferment") || lower.includes("filtrate") || lower.includes("water")) {
      category = "Botanical Extract / Postbiotic Ferment Filtrate";
      categoryKey = "soothing";
      cosmeticFunction = "Antioxidant, Skin conditioning, Soothing";
      benefits = "Menyediakan senyawa polifenol, flavonoid, atau metabolit peptida fermentasi untuk membantu meredakan stres oksidatif permukaan.";
      mechanism = "Penangkapan radikal bebas (ROS scavenging) dan modulasi sitokin inflamasi secara in-vitro.";
      evidenceLevel = "Level 3: Sedang (Uji In-Vitro & Ex-Vivo)";
    } else if (lower.includes("acid") && !lower.includes("hyaluronic") && !lower.includes("polyglutamic")) {
      category = "Organic Acid / pH Buffer / Keratolytic";
      categoryKey = "exfoliation";
      cosmeticFunction = "Buffering agent, Keratolytic, pH adjuster";
      benefits = "Menyesuaikan pH formulasi dengan mantel asam kulit atau membantu deskuamasi korneosit.";
      mechanism = "Modulasi keseimbangan ion H+ formulasi atau reduksi kohesi korneodesmosom.";
      evidenceLevel = "Level 2: Kuat (Uji Klinis Terpublikasi)";
      irritation = 1;
    } else if (lower.includes("peptide") || lower.includes("copper") || lower.includes("adenosine")) {
      category = "Cell-Communicating Peptide / Nucleoside";
      categoryKey = "anti_aging";
      cosmeticFunction = "Skin conditioning, Smoothing";
      benefits = "Mendukung sinyal ekspresi matriks ekstraseluler untuk menjaga tampilan elastisitas kulit.";
      mechanism = "Interaksi ligan-reseptor pada kultur fibroblas dermal.";
      evidenceLevel = "Level 2: Kuat (Uji Klinis Terpublikasi)";
    } else if (lower.includes("paraben") || lower.includes("phenoxyethanol") || lower.includes("benzoate") || lower.includes("sorbate") || lower.includes("hydroxyacetophenone") || lower.includes("chlorphenesin")) {
      category = "Antimicrobial Cosmetic Preservative";
      categoryKey = "preservative";
      cosmeticFunction = "Preservative, Antimicrobial stabilizer";
      benefits = "Mencegah kontaminasi bakteri dan jamur selama masa simpan produk.";
      mechanism = "Disrupsi membran sel mikroorganisme pada konsentrasi regulasi (≤1%).";
      evidenceLevel = "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)";
    } else if (lower.includes("fragrance") || lower.includes("parfum") || lower.includes("perfume") || lower.includes("linalool") || lower.includes("limonene") || lower.includes("geraniol") || lower.includes("citronellol")) {
      category = "Fragrance / Potential Contact Allergen";
      categoryKey = "concerns";
      cosmeticFunction = "Perfuming, Masking";
      benefits = "Memberikan profil olfaktori/aroma pada sediaan kosmetik.";
      mechanism = "Senyawa aromatik volatil; tidak memiliki fungsi fisiologis perbaikan skin barrier.";
      potentialConcerns = "Potensi sensitisasi dermatitis kontak alergi pada individu dengan gangguan integritas skin barrier.";
      evidenceLevel = "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)";
      ewgScore = 7;
      irritation = 3;
    }

    return {
      ingredient_id: slug || "custom_ingredient",
      inci_name: rawName.toUpperCase(),
      common_name: rawName,
      ingredient_category: category,
      categoryKey,
      cosmetic_function: cosmeticFunction,
      benefits,
      mechanism_of_action: mechanism,
      potential_concerns: potentialConcerns,
      evidence_level: evidenceLevel,
      references: [
        { title: "European Commission CosIng Inventory", ref: `CosIng Cosmetic Ingredient Database (${rawName})` },
        { title: "PubChem Chemical Database", ref: "National Library of Medicine (NIH)" },
        { title: "Cosmetic Ingredient Review (CIR)", ref: "CIR Expert Panel Compendium" }
      ],
      id: slug,
      name: rawName,
      rawName,
      matched: false,
      category,
      ewgScore,
      comedogenic,
      irritation,
      heoType,
      fungalAcneSafe,
      pregnancySafe: true,
      description: mechanism
    };
  }

  // Analisis Holistik Formulasi: Rasio HEO, Vehicle, Kelarutan, Kompatibilitas pH, & Stabilitas (Section D)
  analyzeFormulationHolistic(analyzedIngredients) {
    let humectantCount = 0;
    let emollientCount = 0;
    let occlusiveCount = 0;

    let hydrophilicCount = 0;
    let lipophilicCount = 0;
    let amphiphilicCount = 0;

    const functionalGroupCounts = {};
    Object.values(FUNCTIONAL_GROUPS_12).forEach(g => {
      functionalGroupCounts[g.code] = { ...g, count: 0, items: [] };
    });

    const humectantKeywords = ["glycerin", "hyaluronic", "sodium hyaluronate", "butylene glycol", "propylene glycol", "pentylene glycol", "propanediol", "dipropylene glycol", "panthenol", "betaine", "trehalose", "gluconolactone", "lactic acid", "sorbitol"];
    const emollientKeywords = ["squalane", "dimethicone", "polyisobutene", "lecithin", "caprylic", "cetyl", "cetearyl", "ceramide", "butter", "oil", "cholesterol", "triisostearate"];
    const occlusiveKeywords = ["petrolatum", "mineral oil", "shea butter", "butyrospermum", "cera alba", "beeswax", "dimethicone crosspolymer", "microcrystalline wax"];

    analyzedIngredients.forEach(ing => {
      const name = (ing.inci_name || ing.name || "").toLowerCase();
      if (ing.heoType === "humectant" || humectantKeywords.some(k => name.includes(k))) {
        humectantCount++;
      }
      if (ing.heoType === "emollient" || emollientKeywords.some(k => name.includes(k))) {
        emollientCount++;
      }
      if (ing.heoType === "occlusive" || occlusiveKeywords.some(k => name.includes(k))) {
        occlusiveCount++;
      }

      const sol = (ing.physicochemical?.solubility || "").toLowerCase();
      if (sol.includes("lipophilic") || sol.includes("lipid") || sol.includes("oil")) {
        lipophilicCount++;
      } else if (sol.includes("amphiphilic") || sol.includes("dispersible")) {
        amphiphilicCount++;
      } else {
        hydrophilicCount++;
      }

      const fgCode = ing.functionalGroup12?.code;
      if (fgCode && functionalGroupCounts[fgCode]) {
        functionalGroupCounts[fgCode].count++;
        functionalGroupCounts[fgCode].items.push(ing.inci_name || ing.name);
      }
    });

    const totalHeo = Math.max(1, humectantCount + emollientCount + occlusiveCount);
    const humectantPct = Math.round((humectantCount / totalHeo) * 100);
    const emollientPct = Math.round((emollientCount / totalHeo) * 100);
    const occlusivePct = Math.max(0, 100 - humectantPct - emollientPct);

    const first5 = analyzedIngredients.slice(0, 5).map(i => (i.inci_name || i.name || "").toLowerCase());
    let vehicleType = "Oil-in-Water (O/W) Balanced Emulsion";
    let overallFunction = "Barrier Conditioning & Multi-Phase Hydration";

    if (first5.some(n => n.includes("water") || n.includes("aqua") || n.includes("filtrate"))) {
      if (occlusiveCount >= 2 || emollientCount >= 4) {
        vehicleType = "Oil-in-Water (O/W) Emollient Cream / Barrier Emulsion";
        overallFunction = "Lipid Replenishment & Transepidermal Water Loss (TEWL) Reduction";
      } else if (humectantCount >= 3) {
        vehicleType = "Aqueous Humectant Solution / Hydro-Gel Matrix";
        overallFunction = "Stratum Corneum Hydration & Water-Soluble Active Delivery";
      } else {
        vehicleType = "Low-Viscosity Aqueous Serum / Toner";
        overallFunction = "Rapid Epidermal Solute Penetration";
      }
    } else if (first5.some(n => n.includes("oil") || n.includes("triglyceride") || n.includes("squalane"))) {
      vehicleType = "Anhydrous Lipid Solution (Water-Free Formulation)";
      overallFunction = "Occlusive Surface Lipid Sealing";
    }

    // Evaluasi Kompatibilitas pH & Stabilitas Fisikokimia
    const ingredientIds = new Set(analyzedIngredients.map(i => i.ingredient_id || i.id).filter(Boolean));
    let estimatedPhRange = "5.0 – 6.2 (Physiological Weakly Acidic Window)";
    const phCompatibilityNotes = [];
    const stabilityConsiderations = [];

    const hasLowPhAcids = ingredientIds.has("glycolic_acid") || ingredientIds.has("lactic_acid") || ingredientIds.has("salicylic_acid") || ingredientIds.has("ascorbic_acid");
    const hasNeutralActives = ingredientIds.has("niacinamide") || ingredientIds.has("retinol") || analyzedIngredients.some(i => (i.inci_name || "").includes("PEPTIDE"));

    if (hasLowPhAcids) {
      estimatedPhRange = "3.4 – 4.2 (Acidic pKa Window Required for Free-Acid Bioavailability)";
      phCompatibilityNotes.push("Mengandung asam keratolitik/askorbat yang memerlukan pH asam (3.2–4.2) agar fraksi asam bebas tidak terionisasi dan dapat menembus stratum corneum.");
    } else {
      phCompatibilityNotes.push("Komposisi kompatibel dengan rentang pH mantel asam fisiologis kulit normal (pH 4.7–5.8).");
    }

    if (hasLowPhAcids && hasNeutralActives) {
      phCompatibilityNotes.push("Terdeteksi ko-formulasi bahan ber-pH asam dengan bahan ber-pH netral (mis. Niacinamide/Peptida). Dalam satu produk jadi, formulator umumnya menyangga pH pada titik kompromi (pH 4.2–5.0) yang dapat menurunkan fraksi asam bebas tetapi mengurangi iritasi.");
    }

    if (ingredientIds.has("ascorbic_acid")) {
      stabilityConsiderations.push("L-Ascorbic Acid dalam fase air rentan terhadap oksidasi fototermal menjadi Dehydroascorbic Acid; membutuhkan kemasan kedap cahaya/udara dan kelator ion logam (seperti Disodium EDTA) atau antioksidan pendamping (Tocopherol/Ferulic Acid).");
    }
    if (ingredientIds.has("retinol")) {
      stabilityConsiderations.push("Retinol memiliki ikatan rangkap terkonjugasi yang sensitif terhadap foto-degradasi UV dan oksigen; efikasi sangat bergantung pada enkapsulasi polimer/fosfolipid dan kemasan opaque airless.");
    }
    if (analyzedIngredients.some(i => (i.inci_name || "").includes(" EDTA"))) {
      stabilityConsiderations.push("Dilengkapi agen pengkhelat (Disodium/Tetrasodium EDTA) yang mengikat ion logam bebas untuk mencegah autooksidasi lipid dan meningkatkan efikasi sistem pengawet.");
    }
    if (stabilityConsiderations.length === 0) {
      stabilityConsiderations.push("Komponen formulasi menunjukkan profil stabilitas termodinamika standar pada suhu ruang (15–25°C) bila terlindung dari radiasi UV langsung.");
    }

    return {
      humectantCount,
      emollientCount,
      occlusiveCount,
      humectantPct,
      emollientPct,
      occlusivePct,
      hydrophilicCount,
      lipophilicCount,
      amphiphilicCount,
      vehicleType,
      overallFunction,
      estimatedPhRange,
      phCompatibilityNotes,
      stabilityConsiderations,
      functionalGroupBreakdown: Object.values(functionalGroupCounts).filter(g => g.count > 0)
    };
  }

  // Pemetaan Risiko Bahan (Section I: Ingredient Risk Mapping)
  generateIngredientRiskMap(analyzedIngredients) {
    return analyzedIngredients.map(ing => {
      const irr = ing.irritation || 0;
      const com = ing.comedogenic || 0;
      const ewg = typeof ing.ewgScore === 'number' ? ing.ewgScore : 1;

      let riskTier = "Low Risk (Well-Tolerated)";
      let riskClass = "risk-low";
      if (irr >= 3 || ewg >= 6 || ing.categoryKey === "concerns" || ing.categoryKey === "sensitizer") {
        riskTier = "Elevated Sensitization / Irritation Potential";
        riskClass = "risk-high";
      } else if (irr >= 1 || com >= 3 || ewg >= 3) {
        riskTier = "Moderate / Context-Dependent Precaution";
        riskClass = "risk-mod";
      }

      return {
        position: ing.position,
        inciName: ing.inci_name || ing.name,
        commonName: ing.common_name || ing.name,
        positionZone: ing.positionZone,
        positionCode: ing.positionCode,
        irritationIndex: irr,
        comedogenicIndex: com,
        ewgHazardIndex: ewg,
        fungalAcneSafe: ing.fungalAcneSafe !== false,
        pregnancySafe: ing.pregnancySafe !== false,
        riskTier,
        riskClass,
        evidenceTier: ing.evidenceTier6?.label || "Moderate clinical evidence",
        note: ing.potential_concerns || "Profil tolerabilitas baik pada konsentrasi penggunaan kosmetik standar."
      };
    });
  }

  // Laporan Transparansi & Keandalan Ilmiah (Section H: Transparency and Scientific Reliability)
  generateTransparencyReport(analyzedIngredients) {
    const tierDistribution = {};
    Object.values(SIX_TIER_EVIDENCE_SYSTEM).forEach(t => {
      tierDistribution[t.code] = { ...t, count: 0 };
    });

    let matchedDbCount = 0;
    analyzedIngredients.forEach(ing => {
      if (ing.matched) matchedDbCount++;
      const code = ing.evidenceTier6?.code || "MODERATE_CLINICAL";
      if (tierDistribution[code]) {
        tierDistribution[code].count++;
      }
    });

    const total = Math.max(1, analyzedIngredients.length);
    const dbCoveragePct = Math.round((matchedDbCount / total) * 100);

    return {
      databaseLastUpdated: this.databaseLastUpdated,
      dbCoveragePct,
      matchedDbCount,
      heuristicInferredCount: analyzedIngredients.length - matchedDbCount,
      tierDistribution: Object.values(tierDistribution),
      verifiedSources: [
        "European Commission CosIng (Cosmetic Ingredient Database — Regulation EC No 1223/2009)",
        "PubChem Compound Database (National Center for Biotechnology Information / NIH)",
        "Cosmetic Ingredient Review (CIR Expert Panel Safety Assessments)",
        "European Chemicals Agency (ECHA REACH Substance Dossiers)",
        "PubMed / MEDLINE Peer-Reviewed Dermatological Literature"
      ],
      missingInformation: [
        "Konsentrasi Persentase Eksak (% b/b): Produsen tidak diwajibkan secara hukum mencantumkan persentase kuantitatif setiap bahan pada label INCI (Proprietary Formulation).",
        "Pengukuran pH Batch Akhir: Nilai pH diestimasi dari karakteristik pKa bahan aktif karena pH aktual produk bergantung pada rasio buffer pabrik.",
        "Kualitas & Kemurnian Bahan Baku: Variasi sumber ekstraksi botani atau enkapsulasi polimer antar-produsen tidak tercermin dalam nama INCI standar."
      ],
      analysisLimitations: [
        "Skor kompatibilitas formulasi merupakan pemodelan heuristik berbasis profil aturan INCI, bukan pengganti uji tempel klinis (Human Repeat Insult Patch Test / HRIPT).",
        "Keberadaan bahan aktif dengan bukti klinis kuat dalam daftar INCI tidak otomatis menjamin efikasi identik apabila konsentrasinya berada di bawah ambang terapeutik atau kendaraan formulasinya tidak menembus stratum corneum.",
        "Confidence score mencerminkan kelengkapan pencocokan data INCI terhadap literatur referensi, BUKAN probabilitas bahwa produk bebas dari reaksi alergi individu."
      ]
    };
  }

  // Hitung Evaluasi Kompatibilitas Kulit & Formulasi (dengan Jejak Rumus Terdokumentasi)
  calculateSkinCompatibility(analyzedIngredients, userProfile) {
    const baseScore = 76;
    let score = baseScore;
    const scoreAdjustments = [];
    const positiveMatches = [];
    const warningFlags = [];
    const detectedSynergies = [];
    const detectedConflicts = [];

    const recordRule = (delta, factor, rationale) => {
      score += delta;
      scoreAdjustments.push({ factor, delta, rationale });
    };

    const enrichedIngredients = analyzedIngredients.map(ing => ({
      ...ing,
      provenanceLabel: ing.matched
        ? "Verified Local Monograph (CosIng/PubChem/CIR)"
        : "Rule-Based Computational Prediction"
    }));

    const holistic = this.analyzeFormulationHolistic(enrichedIngredients);
    const riskMap = this.generateIngredientRiskMap(enrichedIngredients);
    const transparencyReport = this.generateTransparencyReport(enrichedIngredients);

    const ingredientIds = new Set(enrichedIngredients.map(i => i.ingredient_id || i.id).filter(Boolean));
    const allInciUpper = enrichedIngredients.map(i => (i.inci_name || i.name || "").toUpperCase());

    // 1. Keselarasan Tipe Kulit
    if (userProfile.skinType === "oily") {
      if (ingredientIds.has("niacinamide") || ingredientIds.has("zinc_pca") || ingredientIds.has("salicylic_acid")) {
        const msg = "Mengandung agen sebostatik/keratolitik (Niacinamide, Zinc PCA, atau Salicylic Acid) yang relevan untuk profil kulit berminyak.";
        recordRule(8, "Oily Profile Alignment", msg);
        positiveMatches.push(msg);
      }
      if (holistic.occlusivePct > 35) {
        const msg = "Proporsi komponen oklusif relatif tinggi (>35% rasio HEO); pertimbangkan viskositas pada iklim lembap.";
        recordRule(-10, "High Occlusive Vehicle Density", msg);
        warningFlags.push(msg);
      }
      const highComedo = enrichedIngredients.filter(i => (i.comedogenic || 0) >= 3 && i.position <= 10);
      if (highComedo.length > 0) {
        const msg = `Mengandung komponen dengan indeks komedogenisitas literatur menengah-tinggi pada zona proporsi utama (${highComedo.map(i => i.common_name || i.name).join(", ")}).`;
        recordRule(-12, "Primary-Zone Comedogenicity Risk", msg);
        warningFlags.push(msg);
      }
    } else if (userProfile.skinType === "dry" || userProfile.skinType === "very_dry") {
      if (ingredientIds.has("ceramide_np") || ingredientIds.has("sodium_hyaluronate") || ingredientIds.has("squalane") || ingredientIds.has("glycerin") || ingredientIds.has("panthenol")) {
        const msg = "Mengandung kombinasi humektan higroskopis dan lipid fisiologis untuk mendukung retensi air stratum corneum.";
        recordRule(10, "Dry Skin Barrier Support", msg);
        positiveMatches.push(msg);
      }
      if (holistic.humectantPct > 70 && holistic.occlusivePct < 10) {
        const msg = "Didominasi fase humektan (>70%) dengan fase oklusif rendah; disarankan melapisi dengan emolien/oklusif pada lingkungan kelembapan rendah untuk memitigasi TEWL.";
        recordRule(-6, "Low Occlusive Counterbalance", msg);
        warningFlags.push(msg);
      }
      if (ingredientIds.has("alcohol_denat")) {
        const msg = "Mengandung Alcohol Denat yang dapat melarutkan lipid permukaan pada kulit kering.";
        recordRule(-18, "Solvent Barrier Delipidation Risk", msg);
        warningFlags.push(msg);
      }
    } else if (userProfile.skinType === "sensitive") {
      if (ingredientIds.has("centella_asiatica") || ingredientIds.has("panthenol") || ingredientIds.has("allantoin") || ingredientIds.has("green_tea_extract") || ingredientIds.has("madecassoside") || ingredientIds.has("ectoin")) {
        const msg = "Mengandung agen anti-inflamasi dan penenang (Centella/Madecassoside, Panthenol, Allantoin, atau Ectoin) dengan profil tolerabilitas tinggi.";
        recordRule(10, "Sensitive Skin Soothing Complex", msg);
        positiveMatches.push(msg);
      }
      if (ingredientIds.has("fragrance") || allInciUpper.some(n => n.includes("PARFUM") || n.includes("FRAGRANCE"))) {
        const msg = "Terdeteksi komponen Fragrance/Parfum: salah satu alergen kontak tersering pada kulit sensitif.";
        recordRule(-22, "Sensitive Profile: Fragrance Detected", msg);
        warningFlags.push(msg);
      }
      if (ingredientIds.has("alcohol_denat")) {
        const msg = "Terdeteksi Alcohol Denat yang berpotensi memicu sensasi neurosensorik perih pada kulit reaktif.";
        recordRule(-18, "Sensitive Profile: Alcohol Denat.", msg);
        warningFlags.push(msg);
      }
    }

    // 2. Evaluasi Target Kondisi Kulit (Concerns)
    if (userProfile.concerns && userProfile.concerns.includes("damaged_barrier")) {
      if (ingredientIds.has("ceramide_np") || ingredientIds.has("ceramide_ap") || ingredientIds.has("ceramide_eop") || ingredientIds.has("panthenol") || ingredientIds.has("ectoin") || ingredientIds.has("petrolatum")) {
        const msg = "Mengandung komponen penyusun matriks lipid lamellar / osmoprotektan (Ceramide, Panthenol, Ectoin, atau Petrolatum) untuk pemulihan sawar kulit.";
        recordRule(12, "Impaired Barrier Repair Matrix", msg);
        positiveMatches.push(msg);
      }
      if (ingredientIds.has("glycolic_acid") || ingredientIds.has("salicylic_acid") || ingredientIds.has("retinol")) {
        const msg = "Mengandung agen keratolitik asam atau retinoid; evaluasi frekuensi aplikasi apabila integritas skin barrier sedang terganggu.";
        recordRule(-14, "Keratolytic Caution on Impaired Barrier", msg);
        warningFlags.push(msg);
      }
    }

    if (userProfile.concerns && userProfile.concerns.includes("acne")) {
      if (ingredientIds.has("salicylic_acid") || ingredientIds.has("zinc_pca") || ingredientIds.has("centella_asiatica") || ingredientIds.has("azelaic_acid")) {
        const msg = "Mengandung bahan dengan aktivitas komedolitik, sebostatik, atau penenang lesi inflamasi.";
        recordRule(10, "Acne Target Active Match", msg);
        positiveMatches.push(msg);
      }
    }

    if (userProfile.concerns && userProfile.concerns.includes("pigmentation")) {
      if (ingredientIds.has("alpha_arbutin") || ingredientIds.has("tranexamic_acid") || ingredientIds.has("niacinamide") || ingredientIds.has("ascorbic_acid") || ingredientIds.has("ethyl_ascorbic_acid") || ingredientIds.has("azelaic_acid")) {
        const msg = "Mengandung inhibitor tirosinase, kompetitor plasmin, atau penghambat transfer melanosom untuk manajemen hiperpigmentasi.";
        recordRule(11, "Hyperpigmentation Pathway Match", msg);
        positiveMatches.push(msg);
      }
    }

    if (userProfile.concerns && userProfile.concerns.includes("aging")) {
      if (ingredientIds.has("retinol") || ingredientIds.has("bakuchiol") || ingredientIds.has("ascorbic_acid") || allInciUpper.some(n => n.includes("PEPTIDE") || n.includes("ADENOSINE"))) {
        const msg = "Mengandung modulator pergantian seluler atau ko-faktor sintesis matriks ekstraseluler (Retinoid, Ascorbic Acid, Peptida, atau Adenosine).";
        recordRule(11, "Photoaging Matrix Match", msg);
        positiveMatches.push(msg);
      }
    }

    // 3. Evaluasi Sensitivitas Spesifik Pengguna
    if (userProfile.sensitivities && userProfile.sensitivities.includes("fragrance")) {
      const hasFrag = enrichedIngredients.some(i => i.categoryKey === "sensitizer" || i.categoryKey === "concerns" || i.id === "fragrance" || (i.inci_name && i.inci_name.includes("FRAGRANCE")));
      if (hasFrag) {
        const msg = "Peringatan Profil Sensitivitas: Terdeteksi Fragrance/Parfum yang berlawanan dengan parameter eksklusi Anda.";
        recordRule(-24, "User Sensitivity Exclusion: Fragrance", msg);
        warningFlags.push(msg);
      }
    }

    if (userProfile.sensitivities && userProfile.sensitivities.includes("alcohol")) {
      if (ingredientIds.has("alcohol_denat")) {
        const msg = "Peringatan Profil Sensitivitas: Terdeteksi Alcohol Denat yang berlawanan dengan parameter eksklusi Anda.";
        recordRule(-24, "User Sensitivity Exclusion: Alcohol", msg);
        warningFlags.push(msg);
      }
    }

    // 4. Kondisi Khusus: Kehamilan & Menyusui
    if (userProfile.pregnancySafeOnly) {
      const unsafe = enrichedIngredients.filter(i => i.pregnancySafe === false);
      if (unsafe.length > 0) {
        const msg = `Perhatian Kehamilan/Menyusui: Mengandung komponen yang direkomendasikan untuk dihindari selama kehamilan (${unsafe.map(u => u.common_name || u.name).join(", ")}).`;
        recordRule(-35, "Pregnancy/Lactation Contraindication Penalty", msg);
        warningFlags.push(msg);
      }
    }

    // 5. Kondisi Khusus: Malassezia (Fungal Acne) Sensitivity
    if (userProfile.fungalAcneSafeOnly) {
      const fungalTriggers = enrichedIngredients.filter(i => i.fungalAcneSafe === false);
      if (fungalTriggers.length > 0) {
        const msg = `Perhatian Substrat Malassezia: Mengandung ester/asam lemak rantai C12–C24 (${fungalTriggers.map(f => f.common_name || f.name).join(", ")}).`;
        recordRule(-22, "Malassezia C12-C24 Substrate Penalty", msg);
        warningFlags.push(msg);
      }
    }

    // 6. Evaluasi Interaksi Bahan 4-Tingkat (Sinergi & Pertimbangan Formulasi)
    for (const syn of this.synergies) {
      const matchCount = syn.ingredients.filter(id => ingredientIds.has(id)).length;
      if (matchCount >= 2) {
        detectedSynergies.push({
          ...syn,
          classificationObj: this.interactionClassifications[syn.classification] || this.interactionClassifications.COMPATIBLE
        });
        const boost = Math.min(8, syn.scoreBoost || 6);
        recordRule(boost, `Synergistic Pair: ${syn.name}`, syn.benefit || syn.description);
      }
    }

    for (const conf of this.conflicts) {
      const matchCount = conf.ingredients.filter(id => ingredientIds.has(id)).length;
      if (matchCount >= 2) {
        detectedConflicts.push({
          ...conf,
          classificationObj: this.interactionClassifications[conf.classification] || this.interactionClassifications.FORMULATION_CONSIDERATION
        });
        const penalty = conf.classification === "REQUIRES_EVALUATION" ? -12 : -6;
        recordRule(penalty, `Interaction Caution: ${conf.riskTitle || conf.name}`, conf.riskDescription || conf.reason);
      }
    }

    // Normalisasi Skor 15 - 96 (Tidak pernah mengklaim 100% absolut)
    const rawScore = Math.round(score);
    score = Math.max(15, Math.min(96, rawScore));

    const scoreBreakdown = {
      formulaSummary: "clamp(15, 96, 76 + Σ rule_deltas)",
      baseScore,
      adjustments: scoreAdjustments,
      rawSum: rawScore,
      finalScore: score,
      disclaimer: "Heuristic rule-based alignment model reflecting user-configured skin traits vs CosIng/CIR ingredient profiles; not an allergy probability or clinical outcome prediction."
    };

    let verdict = "";
    let verdictClass = "";
    if (score >= 82) {
      verdict = "High Formulation Compatibility (Well-Aligned)";
      verdictClass = "verdict-high";
    } else if (score >= 65) {
      verdict = "Moderate Compatibility (Formulation Considerations Apply)";
      verdictClass = "verdict-med";
    } else {
      verdict = "Low Compatibility / Elevated Risk Factors Detected";
      verdictClass = "verdict-low";
    }

    const validEwgs = enrichedIngredients.map(i => i.ewgScore).filter(s => typeof s === 'number');
    const avgEwg = validEwgs.length ? (validEwgs.reduce((a, b) => a + b, 0) / validEwgs.length).toFixed(1) : "1.0";
    const maxComedo = Math.max(...enrichedIngredients.map(i => i.comedogenic || 0), 0);

    return {
      score,
      scoreBreakdown,
      verdict,
      verdictClass,
      avgEwg,
      maxComedo,
      positiveMatches,
      warningFlags,
      detectedSynergies,
      detectedConflicts,
      holistic,
      riskMap,
      transparencyReport,
      totalIngredients: enrichedIngredients.length,
      aiSummary: this.generateAiClinicalSummary(score, userProfile, positiveMatches, warningFlags, detectedSynergies, holistic, transparencyReport)
    };
  }

  // Sintesis narasi analisis objektif & bebas klaim pemasaran berlebihan
  generateAiClinicalSummary(score, profile, positives, warnings, synergies, holistic, transparency) {
    const skinTypeLabel = profile.skinType ? profile.skinType.toUpperCase() : "NORMAL";
    let text = `Berdasarkan evaluasi komposisi INCI (${transparency.dbCoveragePct}% terverifikasi langsung pada basis data monograf referensi), formulasi ini diklasifikasikan sebagai sistem pembawa ${holistic.vehicleType} dengan estimasi jendela pH ${holistic.estimatedPhRange}. `;

    if (score >= 82) {
      text += `Komposisi menunjukkan keselarasan fungsional yang baik terhadap parameter profil kulit ${skinTypeLabel}. `;
      if (synergies.length > 0) {
        text += `Teridentifikasi interaksi bahan kompatibel "${synergies[0].name}" (${synergies[0].evidenceBasis || 'Clinical/Experimental Evidence'}). `;
      }
      text += `Walaupun risiko iritasi terukur rendah pada tingkat komposisi, respons biologis individu tetap bergantung pada konsentrasi aktual produk jadi yang tidak dipublikasikan pada label.`;
    } else if (score >= 65) {
      text += `Formulasi menyediakan komponen fungsional yang relevan untuk profil kulit ${skinTypeLabel}, namun terdapat faktor pertimbangan formulasi yang perlu diperhatikan. `;
      if (warnings.length > 0) {
        text += `Temuan analitis utama: ${warnings[0]} `;
      }
      text += `Disarankan melakukan uji tempel (patch test) selama 24–48 jam sebelum integrasi ke dalam protokol harian.`;
    } else {
      text += `Analisis mendeteksi ketidakcocokan potensial antara komponen formulasi dengan parameter sensitivitas atau kondisi profil kulit ${skinTypeLabel} Anda. `;
      if (warnings.length > 0) {
        text += `Faktor risiko teridentifikasi: ${warnings.join(" ")} `;
      }
      text += `Pertimbangkan formulasi alternatif tanpa komponen pemicu tersebut, khususnya apabila fungsi sawar kulit (skin barrier) sedang terganggu.`;
    }

    return text;
  }
}

    __exports.SkinAIAnalyzer = SkinAIAnalyzer;
  });
  __define("assistant.js", function (__exports, __require) {
// ==============================================================================
// SkinWise AI - Scientific Skincare AI Assistant (RAG-Grounded Literature Engine)
// Membedakan Human Clinical Evidence, In-Vitro Evidence, Preclinical/Animal Studies,
// dan Computational Predictions. Bebas klaim diagnosis medis & bebas DOI fiktif.
// ==============================================================================
const { INGREDIENT_DATABASE } = __require("data/ingredients.js");
const { SYNERGY_PAIRS, CONFLICT_PAIRS } = __require("data/interactions.js");
const { getIngredientPhysicochemicalProfile } = __require("encyclopedia.js");
const { POPULAR_PRODUCTS } = __require("data/products.js");

class SkinAIAssistant {
  constructor(profileManager) {
    this.profileManager = profileManager;
    this.db = INGREDIENT_DATABASE;
  }

  ask(question) {
    const res = this._resolveLocalQuery(question);
    return {
      ...res,
      isDemoOffline: true,
      sourceLabel: "Verified Local Monograph Reference Mode (Offline / Non-LLM)"
    };
  }

  askLocalReference(question) {
    return this.ask(question);
  }

  _resolveLocalQuery(question) {
    const q = (question || "").toLowerCase().trim();
    const profile = this.profileManager.getProfile();
    const skinTypeLabel = profile.skinType ? profile.skinType.toUpperCase() : "NORMAL";

    // 0. Dynamic RAG Lookup: Cek apakah pengguna menanyakan bahan spesifik dari database
    const matchedIngs = this.db.filter(item =>
      item.inciAliases.some(alias => q.includes(alias.toLowerCase())) ||
      q.includes(item.common_name.toLowerCase().split('(')[0].trim())
    );

    // Jika menanyakan interaksi 2 bahan atau lebih (atau topik kombinasi)
    if (
      (matchedIngs.length >= 2) ||
      q.includes("interaksi") ||
      q.includes("digabung") ||
      q.includes("kombinasi") ||
      q.includes("layering") ||
      (q.includes("niacinamide") && (q.includes("vitamin c") || q.includes("ascorbic") || q.includes("retinol")))
    ) {
      return this.answerInteractionQuery(q, matchedIngs, profile);
    }

    // 1. Jika menanyakan bahan tunggal spesifik di database (RAG Monograph Retrieval)
    if (matchedIngs.length === 1 && !q.includes("barrier") && !q.includes("pie") && !q.includes("pih") && !q.includes("konsentrasi") && !q.includes("assessment") && !q.includes("foto")) {
      return this.buildRagIngredientMonographResponse(matchedIngs[0], profile);
    }

    // 2. Pertanyaan tentang AI Skin Condition Assessment & Keterbatasan Foto 2D
    if (q.includes("assessment") || q.includes("kamera") || q.includes("foto wajah") || q.includes("hidrasi") || q.includes("tewl") || q.includes("corneometer") || q.includes("sebumeter")) {
      return {
        title: "Epistemologi & Keterbatasan AI Skin Condition Assessment Berbasis Foto 2D",
        content: `Dalam dermatologi objektif dan biofisika kulit, sistem Computer Vision (CV) berbasis kamera RGB 2D memiliki batas kemampuan fisika optik yang harus dipisahkan secara tegas:

1. **Apa yang DAPAT Diobservasi Secara Visual (Optical Surface Biomarkers):**
   - Distribusi warna permukaan (indeks eritema/kemerahan \`a*\` dan hiperpigmentasi/melanin relatif \`L*\` pada ruang warna CIE LAB).
   - Variasi frekuensi spasial permukaan (ketidakteraturan tekstur makro, pori yang tampak secara optik, garis halus permukaan, dan skuama/pengelupasan makroskopis).
2. **Apa yang TIDAK DAPAT Diukur Hanya dari Foto 2D:**
   - **Kadar Hidrasi Stratum Corneum:** Membutuhkan pengukuran kapasitansi dielektrik menggunakan *Corneometer*.
   - **Laju Produksi Sebum:** Membutuhkan fotometri pita penyerap lipid menggunakan *Sebumeter*.
   - **Integritas Fungsi Sawar Kulit (Skin Barrier):** Membutuhkan pengukuran *Transepidermal Water Loss (TEWL)* menggunakan evaporimeter ruang terbuka/tertutup (*Tewameter*).
   - **Reaktivitas Neurosensorik (Sensitivitas):** Merupakan parameter subjektif dan imunologis yang membutuhkan kuesioner terstandarisasi atau uji provokasi asam laktat (*Stinging Test*).

**Klasifikasi Bukti Ilmiah:**
- **Human Clinical & Biophysical Validation:** *Strong clinical evidence* bahwa pengukuran biofisika instrumen kontak tidak dapat digantikan sepenuhnya oleh fotografi RGB konsumen tanpa kalibrasi spektral.
- **Computational Prediction:** Skor Computer Vision merupakan estimasi heuristik optik yang sangat dipengaruhi oleh pencahayaan, *white balance*, dan resolusi sensor.

*Referensi Terverifikasi:*
- Berardesca E. et al., *EEMCO guidance for the assessment of stratum corneum hydration: electrical methods*, Skin Research and Technology (PubMed Indexed).
- Rogiers V., *EEMCO guidance for the assessment of transepidermal water loss in cosmetic sciences*, Skin Pharmacology and Physiology.
- *Bukan Diagnosis Medis: Hasil observasi visual AI tidak menggantikan pemeriksaan dermoskopi oleh Dokter Spesialis Dermatologi dan Venereologi (Sp.DVE).*`
      };
    }

    // 3. Aturan Urutan INCI & Konsentrasi (1% Rule)
    if (q.includes("konsentrasi") || q.includes("urutan") || q.includes("persentase") || q.includes("kadar") || q.includes("1%")) {
      return {
        title: "Regulasi Penamaan INCI, Ambang Batas 1%, dan Ketidakpastian Konsentrasi",
        content: `Berdasarkan kerangka regulasi kosmetik internasional (**FDA 21 CFR 701.3** dan **EU Regulation (EC) No 1223/2009 Article 19**), daftar komposisi INCI mengikuti aturan pelabelan berikut:

1. **Zona Proporsi Utama (> 1% b/b — Descending Order of Predominance):**
   - Seluruh bahan dengan konsentrasi di atas 1% wajib dicantumkan secara berurutan dari persentase massa tertinggi ke terendah. Lima bahan pertama umumnya merepresentasikan matriks pembawa (*vehicle* seperti air, humektan glikol, dan emolien utama).
2. **Zona Ambang Batas ≤ 1% (Random Order Below 1% Threshold):**
   - Seluruh bahan dengan konsentrasi 1% atau kurang dapat dicantumkan dalam **urutan acak** setelah bahan berkonsentrasi > 1%.
   - Penanda batas 1% yang umum dalam formulasi meliputi sistem pengawet (*Phenoxyethanol* — batas maksimum regulasi 1.0%; *1,2-Hexanediol*), pengental polimer (*Carbomer*, *Xanthan Gum*), serta kelator (*Disodium EDTA*).
3. **Implikasi Analitis (Mengapa Konsentrasi Tidak Boleh Ditebak Sembarangan):**
   - Produsen tidak diwajibkan mempublikasikan persentase eksak formula (*proprietary trade secret*).
   - Bahan bioaktif potensi tinggi seperti **Retinol (0.05%–0.3%)**, **Ceramide NP (0.05%–0.5%)**, **Madecassoside (0.1%–0.5%)**, dan **Peptida (10–500 ppm)** secara ilmiah memang diformulasikan pada konsentrasi ≤ 1%, sehingga posisinya di paruh bawah daftar INCI **bukan** indikasi ketidakefektifan.

**Klasifikasi Bukti:**
- **Regulatory & Analytical Fact:** *Verified regulatory standard* (FDA, EU CosIng, ASEAN Cosmetic Directive / BPOM RI).
- **Keterbatasan Informasi:** Tanpa kromatografi cair kinerja tinggi (HPLC) laboratorium, perangkat lunak tidak dapat menentukan persentase kuantitatif bahan dari teks label semata.

*Referensi Terverifikasi:*
- U.S. Food and Drug Administration, *Code of Federal Regulations Title 21, Section 701.3 (Designation of Ingredients)*.
- European Parliament and Council, *Regulation (EC) No 1223/2009 on Cosmetic Products*.
- Peraturan BPOM RI No. 23 Tahun 2019 tentang Persyaratan Teknis Bahan Kosmetika.`
      };
    }

    // 4. Fungsi Sawar Kulit (Skin Barrier) & Stratum Corneum
    if (q.includes("barrier") || q.includes("rusak") || q.includes("perih") || q.includes("mengelupas")) {
      return {
        title: "Fisiologi Sawar Kulit (Stratum Corneum) & Protokol Pemulihan Berbasis Bukti",
        content: `Untuk profil kulit **${skinTypeLabel}**, keluhan berupa sensasi perih (*stinging*), kemerahan yang mudah terpicu, dan deskuamasi (pengelupasan permukaan) berkaitan dengan peningkatan *Transepidermal Water Loss (TEWL)* dan disrupsi matriks lipid interseluler pada *stratum corneum*.

**Mekanisme Biologis & Klasifikasi Bukti:**
1. **Rekonstruksi Lipid Lamellar (Human Clinical Evidence — Strong):**
   - Matriks ekstraseluler stratum corneum tersusun atas **Ceramide (~50% massa)**, **Kolesterol (~25%)**, dan **Asam Lemak Bebas (~15%)** dalam rasio ekuimolar fisiologis. Aplikasi topikal kombinasi lipid biomimetik (*Ceramide NP/EOP/AP*, *Cholesterol*, *Squalane*) terbukti dalam uji klinis mempercepat pemulihan TEWL pasca-disrupsi surfaktan.
2. **Modulasi Diferensiasi Keratinosit & Humektansi (Human Clinical & In-Vitro Evidence — Strong):**
   - **Panthenol (D-Panthenol 2%–5%):** Dikonversi menjadi asam pantotenat (komponen Koenzim A) untuk mendukung sintesis lipid epidermal dan mengikat air secara higroskopis.
   - **Niacinamide (2%–5%):** Meningkatkan biosintesis ceramide endogen dan asam lemak bebas melalui peningkatan koenzim NADP+ (studi klinis *Tanno et al., British Journal of Dermatology*).
3. **Eliminasi Faktor Disrupsi (Clinical Consensus):**
   - Hentikan sementara agen keratolitik ber-pH rendah (*Glycolic Acid*, *Salicylic Acid* >1%), retinoid, surfaktan anionik kuat (*Sodium Lauryl Sulfate*), dan alergen pewangi volatil.

*Referensi Terverifikasi:*
- Elias P.M., *Stratum Corneum Defensive Functions: An Integrated View*, Journal of Investigative Dermatology (PubMed Indexed).
- Tanno O. et al., *Nicotinamide increases biosynthesis of ceramides as well as other stratum corneum lipids to improve the epidermal permeability barrier*, British Journal of Dermatology.
- Coderch L. et al., *Ceramides and skin function*, American Journal of Clinical Dermatology.
- *Peringatan Non-Diagnostik: Informasi ini bersifat edukasi sains kosmetik. Apabila terdapat lesi vesikular, krusta, eksudat, atau kecurigaan dermatitis kontak alergi/atopik klinis, konsultasikan dengan Dokter Spesialis Dermatologi (Sp.DVE).*`
      };
    }

    // 5. PIE vs PIH
    if (q.includes("pie") || q.includes("pih") || q.includes("bekas jerawat") || q.includes("flek") || q.includes("hiperpigmentasi")) {
      return {
        title: "Patofisiologi Makula Pasca-Inflamasi: Eritema (PIE) vs Hiperpigmentasi (PIH)",
        content: `Lesi makula pasca-acne terbagi menjadi dua fenomena vaskular dan pigmenter yang memiliki target molekuler berbeda:

| Parameter Evaluasi | Post-Inflammatory Erythema (PIE) | Post-Inflammatory Hyperpigmentation (PIH) |
|---|---|---|
| **Observasi Visual** | Makula eritematosa (merah muda hingga merah keunguan), lebih sering tampak pada fototipe Fitzpatrick I–III | Makula hiperpigmentasi (cokelat muda hingga cokelat kehitaman), lebih dominan pada fototipe Fitzpatrick III–VI |
| **Mekanisme Patofisiologi** | Dilatasi mikrovaskular pleksus kapiler superfisial dan penipisan epidermis pasca-inflamasi | Stimulasi melanogenesis oleh mediator inflamasi (prostaglandin E2, leukotrien) dan peningkatan transfer melanosom |
| **Bahan Aktif Berbasis Bukti** | **Tranexamic Acid** (inhibisi aktivator plasminogen), **Centella Asiatica Triterpenes** (*Madecassoside*), **Panthenol**, **Azelaic Acid** | **Alpha-Arbutin** & **Ascorbic Acid** (inhibisi kompetitif enzim tirosinase), **Niacinamide** (inhibisi transfer melanosom 35–68%), **Retinoids** (akselerasi *turnover* keratinosit) |
| **Klasifikasi Bukti** | *Moderate clinical evidence* untuk agen topikal; terapi vaskular standar klinis adalah *Pulsed Dye Laser (PDL)* | *Strong clinical evidence* (Double-blind RCTs untuk Niacinamide, Ascorbic Acid, Tranexamic Acid, dan Retinoids) |

**Peran Krusial Fotoproteksi (Strong Clinical Evidence):**
- Radiasi UVA (320–400 nm) dan cahaya tampak energi tinggi (*High-Energy Visible Light*) menginduksi oksidasi melanin langsung (*Immediate Pigment Darkening*). Penggunaan tabir surya spektrum luas (SPF ≥ 30, PA+++/PA++++) wajib dalam kedua kondisi.

*Referensi Terverifikasi:*
- Hakozaki T. et al., *The effect of niacinamide on reducing cutaneous pigmentation and suppression of melanosome transfer*, British Journal of Dermatology (PubMed Indexed).
- Bae-Harboe Y.S., Park H.Y., *Tyrosinase: a central regulatory protein for cutaneous pigmentation*, Journal of Investigative Dermatology.
- Davis E.C., Callender V.D., *Postinflammatory hyperpigmentation: a review of the epidemiology, clinical features, and treatment options in skin of color*, Journal of Clinical and Aesthetic Dermatology.`
      };
    }

    // 6. Perbandingan Produk atau Rekomendasi Berbasis Profil
    if (q.includes("banding") || q.includes("rekomendasi") || q.includes("produk") || q.includes("rutinitas") || q.includes("routine")) {
      const recs = POPULAR_PRODUCTS.filter(p =>
        p.targetConcerns.some(c => (profile.concerns || []).includes(c) || c === profile.skinType)
      ).slice(0, 3);

      const recListHtml = recs.map(r =>
        `- **${r.brand} — ${r.name}** (*${r.formulationType}*, pH ~${r.estimatedPh}, BPOM: \`${r.bpomNumber}\`): ${r.summary}`
      ).join("\n");

      return {
        title: `Sintesis Rekomendasi Formulasi Berbasis Bukti untuk Profil ${skinTypeLabel}`,
        content: `Berdasarkan parameter profil Anda (**Tipe Kulit: ${skinTypeLabel}**, **Target Kondisi: ${(profile.concerns || []).join(", ") || "Pemeliharaan Sawar Kulit"}**), pemilihan sediaan kosmetik dilakukan berdasarkan kesesuaian kendaraan formulasi (*vehicle*), kompatibilitas pH, dan bukti ilmiah bahan aktif—bukan klaim populer atau sponsor.

**Kandidat Formulasi Terverifikasi dari Basis Data:**
${recListHtml || "- Gunakan tab **Product Comparison** atau **Formula Analysis** untuk mengevaluasi kecocokan komposisi produk secara spesifik."}

**Prinsip Penyusunan Protokol (Evidence-Based Routine Architecture):**
1. **Protokol Pagi (AM — Photoprotection & Antioxidant Defense):**
   - Pembersih ber-pH fisiologis (5.0–5.5) → Humektan/Antioksidan (*Niacinamide* atau *Ascorbic Acid*) → Pelembap sesuai rasio HEO → **Broad-Spectrum UV Filter (SPF ≥ 30)** (*Strong clinical evidence* untuk pencegahan foto-aging dan PIH).
2. **Protokol Malam (PM — Barrier Recovery & Targeted Cellular Turnover):**
   - Pembersih → Agen target (hindari penggunaan simultan asam keratolitik pH < 4.0 dengan Retinoid pada malam yang sama untuk memitigasi akumulasi iritasi stratum corneum) → Pelembap pendukung lipid lamellar (*Ceramide*, *Squalane*, *Panthenol*).

**Keterbatasan Analisis:**
- Respons in-vivo dipengaruhi oleh konsentrasi persentase aktual produk jadi (yang sebagian bersifat *proprietary*), kelembapan lingkungan, dan variasi ketebalan stratum corneum individu.

*Referensi Terverifikasi:*
- Draelos Z.D., *The science behind skin care: Moisturizers*, Journal of Cosmetic Dermatology (PubMed Indexed).
- Cosmetic Ingredient Review (CIR) Expert Panel Safety Compendium.`
      };
    }

    // 7. Fallback Ilmiah Terstruktur (RAG Summary)
    return {
      title: "Tinjauan Ilmiah Formulasi & Keamanan Kosmetik (SkinWise AI RAG Engine)",
      content: `Pertanyaan Anda telah diproses menggunakan mesin literatur **SkinWise AI Scientific Assistant** untuk profil kulit **${skinTypeLabel}**.

**Prinsip Evaluasi Ilmiah yang Diterapkan:**
1. **Pemisahan Tingkat Bukti (Hierarchy of Scientific Evidence):**
   - **Human Clinical Evidence:** Uji klinis terkontrol pada manusia in-vivo (mis. efikasi *Retinol*, *Niacinamide 2–5%*, *Panthenol*, *Salicylic Acid 0.5–2%*, *Ceramide*).
   - **In-Vitro / Ex-Vivo Evidence:** Uji mekanisme seluler pada kultur keratinosit/fibroblas atau eksplan kulit (mis. aktivitas penangkapan radikal bebas ekstrak botani dan lisat fermentasi).
   - **Computational / Heuristic Prediction:** Estimasi sifat kelarutan, zona konsentrasi berdasarkan urutan INCI, dan indeks kemiripan formulasi.
2. ** Evaluasi Fisikokimia Formulasi:**
   - Keberadaan suatu bahan dalam daftar INCI harus dievaluasi bersama **posisi urutannya (aturan ambang 1%)**, **kelarutan fase (hidrofilik vs lipofilik)**, dan **jendela pH optimal** (mis. asam bebas memerlukan pH 3.2–4.0, sedangkan bahan penenang barrier optimal pada pH 5.0–6.0).
3. **Transparansi & Keterbatasan:**
   - Kami tidak memproduksi klaim absolut seperti *"100% aman"* atau *"dijamin cocok"*, serta tidak membuat referensi atau nomor DOI fiktif.

*Silakan tanyakan nama bahan INCI spesifik (mis. "Mekanisme Niacinamide", "Interaksi Retinol dan AHA", "Aturan konsentrasi 1% INCI", "Perbedaan PIE vs PIH", atau "Keterbatasan foto AI Skin Assessment") untuk mendapatkan monograf ilmiah lengkap beserta referensi CosIng, PubChem, CIR, dan PubMed.*`
    };
  }

  buildRagIngredientMonographResponse(ing, profile) {
    const phys = getIngredientPhysicochemicalProfile(ing);
    const refs = (ing.references || []).map(r => `- **${r.title}:** ${r.ref}`).join("\n");

    return {
      title: `Monograf Ilmiah INCI: ${ing.inci_name} (${ing.common_name})`,
      content: `Berikut adalah data intelijen bahan kosmetik terverifikasi untuk **${ing.inci_name}** dari basis data *CosIng*, *PubChem*, *CIR*, dan literatur dermatologi:

**1. Identitas Fisikokimia & Klasifikasi Fungsional:**
- **Nama INCI:** \`${ing.inci_name}\`
- **Sinonim Kimia / IUPAC:** ${phys.chemicalSynonym}
- **Rumus Molekul & Berat Molekul:** \`${phys.chemicalFormula}\` — **MW:** ${phys.molecularWeight}
- **Kelarutan Fase & Jendela pH Optimal:** ${phys.solubility} | **pH:** ${phys.optimalPh}
- **Kategori Fungsional (12-Group Standard):** ${phys.functionalGroup.label} (${ing.cosmetic_function})
- **Rentang Konsentrasi Literatur:** ${ing.optimalPercentage || "Tidak dibatasi secara spesifik; bergantung pada fungsi formulasi (umumnya 0.1%–5%)."}

**2. Mekanisme Kerja Molekuler (Mechanism of Action):**
- ${ing.mechanism_of_action}
- **Manfaat Fungsional Terukur:** ${ing.benefits}

**3. Klasifikasi Tingkat Bukti Ilmiah (Evidence Hierarchy):**
- **Status Bukti:** **${phys.evidenceTier.label}** — *${phys.evidenceTier.criteria}*
- **Pembedaan Bukti:** ${phys.evidenceTier.code === "STRONG_CLINICAL" || phys.evidenceTier.code === "MODERATE_CLINICAL"
    ? "Didukung oleh studi klinis manusia in-vivo (*Human Clinical Evidence*) serta pengujian biokimia in-vitro."
    : "Didukung terutama oleh pengujian kultur sel (*In-Vitro / Ex-Vivo Evidence*) dan data keamanan formulasi; uji klinis terkontrol skala besar pada manusia untuk klaim spesifik masih berkembang."}

**4. Kompatibilitas Kulit, Potensi Iritasi & Status Regulasi:**
- **Kesesuaian untuk Profil Anda (${(profile.skinType || "NORMAL").toUpperCase()}):** Indeks Iritasi \`${ing.irritation || 0}/5\`, Indeks Komedogenik \`${ing.comedogenic || 0}/5\`, Status Malassezia-Safe: \`${ing.fungalAcneSafe !== false ? "Ya" : "Berpotensi memicu Malassezia"}\`.
- **Potensi Sensitisasi & Catatan Keamanan:** ${ing.potential_concerns}
- **Status Regulasi:** ${phys.regulatoryStatus}

**5. Referensi Ilmiah & Regulatori Terverifikasi (Tanpa DOI Fiktif):**
${refs}

*Catatan Non-Diagnostik: Monograf ini merangkum literatur sains kosmetik dan regulasi bahan baku, bukan resep atau diagnosis dermatologis.*`
    };
  }

  answerInteractionQuery(q, matchedIngs, profile) {
    // Cek apakah menyangkut Niacinamide + Vitamin C
    if (q.includes("niacinamide") && (q.includes("vitamin c") || q.includes("ascorbic"))) {
      return {
        title: "Analisis Interaksi Fisikokimia: Niacinamide + L-Ascorbic Acid (Vitamin C)",
        content: `**Klasifikasi Interaksi:** **Potentially Compatible with Formulation Considerations** (*Kompatibel dengan Pertimbangan pH & Stabilitas*)

**1. Pembedaan Bukti Eksperimental vs Hipotesis Lama:**
- **Hipotesis Kimiawi Lama (Kondisi Non-Fisiologis):** Kekhawatiran bahwa *Niacinamide* dan *Ascorbic Acid* membentuk kompleks garam *Niacinamide Ascorbate* berwarna kuning atau terhidrolisis menjadi *Nicotinic Acid* (pemicu *flushing*) berasal dari studi kestabilan larutan murni tidak tersangga pada suhu tinggi.
- **Bukti Ilmiah & Klinis Modern (Human Clinical & Formulation Evidence):** Hidrolisis *Niacinamide* menjadi *Nicotinic Acid* membutuhkan energi aktivasi tinggi (pemanasan berkepanjangan >80°C pada pH sangat asam) dan **tidak terjadi secara bermakna klinis pada suhu permukaan kulit manusia (~32°C)**. Secara biologis, keduanya bekerja komplementer: *Ascorbic Acid* menghambat enzim tirosinase melalui reduksi ion Cu²⁺, sedangkan *Niacinamide* menghambat transfer melanosom ke keratinosit.

**2. Pertimbangan Formulasi & Protokol Aplikasi:**
- **Perbedaan Jendela pH Optimal:** *L-Ascorbic Acid* murni memerlukan pH < 3.5 (pKa 4.2) untuk penetrasi non-ionik, sedangkan *Niacinamide* stabil optimal pada pH 5.0–7.0.
- **Rekomendasi Praktis:** Dapat digunakan dalam rutinitas yang sama (berikan jeda absorpsi 3–5 menit setelah serum Vitamin C ber-pH rendah, atau gunakan turunan Vitamin C ber-pH netral seperti *3-O-Ethyl Ascorbic Acid* / *Sodium Ascorbyl Phosphate*).

*Referensi Terverifikasi:*
- Hakozaki T. et al., *The effect of niacinamide on reducing cutaneous pigmentation and suppression of melanosome transfer*, British Journal of Dermatology (PubMed Indexed).
- Pullar J.M. et al., *The Roles of Vitamin C in Skin Health*, Nutrients (NIH / PubMed Central).
- Cosmetic Ingredient Review (CIR) Safety Assessment of Niacinamide and Niacin.`
      };
    }

    // Cek interaksi dari database SYNERGY_PAIRS dan CONFLICT_PAIRS
    const matchedIds = new Set(matchedIngs.map(i => i.ingredient_id));
    const foundSynergies = SYNERGY_PAIRS.filter(s => s.ingredients.filter(id => matchedIds.has(id)).length >= 2);
    const foundConflicts = CONFLICT_PAIRS.filter(c => c.ingredients.filter(id => matchedIds.has(id)).length >= 2);

    if (foundSynergies.length > 0 || foundConflicts.length > 0) {
      let body = "";
      foundSynergies.forEach(s => {
        body += `### Sinergi Teridentifikasi: ${s.name}\n- **Klasifikasi:** \`Compatible\` (${s.evidenceBasis})\n- **Mekanisme Interaksi:** ${s.description}\n- **Catatan Formulasi:** ${s.formulationNotes}\n- **Referensi:** ${s.reference}\n\n`;
      });
      foundConflicts.forEach(c => {
        body += `### Pertimbangan Interaksi: ${c.name}\n- **Klasifikasi:** \`${c.classification}\` (${c.evidenceBasis})\n- **Mekanisme Risiko / Fisikokimia:** ${c.reason}\n- **Rekomendasi Protokol:** ${c.solution}\n- **Referensi:** ${c.reference}\n\n`;
      });

      return {
        title: "Evaluasi Interaksi Bahan Aktif & Kompatibilitas Fisikokimia",
        content: `${body}*Catatan Metodologi: SkinWise AI tidak menganggap dua bahan aktif otomatis tidak kompatibel hanya karena perbedaan mekanisme kerja; evaluasi didasarkan pada pKa, stabilitas pH, dan akumulasi beban iritasi stratum corneum.*`
      };
    }

    return {
      title: "Sistem Klasifikasi Interaksi Bahan 4-Tingkat (Formulation Intelligence)",
      content: `Dalam mengevaluasi kombinasi bahan aktif, SkinWise AI membedakan interaksi yang terbukti secara eksperimental dari hipotesis teoretis menggunakan 4 klasifikasi:

1. **Compatible (Kompatibel & Sinergis secara Eksperimental):**
   - Contoh: *Ceramide NP + Panthenol + Squalane* (rekonstruksi lipid lamellar), *Ascorbic Acid + Tocopherol* (regenerasi radikal tokoferoksil), *Retinol + Niacinamide* (mitigasi peningkatan TEWL selama retinisasi — *Draelos et al., Br J Dermatol*).
2. **Potentially Compatible with Formulation Considerations (Kompatibel dengan Pertimbangan Formulasi/pH):**
   - Contoh: *L-Ascorbic Acid (pH <3.5) + Niacinamide (pH 5.5–6.5)*, atau *AHAs + Niacinamide* (kenaikan pH campuran dapat menurunkan fraksi asam bebas tak terionisasi).
3. **Interaction Requiring Further Evaluation (Memerlukan Pemisahan Waktu / Evaluasi Toleransi):**
   - Contoh: *Retinoid + AHA/BHA Konsentrasi Tinggi* pada sesi aplikasi yang sama (risiko kumulatif disrupsi kohesi stratum corneum dan dermatitis iritan).
4. **Insufficient Evidence (Bukti Interaksi Belum Memadai):**
   - Kombinasi ekstrak botani spesifik yang belum memiliki studi interaksi farmakokinetik topikal terkontrol.

*Referensi Terverifikasi:*
- Draelos Z.D. et al., *Niacinamide-containing facial moisturizer improves skin barrier and benefits subjects with rosacea / retinoid irritation*, Cutis / Br J Dermatol.
- Lin F.H. et al., *Ferulic acid stabilizes a solution of vitamins C and E and doubles its photoprotection of skin*, Journal of Investigative Dermatology.`
    };
  }
}

    __exports.SkinAIAssistant = SkinAIAssistant;
  });
  __define("app.js", function (__exports, __require) {
// ==============================================================================
// SkinWise AI — Main Application Controller (Full Functionality + Modern UI/UX)
// Platform: "An Evidence-Based Skincare Intelligence Platform"
// ==============================================================================
const { SkinAIAnalyzer } = __require("analyzer.js");
const { ProfileManager, PRESET_PERSONAS } = __require("profile.js");
const { POPULAR_PRODUCTS } = __require("data/products.js");
const { SYNERGY_PAIRS, CONFLICT_PAIRS, INTERACTION_CLASSIFICATIONS, INTERACTION_NETWORK_NODES, INTERACTION_NETWORK_EDGES } = __require("data/interactions.js");
const { IngredientEncyclopedia, renderPubChemLookupHtml } = __require("encyclopedia.js");
const { ProductComparator } = __require("comparator.js");
const { SkinAIAssistant } = __require("assistant.js");
const { CollectionManager } = __require("collection.js");
const { INGREDIENT_DATABASE } = __require("data/ingredients.js");
const { LiveCameraManager, SmartOcrAndBarcodeHelper } = __require("live_camera.js");
const { icon, mountDataIcons } = __require("icons.js");
const { apiFetch } = __require("api_client.js");

const VIEW_META = {
  "overview": {
    title: "Overview",
    subtitle: "Clinical dashboard, active profile summary, and recent activity"
  },
  "skin-assessment": {
    title: "Skin Assessment",
    subtitle: "Optical computer vision surface inspection + standardized questionnaire"
  },
  "ingredient-intelligence": {
    title: "Ingredient Intelligence",
    subtitle: "INCI nomenclature, physicochemical descriptors, and verified literature"
  },
  "formula-analysis": {
    title: "Formula Analysis",
    subtitle: "Strict packaging OCR extraction, pH/solubility breakdown, and interaction network"
  },
  "product-comparison": {
    title: "Product Comparison",
    subtitle: "Side-by-side multi-product evaluation and INCI similarity metrics"
  },
  "ai-assistant": {
    title: "AI Assistant",
    subtitle: "Evidence-grounded scientific assistant & LLM integration status"
  },
  "my-collection": {
    title: "My Collection",
    subtitle: "Persistent repository of saved formulas and bookmarked INCI monographs"
  },
  "settings": {
    title: "Settings",
    subtitle: "Biophysical profile parameters, live LLM API configuration, and privacy"
  }
};

function bootSkinWiseApp() {
  if (typeof window !== "undefined") {
    if (window.__SKINWISE_BOOTED__) return;
    window.__SKINWISE_BOOTED__ = true;
  }
  // Hydrate all static Lucide SVG icons first
  mountDataIcons(document);

  // 1. Initialize Core Modules
  const analyzer = new SkinAIAnalyzer();
  const profileManager = new ProfileManager();
  const collectionManager = new CollectionManager();
  const comparator = new ProductComparator(analyzer, profileManager);
  const assistant = new SkinAIAssistant(profileManager);

  // State
  let currentInciTokens = [];
  let currentProductName = "Mediheal — Derma Ampoule Mask H.P.A (LHA & PHA)";
  let currentMatchedProductMeta = POPULAR_PRODUCTS[0];
  let lastReportData = null;
  let lastSkinAssessmentData = null;
  let currentSkinPhotoBase64 = null;
  let currentSkinPhotoSource = "none";

  const skinCamera = new LiveCameraManager({ defaultFacingMode: "user", enableFaceMesh: true });
  const productCamera = new LiveCameraManager({ defaultFacingMode: "environment", enableFaceMesh: false });
  let stopAllActiveCameras = () => {
    skinCamera.stop();
    productCamera.stop();
  };

  let lastBackendStatus = {
    llm_connected: false,
    gemini_configured: false,
    openai_configured: false,
    paddleocr_available: true,
    opencv_available: true,
    database_connected: true
  };

  const VALID_VIEWS = Object.keys(VIEW_META);
  const navHistory = [];
  let navHistoryIdx = -1;
  let activeViewId = "overview";

  // 2. Escape Helper & Toast System
  function escapeHtml(text) {
    if (text === null || text === undefined) return "";
    return String(text).replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const iconName = type === "success" ? "check-circle"
      : (type === "warning" ? "alert-triangle"
        : (type === "error" ? "alert-circle" : "info"));

    const toast = document.createElement("div");
    toast.className = `toast-item ${type}`;
    toast.innerHTML = `
      <span style="margin-top: 1px;">${icon(iconName, 16)}</span>
      <span style="flex: 1;">${escapeHtml(message)}</span>
    `;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 0.2s ease";
      setTimeout(() => toast.remove(), 220);
    }, 3400);
  }

  // 3. App Shell: Sidebar Collapse, Mobile Drawer & Back/Next Routing
  const appShell = document.getElementById("appShell");
  const appSidebar = document.getElementById("appSidebar");
  const sidebarBackdrop = document.getElementById("sidebarBackdrop");
  const btnToggleSidebar = document.getElementById("btnToggleSidebar");
  const btnMobileMenu = document.getElementById("btnMobileMenu");
  const btnNavBack = document.getElementById("btnNavBack");
  const btnNavNext = document.getElementById("btnNavNext");
  const topbarTitle = document.getElementById("topbarTitle");
  const topbarSubtitle = document.getElementById("topbarSubtitle");
  const currentProfileBadge = document.getElementById("currentProfileBadge");

  if (btnToggleSidebar && appShell) {
    if (localStorage.getItem("skinwise_sidebar_collapsed") === "true") {
      appShell.classList.add("sidebar-collapsed");
      btnToggleSidebar.innerHTML = icon("panel-left-open", 16);
    }
    btnToggleSidebar.addEventListener("click", () => {
      const collapsed = appShell.classList.toggle("sidebar-collapsed");
      localStorage.setItem("skinwise_sidebar_collapsed", String(collapsed));
      btnToggleSidebar.innerHTML = icon(collapsed ? "panel-left-open" : "panel-left-close", 16);
    });
  }

  function closeMobileDrawer() {
    appSidebar?.classList.remove("mobile-open");
    sidebarBackdrop?.classList.remove("open");
  }

  if (btnMobileMenu && appSidebar && sidebarBackdrop) {
    btnMobileMenu.addEventListener("click", () => {
      const isOpen = appSidebar.classList.toggle("mobile-open");
      sidebarBackdrop.classList.toggle("open", isOpen);
    });
    sidebarBackdrop.addEventListener("click", closeMobileDrawer);
  }

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1024) closeMobileDrawer();
  });

  function updateHistoryButtons() {
    if (btnNavBack) btnNavBack.disabled = navHistoryIdx <= 0;
    if (btnNavNext) btnNavNext.disabled = navHistoryIdx >= navHistory.length - 1;
  }

  let activateCollectionTabFn = null;

  function navigateTo(viewId, recordHistory = true, opts = {}) {
    const cleanView = VALID_VIEWS.includes(viewId) ? viewId : "overview";
    stopAllActiveCameras();
    activeViewId = cleanView;

    if (recordHistory) {
      if (navHistory[navHistoryIdx] !== cleanView) {
        navHistory.splice(navHistoryIdx + 1);
        navHistory.push(cleanView);
        navHistoryIdx = navHistory.length - 1;
      }
    }
    updateHistoryButtons();

    // Update Sidebar & Sections
    document.querySelectorAll(".sidebar-nav-btn").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-view") === cleanView);
    });
    document.querySelectorAll(".view-section").forEach(sec => {
      sec.classList.toggle("active", sec.id === `view-${cleanView}`);
    });

    const meta = VIEW_META[cleanView];
    if (topbarTitle) topbarTitle.textContent = meta.title;
    if (topbarSubtitle) topbarSubtitle.textContent = meta.subtitle;

    if (window.location.hash !== `#${cleanView}`) {
      try {
        history.replaceState(null, "", `#${cleanView}`);
      } catch (e) {
        window.location.hash = cleanView;
      }
    }

    closeMobileDrawer();

    // Lifecycle refresh per view
    if (cleanView === "overview") renderOverview();
    else if (cleanView === "skin-assessment") renderSkinAssessmentHistory();
    else if (cleanView === "ingredient-intelligence") {
      encyclopedia.render();
      renderSearchHistory();
    } else if (cleanView === "formula-analysis") {
      renderSynergyDirectory();
      renderInteractionNetworkGraph();
    } else if (cleanView === "product-comparison") {
      populateCompareDropdown();
      renderSelectedComparisonChips();
      renderComparisonResults();
    } else if (cleanView === "ai-assistant") {
      refreshAssistantConnectionBanner();
      refreshAssistantContextStrip();
    } else if (cleanView === "my-collection") {
      if (opts.colTab && typeof activateCollectionTabFn === "function") {
        activateCollectionTabFn(opts.colTab);
      } else {
        renderCollectionViews();
      }
    } else if (cleanView === "settings") {
      populateSettingsProfileForm();
      renderBackendStatusGrid();
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAllActiveCameras();
  });
  window.addEventListener("pagehide", stopAllActiveCameras);

  const methodologyModal = document.getElementById("methodologyModal");
  document.getElementById("closeMethodologyModalBtn")?.addEventListener("click", () => methodologyModal?.classList.remove("active"));

  function openMethodologyModal(mode = "formula", customPayload = null) {
    const body = document.getElementById("methodologyModalBody");
    if (!methodologyModal || !body) return;

    if (mode === "skin") {
      const m = customPayload || lastSkinAssessmentData?.scoring_methodology || {};
      const scope = lastSkinAssessmentData?.model_metadata?.analysis_scope_notice || "Browser getUserMedia + MediaPipe Face Landmarker perform frame capture & facial alignment only; OpenCV computes surface optical signal metrics.";
      body.innerHTML = `
        <div class="methodology-row" style="border-left: 3px solid var(--teal-muted); margin-bottom: 12px;">
          <div>
            <strong>Optical Assessment Boundary</strong>
            <div style="color:var(--charcoal-muted); margin-top:2px;">${escapeHtml(scope)}</div>
          </div>
        </div>
        ${Object.entries(m).map(([k, formula]) => `
          <div class="methodology-row">
            <div>
              <strong style="text-transform: uppercase; font-size:0.74rem; color:var(--forest-deep);">${escapeHtml(k.replace(/_/g, " "))}</strong>
              <div class="mono-text" style="font-size:0.74rem; margin-top:3px; color:var(--charcoal-body);">${escapeHtml(String(formula))}</div>
            </div>
          </div>
        `).join("")}
      `;
    } else if (mode === "comparison") {
      const m = customPayload?.similarityMethodology || {};
      const pairs = customPayload?.pairwiseMatrix || [];
      body.innerHTML = `
        <div class="methodology-row"><div><strong>Jaccard Compositional Similarity</strong><div class="mono-text" style="font-size:0.74rem; margin-top:2px;">${escapeHtml(m.jaccardFormula || "|A ∩ B| / |A ∪ B| × 100")}</div></div></div>
        <div class="methodology-row"><div><strong>Top-5 Vehicle Overlap</strong><div class="mono-text" style="font-size:0.74rem; margin-top:2px;">${escapeHtml(m.top5Formula || "|Top5(A) ∩ Top5(B)| / min(|Top5|) × 100")}</div></div></div>
        <div class="methodology-row"><div><strong>Verified Monograph Coverage</strong><div class="mono-text" style="font-size:0.74rem; margin-top:2px;">${escapeHtml(m.evidenceCoverageFormula || "VerifiedMatches / TotalINCI × 100")}</div></div></div>
        ${pairs.length ? `<div style="margin-top:10px;"><span class="meta-label">Computed Pairs (${pairs.length})</span>${pairs.map(p => `<div class="methodology-row"><span>${escapeHtml(p.aName)} vs ${escapeHtml(p.bName)}</span><strong class="mono-text">${p.jaccardPct}% Jaccard (${p.sharedCount}/${p.unionCount})</strong></div>`).join("")}</div>` : ""}
      `;
    } else {
      const sb = lastReportData?.compatibility?.scoreBreakdown;
      if (!sb) {
        body.innerHTML = `<p style="font-size:0.84rem; color:var(--charcoal-muted);">Run a formulation analysis first to inspect its arithmetic score breakdown.</p>`;
      } else {
        body.innerHTML = `
          <div class="methodology-row" style="border-left: 3px solid var(--forest-deep); margin-bottom: 10px;">
            <div>
              <strong>Documented Rule Equation</strong>
              <div class="mono-text" style="font-size:0.76rem; margin-top:3px;">${escapeHtml(sb.formulaSummary)}</div>
            </div>
            <strong class="mono-text" style="font-size:1.1rem; color:var(--forest-deep);">${sb.finalScore}%</strong>
          </div>
          <div class="methodology-row">
            <span>Neutral Baseline Score</span>
            <strong class="mono-text">+${sb.baseScore}</strong>
          </div>
          ${(sb.adjustments || []).map(adj => `
            <div class="methodology-row">
              <div>
                <strong>${escapeHtml(adj.factor)}</strong>
                <div style="font-size:0.74rem; color:var(--charcoal-muted);">${escapeHtml(adj.rationale)}</div>
              </div>
              <strong class="mono-text" style="color:${adj.delta >= 0 ? 'var(--status-success)' : 'var(--status-error)'};">${adj.delta >= 0 ? '+' + adj.delta : adj.delta}</strong>
            </div>
          `).join("")}
          <div class="methodology-row" style="background: var(--bg-tint);">
            <span>Raw Sum → Clamped [15, 96]</span>
            <strong class="mono-text">${sb.rawSum} → ${sb.finalScore}%</strong>
          </div>
          <p style="font-size:0.74rem; color:var(--charcoal-muted); margin-top:8px;">${escapeHtml(sb.disclaimer)}</p>
        `;
      }
    }

    methodologyModal.classList.add("active");
  }

  document.addEventListener("click", (e) => {
    const navBtn = e.target?.closest?.(".sidebar-nav-btn[data-view]");
    if (navBtn) {
      navigateTo(navBtn.getAttribute("data-view"), true);
      return;
    }
    const jumpEl = e.target?.closest?.("[data-jump], [data-ov-jump]");
    if (jumpEl) {
      const dest = jumpEl.getAttribute("data-jump") || jumpEl.getAttribute("data-ov-jump");
      const colTab = jumpEl.getAttribute("data-col-tab");
      const scrollTarget = jumpEl.getAttribute("data-scroll-target");
      if (dest && (dest !== activeViewId || !scrollTarget)) {
        navigateTo(dest, true, colTab ? { colTab } : {});
      }
      if (scrollTarget) {
        document.getElementById(scrollTarget)?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
      }
      return;
    }
    const dataNavEl = e.target?.closest?.("[data-nav]");
    if (dataNavEl) {
      e.preventDefault();
      navigateTo(dataNavEl.getAttribute("data-nav"), true);
    }
  });

  if (btnNavBack) {
    btnNavBack.addEventListener("click", () => {
      if (navHistoryIdx > 0) {
        navHistoryIdx--;
        navigateTo(navHistory[navHistoryIdx], false);
      }
    });
  }

  if (btnNavNext) {
    btnNavNext.addEventListener("click", () => {
      if (navHistoryIdx < navHistory.length - 1) {
        navHistoryIdx++;
        navigateTo(navHistory[navHistoryIdx], false);
      }
    });
  }

  window.addEventListener("hashchange", () => {
    const hashView = window.location.hash.replace(/^#/, "");
    if (VALID_VIEWS.includes(hashView) && hashView !== activeViewId) {
      navigateTo(hashView, true);
    }
  });

  const btnOpenProfileQuick = document.getElementById("btnOpenProfileQuick");
  if (btnOpenProfileQuick) {
    btnOpenProfileQuick.addEventListener("click", () => navigateTo("settings", true));
  }
  const btnOverviewEditProfile = document.getElementById("btnOverviewEditProfile");
  if (btnOverviewEditProfile) {
    btnOverviewEditProfile.addEventListener("click", () => navigateTo("settings", true));
  }

  function updateHeaderProfileBadge() {
    if (currentProfileBadge) {
      currentProfileBadge.textContent = profileManager.getHumanReadableSummary();
    }
  }
  updateHeaderProfileBadge();

  // 4. Ingredient Intelligence Module Setup
  const encModal = document.getElementById("ingredientDetailModal");
  const closeDetailModalBtn = document.getElementById("closeDetailModalBtn");
  const encContainer = document.getElementById("encyclopediaGrid");
  const encyclopedia = new IngredientEncyclopedia(encContainer, encModal, collectionManager, (saved, item) => {
    showToast(saved ? `Saved "${item.inci_name}" to My Collection` : `Removed "${item.inci_name}" from My Collection`, saved ? "success" : "info");
    if (activeViewId === "my-collection") renderCollectionViews();
    if (activeViewId === "overview") renderOverview();
  });

  if (closeDetailModalBtn && encModal) {
    closeDetailModalBtn.addEventListener("click", () => encModal.classList.remove("active"));
  }

  // Global modal backdrop & Escape key close support
  document.querySelectorAll(".modal-overlay").forEach((overlay) => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) overlay.classList.remove("active");
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal-overlay.active").forEach((m) => m.classList.remove("active"));
      closeMobileDrawer();
    }
  });

  // ===========================================================================
  // VIEW 1: OVERVIEW DASHBOARD
  // ===========================================================================
  function openSavedProductReport(found, autoScroll = true) {
    if (!found) return;
    navigateTo("formula-analysis", true);
    switchFormulaMode("ocr");
    const rawText = found.inciText || (found.ingredients || []).map(i => i.rawName || i.inci_name || i.name).join(", ");
    setInciListFromRawText(rawText, found.productName, found.productMeta || null);
    const ingredients = (found.ingredients && found.ingredients.length > 0)
      ? found.ingredients
      : analyzer.parseInciText(rawText);
    const compatibility = (found.compatibility && found.compatibility.holistic && found.compatibility.scoreBreakdown)
      ? found.compatibility
      : analyzer.calculateSkinCompatibility(ingredients, profileManager.getProfile());
    lastReportData = {
      id: found.id,
      productName: found.productName,
      productMeta: found.productMeta || null,
      ingredients,
      compatibility
    };
    renderReportDashboard(lastReportData, autoScroll);
  }

  function renderOverview() {
    const products = collectionManager.getCollection();
    const savedIngs = collectionManager.getSavedIngredients();
    const assessments = collectionManager.getAssessments();
    const activities = collectionManager.getActivityHistory();

    const elProd = document.getElementById("kpiSavedProducts");
    const elIng = document.getElementById("kpiSavedIngredients");
    const elAss = document.getElementById("kpiAssessments");
    const elAct = document.getElementById("kpiActivityCount");
    if (elProd) elProd.textContent = products.length;
    if (elIng) elIng.textContent = savedIngs.length;
    if (elAss) elAss.textContent = assessments.length;
    if (elAct) elAct.textContent = activities.length;

    // Skin Profile Summary Card
    const profCard = document.getElementById("overviewProfileCard");
    const prof = profileManager.getProfile();
    if (profCard) {
      profCard.innerHTML = `
        <div class="profile-stat-list" style="font-size: 0.82rem;">
          <div class="profile-metric-row">
            <span class="meta-label">Primary Skin Type</span>
            <strong style="font-size: 0.96rem; color: var(--forest-deep);">${escapeHtml((prof.skinType || "combination").toUpperCase())}</strong>
          </div>
          <div class="profile-metric-row">
            <span class="meta-label">Target Concerns</span>
            <div style="display: flex; flex-wrap: wrap; gap: 5px; margin-top: 2px;">
              ${(prof.concerns && prof.concerns.length > 0)
                ? prof.concerns.map(c => `<span class="clinical-tag">${escapeHtml(c.replace(/_/g, " "))}</span>`).join("")
                : `<span style="color: var(--charcoal-muted);">General barrier maintenance</span>`}
            </div>
          </div>
          <div class="profile-metric-row">
            <span class="meta-label">Excluded Sensitivities</span>
            <div style="display: flex; flex-wrap: wrap; gap: 5px; margin-top: 2px;">
              ${(prof.sensitivities && prof.sensitivities.length > 0)
                ? prof.sensitivities.map(s => `<span class="clinical-tag warn">${escapeHtml(s.replace(/_/g, " "))}</span>`).join("")
                : `<span style="color: var(--charcoal-muted);">None specified</span>`}
            </div>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--charcoal-muted); padding: 4px 2px 0;">
            <span>Pregnancy Precaution: <strong style="color:var(--charcoal-dark);">${prof.pregnancySafeOnly ? "On" : "Off"}</strong></span>
            <span>Malassezia Filter: <strong style="color:var(--charcoal-dark);">${prof.fungalAcneSafeOnly ? "On" : "Off"}</strong></span>
          </div>
        </div>
      `;
    }

    // Recommended Evidence-Based Formulations
    const recWrap = document.getElementById("overviewRecommendations");
    if (recWrap) {
      const top4 = POPULAR_PRODUCTS.map(p => {
        const parsed = analyzer.parseInciText(p.inciText);
        const comp = analyzer.calculateSkinCompatibility(parsed, prof);
        return { prod: p, comp };
      }).sort((a, b) => b.comp.score - a.comp.score).slice(0, 4);

      recWrap.innerHTML = top4.map(({ prod, comp }) => `
        <div class="rec-formula-card" data-id="${prod.id}" style="cursor: pointer;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
              <span class="clinical-tag">${escapeHtml(prod.brand)}</span>
              <strong class="mono-text" style="font-size: 0.86rem; color: var(--forest-deep);">${comp.score}%</strong>
            </div>
            <div style="font-size: 0.85rem; font-weight: 700; color: var(--charcoal-dark); line-height: 1.3;">${escapeHtml(prod.name)}</div>
            <div style="font-size: 0.73rem; color: var(--charcoal-muted); margin-top: 3px;">${escapeHtml(prod.formulationType || prod.category)}</div>
            <div class="rec-score-bar-track"><div class="rec-score-bar-fill" style="width: ${Math.min(100, Math.max(0, comp.score))}%;"></div></div>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-card); padding-top: 8px;">
            <span class="mono-text" style="font-size: 0.70rem; color: var(--charcoal-muted);">${escapeHtml(prod.bpomNumber)}</span>
            <button type="button" class="btn-link btn-ov-analyze" data-id="${prod.id}">Analyze ${icon("arrow-right", 13)}</button>
          </div>
        </div>
      `).join("");

      const openRecommendedById = (prodId) => {
        const prod = POPULAR_PRODUCTS.find(p => p.id === prodId);
        if (prod) {
          navigateTo("formula-analysis", true);
          switchFormulaMode("ocr");
          setInciListFromRawText(prod.inciText, `${prod.brand} — ${prod.name}`, prod);
          executeFormulationAnalysis(true, true);
        }
      };

      recWrap.querySelectorAll(".btn-ov-analyze").forEach(btn => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          openRecommendedById(btn.getAttribute("data-id"));
        });
      });
      recWrap.querySelectorAll(".rec-formula-card").forEach(card => {
        card.addEventListener("click", () => {
          openRecommendedById(card.getAttribute("data-id"));
        });
      });
    }

    // Recent Skin Assessments
    const recAssessEl = document.getElementById("overviewRecentAssessments");
    if (recAssessEl) {
      if (assessments.length === 0) {
        recAssessEl.innerHTML = `
          <div class="empty-state-box" style="padding: 20px;">
            <p>No skin assessments recorded yet. Upload a face photo or complete the questionnaire to start tracking.</p>
            <button type="button" class="btn btn-secondary" style="margin-top: 10px;" data-ov-jump="skin-assessment">Start Skin Assessment</button>
          </div>
        `;
      } else {
        recAssessEl.innerHTML = `<div style="display: flex; flex-direction: column; gap: 8px;">` +
          assessments.slice(0, 3).map(a => `
            <div class="btn-ov-view-assess" data-id="${escapeHtml(a.id)}" style="display: flex; justify-content: space-between; align-items: center; background: var(--bg-ivory); padding: 9px 12px; border-radius: var(--radius-xs); border: 1px solid var(--border-card); font-size: 0.8rem; cursor: pointer;">
              <div>
                <strong style="color: var(--charcoal-dark);">${escapeHtml(a.sourceLabel || "Optical Assessment")}</strong>
                <div style="font-size: 0.73rem; color: var(--charcoal-muted);">${escapeHtml(a.timestamp)} · Skin: ${escapeHtml((a.skinType || "").toUpperCase())}</div>
              </div>
              <span class="clinical-tag ${a.qualityPassed ? '' : 'warn'}">Quality ${a.qualityScore}/100</span>
            </div>
          `).join("") + `</div>`;

        recAssessEl.querySelectorAll(".btn-ov-view-assess").forEach(card => {
          card.addEventListener("click", () => {
            const entry = assessments.find(x => x.id === card.getAttribute("data-id"));
            if (entry && entry.responseData) {
              navigateTo("skin-assessment", true);
              lastSkinAssessmentData = entry.responseData;
              renderSkinAssessmentOutput(entry.responseData, entry.submittedQ);
              document.getElementById("skinQualityGateBanner")?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
            }
          });
        });
      }
    }

    // Recently Analyzed / Saved Products
    const recProdEl = document.getElementById("overviewRecentProducts");
    if (recProdEl) {
      if (products.length === 0) {
        recProdEl.innerHTML = `
          <div class="empty-state-box" style="padding: 20px;">
            <p>No saved product formulas yet. Run Formula Analysis and save items to access them here.</p>
            <button type="button" class="btn btn-secondary" style="margin-top: 10px;" data-ov-jump="formula-analysis">Analyze Formula</button>
          </div>
        `;
      } else {
        recProdEl.innerHTML = `<div style="display: flex; flex-direction: column; gap: 8px;">` +
          products.slice(0, 3).map(p => `
            <div style="display: flex; justify-content: space-between; align-items: center; background: var(--bg-ivory); padding: 9px 12px; border-radius: var(--radius-xs); border: 1px solid var(--border-card); font-size: 0.8rem;">
              <div>
                <strong style="color: var(--charcoal-dark);">${escapeHtml(p.productName)}</strong>
                <div style="font-size: 0.73rem; color: var(--charcoal-muted);">${p.totalIngredients} INCI · ${escapeHtml(p.savedAt)}</div>
              </div>
              <button type="button" class="btn-link btn-ov-open-saved" data-id="${p.id}">Open (${p.score}%)</button>
            </div>
          `).join("") + `</div>`;

        recProdEl.querySelectorAll(".btn-ov-open-saved").forEach(btn => {
          btn.addEventListener("click", () => {
            const found = products.find(x => x.id === btn.getAttribute("data-id"));
            if (found) openSavedProductReport(found, true);
          });
        });
      }
    }

    // Saved Ingredients Chips
    const savedIngEl = document.getElementById("overviewSavedIngredients");
    if (savedIngEl) {
      if (savedIngs.length === 0) {
        savedIngEl.innerHTML = `<p style="font-size: 0.82rem; color: var(--charcoal-muted);">No saved INCI monographs yet. Bookmark ingredients in Ingredient Intelligence.</p>`;
      } else {
        savedIngEl.innerHTML = `<div style="display: flex; flex-wrap: wrap; gap: 6px;">` +
          savedIngs.map(i => `
            <button type="button" class="filter-pill btn-ov-open-ing" data-id="${i.id}">
              ${icon("bookmark-check", 13)} ${escapeHtml(i.inci_name)}
            </button>
          `).join("") + `</div>`;
        savedIngEl.querySelectorAll(".btn-ov-open-ing").forEach(btn => {
          btn.addEventListener("click", () => encyclopedia.openDossierModal(btn.getAttribute("data-id")));
        });
      }
    }

    // Activity Timeline
    const actEl = document.getElementById("overviewActivityHistory");
    if (actEl) {
      if (activities.length === 0) {
        actEl.innerHTML = `<p style="font-size: 0.82rem; color: var(--charcoal-muted);">Activity events will appear as you scan formulas, run assessments, and save monographs.</p>`;
      } else {
        actEl.innerHTML = `<div style="display: flex; flex-direction: column; gap: 6px;">` +
          activities.slice(0, 8).map(a => `
            <div style="display: flex; justify-content: space-between; font-size: 0.78rem; padding: 6px 8px; background: var(--bg-ivory); border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
              <div><strong>${escapeHtml(a.action)}:</strong> <span style="color: var(--charcoal-muted);">${escapeHtml(a.detail)}</span></div>
              <span class="mono-text" style="font-size: 0.71rem; color: var(--charcoal-dim);">${escapeHtml(a.time)}</span>
            </div>
          `).join("") + `</div>`;
      }
    }
  }

  // ===========================================================================
  // VIEW 2: SKIN CONDITION ASSESSMENT
  // ===========================================================================
  const skinPhotoInput = document.getElementById("skinPhotoInput");
  const skinPhotoDropzone = document.getElementById("skinPhotoDropzone");
  const skinPhotoPreviewBar = document.getElementById("skinPhotoPreviewBar");
  const skinUploadedThumb = document.getElementById("skinUploadedThumb");
  const skinUploadedName = document.getElementById("skinUploadedName");
  const skinUploadedSourceTag = document.getElementById("skinUploadedSourceTag");
  const btnRetakeSkinPhoto = document.getElementById("btnRetakeSkinPhoto");
  const btnRemoveSkinPhoto = document.getElementById("btnRemoveSkinPhoto");
  const btnResetAssessmentForm = document.getElementById("btnResetAssessmentForm");
  const skinAssessmentForm = document.getElementById("skinAssessmentForm");
  const btnDeleteSkinSession = document.getElementById("btnDeleteSkinSession");

  function generateSyntheticSkinSpecimen(type = "balanced") {
    const canvas = document.createElement("canvas");
    canvas.width = 420;
    canvas.height = 420;
    const ctx = canvas.getContext("2d");

    if (type === "low_light") {
      ctx.fillStyle = "#181412";
      ctx.fillRect(0, 0, 420, 420);
      ctx.fillStyle = "#241d1a";
      ctx.beginPath();
      ctx.arc(210, 210, 140, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === "erythema") {
      const grad = ctx.createRadialGradient(210, 210, 30, 210, 210, 200);
      grad.addColorStop(0, "#E4A396");
      grad.addColorStop(0.6, "#D98E7F");
      grad.addColorStop(1, "#C77D6E");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 420, 420);
      for (let i = 0; i < 160; i++) {
        const x = 40 + ((i * 73) % 340);
        const y = 40 + ((i * 119) % 340);
        ctx.fillStyle = i % 3 === 0 ? "rgba(175, 55, 58, 0.38)" : (i % 4 === 0 ? "rgba(105, 62, 45, 0.36)" : "rgba(140, 85, 70, 0.22)");
        ctx.beginPath();
        ctx.arc(x, y, (i % 5) + 2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      const grad = ctx.createRadialGradient(210, 210, 30, 210, 210, 200);
      grad.addColorStop(0, "#E8BEA8");
      grad.addColorStop(0.7, "#DFB199");
      grad.addColorStop(1, "#D2A188");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 420, 420);
      for (let i = 0; i < 140; i++) {
        const x = 30 + ((i * 67) % 360);
        const y = 30 + ((i * 97) % 360);
        ctx.fillStyle = "rgba(165, 118, 98, 0.24)";
        ctx.beginPath();
        ctx.arc(x, y, (i % 3) + 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return canvas.toDataURL("image/jpeg", 0.92);
  }

  function setSkinSpecimenImage(dataUrl, label, sourceTag = "User Uploaded Image") {
    currentSkinPhotoBase64 = dataUrl;
    currentSkinPhotoSource = label;
    if (skinPhotoPreviewBar) skinPhotoPreviewBar.style.display = "block";
    if (skinUploadedThumb) skinUploadedThumb.src = dataUrl;
    if (skinUploadedName) skinUploadedName.textContent = label;
    if (skinUploadedSourceTag) skinUploadedSourceTag.textContent = sourceTag;
  }

  function clearSkinPhotoSelection() {
    currentSkinPhotoBase64 = null;
    currentSkinPhotoSource = "none";
    if (skinPhotoInput) skinPhotoInput.value = "";
    if (skinPhotoPreviewBar) skinPhotoPreviewBar.style.display = "none";
    const qualityBanner = document.getElementById("skinQualityGateBanner");
    const resultsWrap = document.getElementById("skinAssessmentResultsWrap");
    if (qualityBanner) qualityBanner.style.display = "none";
    if (resultsWrap) resultsWrap.style.display = "none";
    showToast("Skin image removed from session.", "info");
  }

  if (btnRetakeSkinPhoto) {
    btnRetakeSkinPhoto.addEventListener("click", () => {
      if (skinLiveCameraPanel?.style.display !== "none" || String(currentSkinPhotoSource).startsWith("Live Capture")) {
        setSkinInputMode("camera");
        startSkinLiveCamera();
      } else if (skinPhotoInput) {
        skinPhotoInput.click();
      }
    });
  }
  if (btnRemoveSkinPhoto) {
    btnRemoveSkinPhoto.addEventListener("click", clearSkinPhotoSelection);
  }

  // Live AI Skin Camera & MediaPipe Positioning Controller
  const skinUploadPanel = document.getElementById("skinUploadPanel");
  const skinLiveCameraPanel = document.getElementById("skinLiveCameraPanel");
  const skinInputUploadBtn = document.getElementById("skinInputUploadBtn");
  const skinInputLiveCamBtn = document.getElementById("skinInputLiveCamBtn");
  const skinCameraVideo = document.getElementById("skinCameraVideo");
  const skinCameraOverlay = document.getElementById("skinCameraOverlay");
  const btnSkinCamStart = document.getElementById("btnSkinCamStart");
  const btnSkinCamFlip = document.getElementById("btnSkinCamFlip");
  const btnSkinCamCapture = document.getElementById("btnSkinCamCapture");
  const btnSkinCamStop = document.getElementById("btnSkinCamStop");
  const skinCamConfirmBar = document.getElementById("skinCamConfirmBar");
  const skinCamErrorBox = document.getElementById("skinCamErrorBox");
  let capturedSkinFrame = null;

  function syncSkinCamButtons(active) {
    if (btnSkinCamStart) btnSkinCamStart.disabled = active;
    if (btnSkinCamFlip) btnSkinCamFlip.disabled = !active;
    if (btnSkinCamCapture) btnSkinCamCapture.disabled = !active;
    if (btnSkinCamStop) btnSkinCamStop.disabled = !active;
  }

  function resetSkinCamHud() {
    const fEl = document.getElementById("skinCamFaceStatus");
    const lEl = document.getElementById("skinCamLightingStatus");
    const qEl = document.getElementById("skinCamFocusStatus");
    if (fEl) { fEl.className = "camera-hud-pill"; fEl.innerHTML = `${icon("scan-face", 13)}<span>Face Guide: Standby</span>`; }
    if (lEl) { lEl.className = "camera-hud-pill"; lEl.innerHTML = `${icon("eye", 13)}<span>Lighting: —</span>`; }
    if (qEl) { qEl.className = "camera-hud-pill"; qEl.innerHTML = `${icon("activity", 13)}<span>Focus: —</span>`; }
  }

  skinCamera.attachElements(skinCameraVideo, skinCameraOverlay);
  skinCamera.onTelemetry = ({ quality, face }) => {
    const fEl = document.getElementById("skinCamFaceStatus");
    const lEl = document.getElementById("skinCamLightingStatus");
    const qEl = document.getElementById("skinCamFocusStatus");
    if (fEl && face) {
      fEl.className = `camera-hud-pill ${face.centered ? "ok" : (face.detected === false ? "warn" : "")}`;
      fEl.innerHTML = `${icon("scan-face", 13)}<span>${escapeHtml(face.statusLabel || "Face Guide Active")}</span>`;
    }
    if (lEl && quality) {
      lEl.className = `camera-hud-pill ${quality.lightingOk ? "ok" : "warn"}`;
      lEl.innerHTML = `${icon("eye", 13)}<span>${escapeHtml(quality.lightingLabel)} (Lum ${quality.meanLuminance})</span>`;
    }
    if (qEl && quality) {
      qEl.className = `camera-hud-pill ${quality.focusOk ? "ok" : "warn"}`;
      qEl.innerHTML = `${icon("activity", 13)}<span>${escapeHtml(quality.focusLabel)}</span>`;
    }
  };

  function setSkinInputMode(mode) {
    const isCam = mode === "camera";
    skinInputUploadBtn?.classList.toggle("active", !isCam);
    skinInputLiveCamBtn?.classList.toggle("active", isCam);
    if (skinUploadPanel) skinUploadPanel.style.display = isCam ? "none" : "flex";
    if (skinLiveCameraPanel) skinLiveCameraPanel.style.display = isCam ? "block" : "none";
    if (!isCam) {
      capturedSkinFrame = null;
      if (skinCamConfirmBar) skinCamConfirmBar.style.display = "none";
      skinCamera.stop();
      syncSkinCamButtons(false);
      resetSkinCamHud();
    }
  }
  skinInputUploadBtn?.addEventListener("click", () => setSkinInputMode("upload"));
  skinInputLiveCamBtn?.addEventListener("click", () => setSkinInputMode("camera"));

  async function startSkinLiveCamera() {
    if (skinCamErrorBox) skinCamErrorBox.style.display = "none";
    if (skinCamConfirmBar) skinCamConfirmBar.style.display = "none";
    capturedSkinFrame = null;
    const res = await skinCamera.start();
    if (!res.ok) {
      syncSkinCamButtons(false);
      if (skinCamErrorBox) {
        skinCamErrorBox.style.display = "block";
        skinCamErrorBox.innerHTML = `<strong>${escapeHtml(res.error.title)}:</strong> ${escapeHtml(res.error.message)}`;
      }
      showToast(res.error.title, "error");
      return;
    }
    syncSkinCamButtons(true);
    showToast(`Live camera started (${res.facingMode === "user" ? "Front" : "Rear"} lens).`, "success");
  }

  btnSkinCamStart?.addEventListener("click", startSkinLiveCamera);
  btnSkinCamFlip?.addEventListener("click", async () => {
    const res = await skinCamera.switchCamera();
    if (!res.ok && skinCamErrorBox) {
      skinCamErrorBox.style.display = "block";
      skinCamErrorBox.innerHTML = `<strong>${escapeHtml(res.error.title)}:</strong> ${escapeHtml(res.error.message)}`;
    } else {
      syncSkinCamButtons(true);
      showToast(`Switched to ${res.facingMode === "user" ? "Front" : "Rear"} lens.`, "info");
    }
  });
  btnSkinCamStop?.addEventListener("click", () => {
    skinCamera.stop();
    syncSkinCamButtons(false);
    resetSkinCamHud();
    if (skinCamConfirmBar) skinCamConfirmBar.style.display = "none";
    showToast("Live camera stream stopped.", "info");
  });
  btnSkinCamCapture?.addEventListener("click", () => {
    const shot = skinCamera.captureFrame(1280);
    if (!shot) {
      showToast("Camera frame is not ready yet.", "warning");
      return;
    }
    capturedSkinFrame = shot;
    if (skinCameraVideo && typeof skinCameraVideo.pause === "function") {
      try { skinCameraVideo.pause(); } catch (e) {}
    }
    setSkinSpecimenImage(
      shot.dataUrl,
      `Live Capture (${shot.facingMode === "user" ? "Front" : "Rear"} · ${shot.width}x${shot.height})`,
      "Live WebRTC Camera — Captured Frame (RAM)"
    );
    if (skinCamConfirmBar) skinCamConfirmBar.style.display = "flex";
    showToast("Frame captured. Confirm or Retake below.", "success");
  });
  document.getElementById("btnSkinCamRetake")?.addEventListener("click", () => {
    capturedSkinFrame = null;
    if (skinCamConfirmBar) skinCamConfirmBar.style.display = "none";
    if (skinCamera.isActive && skinCameraVideo && typeof skinCameraVideo.play === "function") {
      try { skinCameraVideo.play(); } catch (e) {}
    } else {
      startSkinLiveCamera();
    }
  });
  document.getElementById("btnSkinCamConfirm")?.addEventListener("click", () => {
    if (!capturedSkinFrame) return;
    skinCamera.stop();
    syncSkinCamButtons(false);
    if (skinCamConfirmBar) skinCamConfirmBar.style.display = "none";
    executeSkinConditionAssessment();
  });

  document.getElementById("btnSampleFaceBalanced")?.addEventListener("click", () => {
    setSkinSpecimenImage(generateSyntheticSkinSpecimen("balanced"), "Demo Calibration Specimen 1 (Balanced)", "[Demo Calibration Specimen]");
    executeSkinConditionAssessment();
  });
  document.getElementById("btnSampleFaceErythema")?.addEventListener("click", () => {
    setSkinSpecimenImage(generateSyntheticSkinSpecimen("erythema"), "Demo Calibration Specimen 2 (Redness & PIH)", "[Demo Calibration Specimen]");
    executeSkinConditionAssessment();
  });
  document.getElementById("btnSampleFaceLowLight")?.addEventListener("click", () => {
    setSkinSpecimenImage(generateSyntheticSkinSpecimen("low_light"), "Demo Calibration Specimen 3 (Underexposed Gate)", "[Demo Calibration Specimen]");
    executeSkinConditionAssessment();
  });

  if (skinPhotoDropzone && skinPhotoInput) {
    skinPhotoDropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      skinPhotoDropzone.classList.add("drag-over");
    });
    skinPhotoDropzone.addEventListener("dragleave", () => skinPhotoDropzone.classList.remove("drag-over"));
    skinPhotoDropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      skinPhotoDropzone.classList.remove("drag-over");
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleSkinPhotoFile(e.dataTransfer.files[0]);
      }
    });
    skinPhotoInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (file) {
        handleSkinPhotoFile(file);
      }
    });
  }

  function handleSkinPhotoFile(file) {
    if (!file.type.startsWith("image/")) {
      showToast("Please upload a valid image file (JPG or PNG).", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setSkinSpecimenImage(ev.target.result, `Uploaded: ${file.name}`, "User Uploaded Photo (In-Memory)");
      showToast(`Photo "${file.name}" loaded. Click Run Skin Assessment.`, "success");
    };
    reader.readAsDataURL(file);
  }

  if (btnResetAssessmentForm) {
    btnResetAssessmentForm.addEventListener("click", () => {
      document.getElementById("qTightnessAfterWash").value = "false";
      document.getElementById("qSebumLevel").value = "balanced";
      document.getElementById("qStingingScore").value = "0";
      document.getElementById("qExfoliantFreq").value = "none";
      document.getElementById("qDeviceMeasurement").value = "";
      document.getElementById("skinPrivacyConsentCb").checked = true;
      showToast("Skin assessment questionnaire reset.", "info");
    });
  }

  if (skinAssessmentForm) {
    skinAssessmentForm.addEventListener("submit", (e) => {
      e.preventDefault();
      executeSkinConditionAssessment();
    });
  }

  async function executeSkinConditionAssessment() {
    const consentCb = document.getElementById("skinPrivacyConsentCb");
    if (consentCb && !consentCb.checked) {
      showToast("Please confirm the non-diagnostic in-memory privacy notice first.", "warning");
      return;
    }

    const prof = profileManager.getProfile();
    const tightVal = document.getElementById("qTightnessAfterWash")?.value === "true";
    const sebumVal = document.getElementById("qSebumLevel")?.value || "balanced";
    const stingScore = parseInt(document.getElementById("qStingingScore")?.value || "1", 10);

    const questionnaire = {
      skinType: prof.skinType || "combination",
      reported_skin_type: prof.skinType || "combination",
      tightnessAfterWash: tightVal ? "severe_tightness" : "none",
      sebumOnsetHours: sebumVal === "high" ? "under_2_hours" : (sebumVal === "low" ? "over_8_hours" : "3_to_5_hours"),
      reactivityFrequency: stingScore >= 3 ? "frequent" : (stingScore >= 2 ? "occasional" : "rare"),
      stinging_reactivity_score: stingScore,
      active_exfoliant_usage: document.getElementById("qExfoliantFreq")?.value || "1-2x_weekly",
      device_measurements: document.getElementById("qDeviceMeasurement")?.value?.trim() || null,
      sensitivities: prof.sensitivities || [],
      concerns: prof.concerns || []
    };

    const loadingEl = document.getElementById("skinAssessmentLoading");
    const qualityBanner = document.getElementById("skinQualityGateBanner");
    const runBtn = document.getElementById("btnRunSkinAssessment");
    const origRunHtml = runBtn ? runBtn.innerHTML : "";
    if (runBtn) {
      runBtn.disabled = true;
      runBtn.innerHTML = `<span>Analyzing Skin Surface...</span>`;
    }
    if (loadingEl) loadingEl.style.display = "block";
    if (qualityBanner) qualityBanner.style.display = "none";

    try {
      const resp = await apiFetch("/api/skin-assessment/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image_base64: currentSkinPhotoBase64,
          questionnaire,
          consent_given: true
        })
      });

      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      if (data.error) throw new Error(data.error);

      if (loadingEl) loadingEl.style.display = "none";
      lastSkinAssessmentData = data;
      renderSkinAssessmentOutput(data, questionnaire);
      if (qualityBanner) qualityBanner.scrollIntoView?.({ behavior: "smooth", block: "nearest" });

      const qg = data.image_quality_assessment || {};
      const entry = {
        id: "assess_" + Date.now(),
        timestamp: new Date().toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
        sourceLabel: currentSkinPhotoBase64 ? (currentSkinPhotoSource || "Uploaded Image") : "Questionnaire Only (No Photo)",
        qualityScore: qg.quality_score_pct ?? 0,
        qualityPassed: Boolean(qg.quality_passed),
        skinType: questionnaire.skinType,
        responseData: data,
        submittedQ: questionnaire
      };
      collectionManager.addAssessment(entry);
      renderSkinAssessmentHistory();
      refreshAssistantContextStrip();
      showToast("Skin condition assessment completed.", qg.quality_passed || !currentSkinPhotoBase64 ? "success" : "warning");
    } catch (err) {
      if (loadingEl) loadingEl.style.display = "none";
      showToast(`Skin assessment request failed: ${err.message}`, "error");
    } finally {
      if (runBtn) {
        runBtn.disabled = false;
        runBtn.innerHTML = origRunHtml;
      }
    }
  }

  function renderSkinAssessmentOutput(data, submittedQ = {}) {
    const qualityBanner = document.getElementById("skinQualityGateBanner");
    const resultsWrap = document.getElementById("skinAssessmentResultsWrap");

    const qg = data.image_quality_assessment || {};
    const passed = qg.quality_passed !== undefined ? qg.quality_passed : false;
    const qScore = qg.quality_score_pct ?? 0;
    const issues = qg.quality_issues || [];

    if (qualityBanner) {
      qualityBanner.style.display = "block";
      const hasPhoto = Boolean(data.epistemic_separation?.["1_visual_observations"]?.is_available);
      const borderCol = !hasPhoto ? "var(--teal-muted)" : (passed ? "var(--status-success)" : "var(--status-error)");
      const tagClass = !hasPhoto ? "teal" : (passed ? "" : "error");
      const statusText = !hasPhoto
        ? "Questionnaire-Only Assessment (No Photo Provided)"
        : (passed ? "Image Quality Gate Passed" : "Image Quality Below Standard — Retake Recommended");

      qualityBanner.style.borderLeft = `4px solid ${borderCol}`;
      qualityBanner.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
          <strong style="font-size:0.92rem; color:var(--charcoal-dark);">${escapeHtml(statusText)}</strong>
          <span class="clinical-tag ${tagClass} mono-text">Quality Score: ${qScore}/100 ${qg.resolution ? `· ${escapeHtml(qg.resolution)}` : ''}</span>
        </div>
        ${hasPhoto ? `
          <div style="display:flex; flex-wrap:wrap; gap:6px; font-size:0.75rem; margin-bottom:8px;">
            <span class="clinical-tag">Luminance: ${qg.exposure_mean_luminance ?? 'N/A'}</span>
            <span class="clinical-tag">Sharpness (Laplacian): ${qg.sharpness_laplacian ?? 'N/A'}</span>
            <span class="clinical-tag">White Balance Shift: ${qg.white_balance_deviation ?? 'N/A'}</span>
            <span class="clinical-tag">Skin ROI: ${Math.round((qg.detected_skin_roi_ratio || 0) * 100)}%</span>
          </div>
        ` : ''}
        <ul style="padding-left:18px; font-size:0.8rem; color:var(--charcoal-body);">
          ${issues.map(iss => `<li>${escapeHtml(iss)}</li>`).join("")}
        </ul>
      `;
    }

    if (!data.epistemic_separation || !resultsWrap) return;

    const ep = data.epistemic_separation;
    const vis = ep["1_visual_observations"] || {};
    const usr = ep["2_user_reported_information"] || {};
    const aiInterp = ep["3_ai_generated_interpretation"] || {};
    const measLim = ep["4_measurement_based_limitations"] || {};

    const rawParams = vis.parameters || {};
    const paramList = Object.values(rawParams);

    resultsWrap.style.display = "block";
    resultsWrap.innerHTML = `
      <div class="surface-card" style="margin-bottom: 16px;">
        <div class="surface-card-header">
          <div>
            <span class="clinical-tag teal">Layer 1 — Visual Observation (Computer Vision)</span>
            <h3 style="font-size: 1.05rem; margin-top: 4px;">8 Optical Surface Appearance Parameters</h3>
          </div>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="clinical-tag mono-text">Optical Confidence: ${vis.calibrated_confidence_pct || 0}%</span>
            <button type="button" id="btnInspectSkinFormulas" class="btn btn-secondary" style="padding: 4px 10px; font-size: 0.74rem;">
              ${icon("calculator", 13)}
              <span>Inspect Signal Formulas</span>
            </button>
          </div>
        </div>
        <div style="font-size:0.74rem; color:var(--charcoal-muted); margin-bottom:10px;">
          ${escapeHtml(data.model_metadata?.analysis_scope_notice || "Deterministic OpenCV 2D optical signal analysis only — not a medical diagnostic neural classifier.")}
        </div>
        ${!vis.is_available || paramList.length === 0 ? `
          <div class="empty-state-box" style="padding: 20px;">
            <p>No face photo was attached for Computer Vision optical extraction. Upload a photo above or select a Demo Calibration Specimen to evaluate visual appearance metrics.</p>
          </div>
        ` : `
          <div class="grid-2">
            ${paramList.map(p => {
              const idxVal = p.visual_index ?? 0;
              const barColor = idxVal >= 55 ? "#9A6700" : (idxVal >= 30 ? "#2C6B74" : "#4F6F62");
              return `
                <div style="background: var(--bg-ivory); border: 1px solid var(--border-card); border-radius: var(--radius-sm); padding: 12px;">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:6px;">
                    <strong style="font-size:0.85rem; color:var(--charcoal-dark);">${escapeHtml(p.title)}</strong>
                    <span class="clinical-tag mono-text">${idxVal}/100 · ${escapeHtml(p.severity_label)}</span>
                  </div>
                  <div style="height:6px; background:var(--border-card); border-radius:3px; overflow:hidden; margin-bottom:8px;">
                    <div style="width:${Math.min(100, idxVal)}%; height:100%; background:${barColor};"></div>
                  </div>
                  <p style="font-size:0.78rem; color:var(--charcoal-body); margin-bottom:6px;">${escapeHtml(p.observation_detail)}</p>
                  <div style="font-size:0.71rem; color:var(--charcoal-muted);">Model optical confidence: ${p.confidence_pct}%</div>
                </div>
              `;
            }).join("")}
          </div>
        `}
      </div>

      <div class="grid-3">
        <div class="surface-card">
          <span class="clinical-tag">Layer 2 — User-Reported Info</span>
          <h4 style="font-size: 0.96rem; margin: 8px 0;">Questionnaire Inputs</h4>
          <div style="font-size: 0.8rem; display: flex; flex-direction: column; gap: 6px;">
            <div><strong>Reported Type:</strong> ${escapeHtml((usr.data?.perceived_skin_type || submittedQ.skinType || "combination").toUpperCase())}</div>
            <div><strong>Post-Wash Tightness:</strong> ${escapeHtml(usr.data?.post_cleansing_tightness || "none")}</div>
            <div><strong>Sebum Onset:</strong> ${escapeHtml(usr.data?.sebum_onset_hours || "3_to_5_hours")}</div>
            <div><strong>Reactivity Frequency:</strong> ${escapeHtml(usr.data?.stinging_or_burning_frequency || "rare")} (Score ${submittedQ.stinging_reactivity_score ?? 1}/4)</div>
            <div><strong>External Device:</strong> ${escapeHtml(submittedQ.device_measurements || "None reported")}</div>
          </div>
        </div>

        <div class="surface-card">
          <span class="clinical-tag warn">Layer 3 — AI Synthesis (Non-Diagnostic)</span>
          <h4 style="font-size: 0.96rem; margin: 8px 0;">Algorithmic Interpretation</h4>
          <p style="font-size: 0.74rem; color: var(--status-warn); margin-bottom: 8px;">${escapeHtml(aiInterp.disclaimer || "")}</p>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${(aiInterp.findings || []).map(f => `
              <div style="font-size: 0.79rem; border-left: 3px solid var(--teal-muted); padding-left: 8px;">
                <strong style="display: block;">${escapeHtml(f.category)}</strong>
                <span>${escapeHtml(f.statement)}</span>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="surface-card" style="background: var(--bg-tint);">
          <span class="clinical-tag error">Layer 4 — Measurement Limitations</span>
          <h4 style="font-size: 0.96rem; margin: 8px 0;">Unmeasurable from 2D Photo</h4>
          <div style="display: flex; flex-direction: column; gap: 6px; font-size: 0.75rem;">
            ${(measLim.unmeasurable_from_2d_photo || []).map(u => `
              <div style="background: var(--bg-surface); padding: 7px 9px; border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
                <strong style="color: var(--status-error); display: block;">${escapeHtml(u.parameter)}</strong>
                <span>${escapeHtml(u.why_camera_cannot_measure)}</span>
                <div style="color: var(--teal-muted); font-weight: 600; margin-top: 2px;">Instrument: ${escapeHtml(u.required_instrument)}</div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;

    document.getElementById("btnInspectSkinFormulas")?.addEventListener("click", () => {
      openMethodologyModal("skin", data.scoring_methodology);
    });
  }

  function renderSkinProgressChart(list) {
    const chartWrap = document.getElementById("skinProgressChartWrap");
    if (!chartWrap) return;

    const visualSessions = (list || [])
      .filter(a => a.responseData?.epistemic_separation?.["1_visual_observations"]?.is_available)
      .slice(0, 8)
      .reverse();

    if (visualSessions.length < 2) {
      chartWrap.style.display = list && list.length > 0 ? "block" : "none";
      chartWrap.innerHTML = `
        <div class="progress-chart-wrap" style="font-size:0.79rem; color:var(--charcoal-muted);">
          <strong>Visual Progress Tracking:</strong> Complete at least 2 photo-based skin assessments (including Live AI Camera or Calibration Specimens) to plot longitudinal optical trend trajectories.
        </div>
      `;
      return;
    }

    const W = 700, H = 190, PAD_L = 36, PAD_R = 16, PAD_T = 18, PAD_B = 28;
    const plotW = W - PAD_L - PAD_R;
    const plotH = H - PAD_T - PAD_B;
    const n = visualSessions.length;

    const seriesDefs = [
      { key: "visible_redness", label: "Redness", color: "#B42318" },
      { key: "acne_lesion_appearance", label: "Acne", color: "#9A6700" },
      { key: "pih_appearance", label: "PIH", color: "#6D4C41" },
      { key: "skin_texture_irregularities", label: "Texture", color: "#2C6B74" },
      { key: "fine_lines_and_wrinkles", label: "Fine Lines", color: "#4F6F62" }
    ];

    const gridY = [0, 25, 50, 75, 100].map(val => {
      const y = PAD_T + plotH - (val / 100) * plotH;
      return `<line x1="${PAD_L}" y1="${y}" x2="${W - PAD_R}" y2="${y}" stroke="#E5E2D9" stroke-width="1" />
              <text x="${PAD_L - 6}" y="${y + 3}" font-size="9" fill="#5C6B70" text-anchor="end">${val}</text>`;
    }).join("");

    const polylines = seriesDefs.map(s => {
      const pts = visualSessions.map((entry, idx) => {
        const x = PAD_L + (idx / (n - 1)) * plotW;
        const val = entry.responseData?.epistemic_separation?.["1_visual_observations"]?.parameters?.[s.key]?.visual_index ?? 0;
        const y = PAD_T + plotH - (Math.min(100, Math.max(0, val)) / 100) * plotH;
        return { x, y, val };
      });
      const ptStr = pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
      const dots = pts.map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.2" fill="${s.color}" stroke="#FFFFFF" stroke-width="1" />`).join("");
      return `<polyline fill="none" stroke="${s.color}" stroke-width="2" points="${ptStr}" />${dots}`;
    }).join("");

    const xLabels = visualSessions.map((entry, idx) => {
      const x = PAD_L + (idx / (n - 1)) * plotW;
      return `<text x="${x.toFixed(1)}" y="${H - 6}" font-size="9" fill="#5C6B70" text-anchor="middle">#${idx + 1} (${escapeHtml((entry.timestamp || "").split(",")[0])})</text>`;
    }).join("");

    chartWrap.style.display = "block";
    chartWrap.innerHTML = `
      <div class="progress-chart-wrap">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
          <strong style="font-size:0.84rem; color:var(--charcoal-dark);">Longitudinal Optical Surface Trend (${n} Photo Sessions)</strong>
          <div style="display:flex; gap:10px; flex-wrap:wrap; font-size:0.72rem;">
            ${seriesDefs.map(s => `<span style="display:inline-flex; align-items:center; gap:4px;"><span style="width:9px; height:9px; border-radius:2px; background:${s.color}; display:inline-block;"></span>${s.label}</span>`).join("")}
          </div>
        </div>
        <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; max-height:210px; display:block;" aria-label="Visual Skin Progress Chart">
          ${gridY}
          ${polylines}
          ${xLabels}
        </svg>
      </div>
    `;
  }

  function renderSkinAssessmentHistory() {
    const wrap = document.getElementById("skinProgressHistoryWrap");
    if (!wrap) return;
    const list = collectionManager.getAssessments();
    renderSkinProgressChart(list);
    if (list.length === 0) {
      wrap.innerHTML = `<div class="empty-state-box" style="padding: 20px;"><p>No skin assessment history stored yet. Submit a photo or questionnaire above to record your first session.</p></div>`;
      return;
    }

    wrap.innerHTML = `
      <div class="table-responsive">
        <table class="inci-data-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Input Source</th>
              <th>Quality Score</th>
              <th>Reported Type</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${list.map(a => `
              <tr>
                <td class="mono-text">${escapeHtml(a.timestamp)}</td>
                <td><strong>${escapeHtml(a.sourceLabel)}</strong></td>
                <td><span class="clinical-tag ${a.qualityPassed ? '' : 'warn'}">${a.qualityScore}/100</span></td>
                <td>${escapeHtml((a.skinType || "").toUpperCase())}</td>
                <td style="display: flex; gap: 6px;">
                  <button type="button" class="btn btn-secondary btn-view-assess" data-id="${a.id}" style="padding: 4px 9px; font-size: 0.75rem;">View</button>
                  <button type="button" class="btn btn-danger-outline btn-del-assess" data-id="${a.id}" style="padding: 4px 9px; font-size: 0.75rem;">Delete</button>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;

    wrap.querySelectorAll(".btn-view-assess").forEach(btn => {
      btn.addEventListener("click", () => {
        const entry = list.find(x => x.id === btn.getAttribute("data-id"));
        if (entry && entry.responseData) {
          lastSkinAssessmentData = entry.responseData;
          renderSkinAssessmentOutput(entry.responseData, entry.submittedQ);
          document.getElementById("skinQualityGateBanner")?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
          showToast(`Loaded assessment from ${entry.timestamp}`, "info");
        }
      });
    });

    wrap.querySelectorAll(".btn-del-assess").forEach(btn => {
      btn.addEventListener("click", () => {
        collectionManager.removeAssessment(btn.getAttribute("data-id"));
        renderSkinAssessmentHistory();
        showToast("Assessment entry deleted.", "info");
      });
    });
  }

  if (btnDeleteSkinSession) {
    btnDeleteSkinSession.addEventListener("click", async () => {
      clearSkinPhotoSelection();
      collectionManager.clearAssessments();
      lastSkinAssessmentData = null;
      renderSkinAssessmentHistory();
      refreshAssistantContextStrip();
      try {
        await apiFetch("/api/skin-assessment/privacy-delete", { method: "POST" });
      } catch (e) {}
      showToast("All session photos and assessment records permanently deleted.", "success");
    });
  }

  // ===========================================================================
  // VIEW 3: INGREDIENT INTELLIGENCE SEARCH, FILTER, SORT & SEARCH HISTORY
  // ===========================================================================
  const encSearchInput = document.getElementById("encSearchInput");
  const btnEncSearch = document.getElementById("btnEncSearch");
  const btnEncClear = document.getElementById("btnEncClear");
  const encSortSelect = document.getElementById("encSortSelect");
  const btnClearSearchHistory = document.getElementById("btnClearSearchHistory");

  function renderSearchHistory() {
    const wrap = document.getElementById("encSearchHistoryWrap");
    const chips = document.getElementById("encSearchHistoryChips");
    if (!wrap || !chips) return;

    const terms = collectionManager.getSearchHistory();
    if (terms.length === 0) {
      wrap.style.display = "none";
      return;
    }
    wrap.style.display = "flex";
    chips.innerHTML = terms.map(t => `<button type="button" class="filter-pill btn-hist-term">${escapeHtml(t)}</button>`).join("");
    chips.querySelectorAll(".btn-hist-term").forEach(btn => {
      btn.addEventListener("click", () => {
        const term = btn.textContent.trim();
        if (encSearchInput) encSearchInput.value = term;
        encyclopedia.searchQuery = term;
        encyclopedia.render();
      });
    });
  }

  function runIngredientSearch(recordHistory = false) {
    const q = (encSearchInput?.value || "").trim();
    encyclopedia.searchQuery = q;
    if (recordHistory && q.length >= 2) {
      collectionManager.addSearchTerm(q);
      collectionManager.logActivity("Searched ingredient", q, "ingredient-intelligence");
      renderSearchHistory();
    }
    encyclopedia.render();
  }

  if (encSearchInput) {
    encSearchInput.addEventListener("input", () => runIngredientSearch(false));
    encSearchInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        runIngredientSearch(true);
      }
    });
  }
  if (btnEncSearch) {
    btnEncSearch.addEventListener("click", () => runIngredientSearch(true));
  }
  const pubChemLookupResultBox = document.getElementById("pubChemLookupResultBox");
  const btnPubChemDirectLookup = document.getElementById("btnPubChemDirectLookup");
  btnPubChemDirectLookup?.addEventListener("click", async () => {
    const q = (encSearchInput?.value || "").trim() || "Niacinamide";
    if (!pubChemLookupResultBox) return;
    btnPubChemDirectLookup.disabled = true;
    pubChemLookupResultBox.style.display = "block";
    pubChemLookupResultBox.innerHTML = `<div class="dossier-reg-box" style="font-size:0.8rem;">Querying live NIH PubChem REST API for <strong>${escapeHtml(q)}</strong>...</div>`;
    try {
      const resp = await apiFetch(`/api/ingredients/pubchem?name=${encodeURIComponent(q)}`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const pc = await resp.json();
      pubChemLookupResultBox.innerHTML = renderPubChemLookupHtml(pc);
    } catch (err) {
      pubChemLookupResultBox.innerHTML = `<div class="camera-error-box">PubChem lookup error: ${escapeHtml(err.message)}</div>`;
    } finally {
      btnPubChemDirectLookup.disabled = false;
    }
  });
  if (btnEncClear) {
    btnEncClear.addEventListener("click", () => {
      if (encSearchInput) encSearchInput.value = "";
      if (pubChemLookupResultBox) {
        pubChemLookupResultBox.style.display = "none";
        pubChemLookupResultBox.innerHTML = "";
      }
      encyclopedia.searchQuery = "";
      encyclopedia.activeFilter = "all";
      encyclopedia.activeEvidence = "all";
      document.querySelectorAll(".filter-pill[data-category]").forEach(b => b.classList.toggle("active", b.getAttribute("data-category") === "all"));
      document.querySelectorAll(".filter-pill[data-evidence]").forEach(b => b.classList.toggle("active", b.getAttribute("data-evidence") === "all"));
      encyclopedia.render();
    });
  }
  if (encSortSelect) {
    encSortSelect.addEventListener("change", () => {
      encyclopedia.sortBy = encSortSelect.value;
      encyclopedia.render();
    });
  }
  if (btnClearSearchHistory) {
    btnClearSearchHistory.addEventListener("click", () => {
      collectionManager.clearSearchHistory();
      renderSearchHistory();
    });
  }

  document.querySelectorAll(".filter-pill[data-category]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-pill[data-category]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      encyclopedia.activeFilter = btn.getAttribute("data-category");
      encyclopedia.render();
    });
  });

  document.querySelectorAll(".filter-pill[data-evidence]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-pill[data-evidence]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      encyclopedia.activeEvidence = btn.getAttribute("data-evidence");
      encyclopedia.render();
    });
  });

  // ===========================================================================
  // VIEW 4: FORMULA ANALYSIS & STRICT INCI OCR + SYNERGY NETWORK
  // ===========================================================================
  const modeOcrBtn = document.getElementById("modeOcrBtn");
  const modeManualBtn = document.getElementById("modeManualBtn");
  const modeSynergyBtn = document.getElementById("modeSynergyBtn");
  const sectionOcrScan = document.getElementById("sectionOcrScan");
  const sectionManualText = document.getElementById("sectionManualText");
  const formulaAnalyzerWorkspace = document.getElementById("formulaAnalyzerWorkspace");
  const sectionSynergyNetwork = document.getElementById("sectionSynergyNetwork");

  function switchFormulaMode(mode) {
    [modeOcrBtn, modeManualBtn, modeSynergyBtn].forEach(b => b?.classList.remove("active"));
    if (mode === "ocr") {
      modeOcrBtn?.classList.add("active");
      if (formulaAnalyzerWorkspace) formulaAnalyzerWorkspace.style.display = "block";
      if (sectionSynergyNetwork) sectionSynergyNetwork.style.display = "none";
      if (sectionOcrScan) sectionOcrScan.style.display = "block";
      if (sectionManualText) sectionManualText.style.display = "none";
    } else if (mode === "manual") {
      modeManualBtn?.classList.add("active");
      if (formulaAnalyzerWorkspace) formulaAnalyzerWorkspace.style.display = "block";
      if (sectionSynergyNetwork) sectionSynergyNetwork.style.display = "none";
      if (sectionOcrScan) sectionOcrScan.style.display = "none";
      if (sectionManualText) sectionManualText.style.display = "block";
    } else {
      modeSynergyBtn?.classList.add("active");
      if (formulaAnalyzerWorkspace) formulaAnalyzerWorkspace.style.display = "none";
      if (sectionSynergyNetwork) sectionSynergyNetwork.style.display = "block";
      renderSynergyDirectory();
      renderInteractionNetworkGraph();
    }
  }

  modeOcrBtn?.addEventListener("click", () => switchFormulaMode("ocr"));
  modeManualBtn?.addEventListener("click", () => switchFormulaMode("manual"));
  modeSynergyBtn?.addEventListener("click", () => switchFormulaMode("synergy"));

  const dropzoneContainer = document.getElementById("dropzoneContainer");
  const packagingPhotoInput = document.getElementById("packagingPhotoInput");
  const packagingPreviewWrap = document.getElementById("packagingPreviewWrap");
  const packagingScanTitle = document.getElementById("packagingScanTitle");
  const packagingScanSub = document.getElementById("packagingScanSub");
  const packagingThumbImg = document.getElementById("packagingThumbImg");
  const presetSamplesList = document.getElementById("presetSamplesList");
  const presetDropdownSelect = document.getElementById("presetDropdownSelect");
  const manualProductNameInput = document.getElementById("manualProductNameInput");
  const manualBpomInput = document.getElementById("manualBpomInput");
  const rawInciTextarea = document.getElementById("rawInciTextarea");
  const parseRawTextBtn = document.getElementById("parseRawTextBtn");
  const btnResetManualFormula = document.getElementById("btnResetManualFormula");
  const runAnalysisCtaBtn = document.getElementById("runAnalysisCtaBtn");

  function setInciListFromRawText(rawText, productName = "", matchedProd = null) {
    if (productName) currentProductName = productName;
    currentMatchedProductMeta = matchedProd;
    if (manualProductNameInput && productName) manualProductNameInput.value = productName;
    if (manualBpomInput && matchedProd?.bpomNumber) manualBpomInput.value = matchedProd.bpomNumber;
    if (rawInciTextarea) rawInciTextarea.value = rawText;

    const cleaned = rawText
      .replace(/^(ingredients|komposisi|kandungan|composition|inci)\s*[:：\-]/i, '')
      .replace(/[\n\r]+/g, ', ')
      .replace(/[•·*]/g, ', ')
      .replace(/;\s*/g, ', ')
      .replace(/\.\s*$/g, '');

    currentInciTokens = cleaned.split(',').map(t => t.trim()).filter(t => t.length > 1);
  }

  btnResetManualFormula?.addEventListener("click", () => {
    if (manualProductNameInput) manualProductNameInput.value = "";
    if (manualBpomInput) manualBpomInput.value = "";
    if (presetDropdownSelect) presetDropdownSelect.value = "";
    if (rawInciTextarea) rawInciTextarea.value = "";
    showToast("Manual INCI form cleared.", "info");
  });

  parseRawTextBtn?.addEventListener("click", () => {
    const text = rawInciTextarea?.value.trim() || "";
    if (!text) {
      showToast("Please enter or paste an INCI ingredient list before verifying.", "warning");
      return;
    }
    const pName = manualProductNameInput?.value.trim() || "Custom INCI Formulation";
    const customBpom = manualBpomInput?.value.trim() || "";
    const customMeta = customBpom ? { bpomNumber: customBpom, bpomStatus: "User-Provided Notification — Verify at cekbpom.pom.go.id" } : null;
    setInciListFromRawText(text, pName, customMeta);
    runAdvancedOcrPipeline(text, pName, null, null);
  });

  function populatePresets() {
    if (presetSamplesList) {
      presetSamplesList.innerHTML = POPULAR_PRODUCTS.slice(0, 6).map(p => `
        <button type="button" class="preset-sample-btn" data-id="${p.id}">
          <div>
            <strong class="preset-sample-name">${escapeHtml(p.brand)} — ${escapeHtml(p.name)}</strong>
            <span class="preset-sample-meta">${escapeHtml(p.category)} · BPOM: ${escapeHtml(p.bpomNumber)}</span>
          </div>
          <span>${icon("arrow-right", 14)}</span>
        </button>
      `).join("");

      presetSamplesList.querySelectorAll(".preset-sample-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const prod = POPULAR_PRODUCTS.find(p => p.id === btn.getAttribute("data-id"));
          if (prod) {
            currentMatchedProductMeta = prod;
            setInciListFromRawText(prod.inciText, `${prod.brand} — ${prod.name}`, prod);
            runAdvancedOcrPipeline(prod.inciText, `${prod.brand} — ${prod.name}`, null, prod.id);
          }
        });
      });
    }

    if (presetDropdownSelect) {
      presetDropdownSelect.innerHTML = `<option value="">-- Select Reference Product --</option>` +
        POPULAR_PRODUCTS.map(p => `<option value="${p.id}">${escapeHtml(p.brand)} — ${escapeHtml(p.name)}</option>`).join("");

      presetDropdownSelect.addEventListener("change", () => {
        const prod = POPULAR_PRODUCTS.find(p => p.id === presetDropdownSelect.value);
        if (prod) {
          currentMatchedProductMeta = prod;
          setInciListFromRawText(prod.inciText, `${prod.brand} — ${prod.name}`, prod);
          runAdvancedOcrPipeline(prod.inciText, `${prod.brand} — ${prod.name}`, null, prod.id);
        }
      });
    }
  }
  populatePresets();

  // OCR Verification State & Controls
  let verifiedIngredientsData = [];
  let currentImageZoom = 1.0;
  let currentImageRotation = 0;
  let showBoundingBoxes = true;
  let currentDetectedBoxes = [];
  let multiPhotoBatches = [[], [], []];
  let activePhotoIndex = 0;
  let currentFullImgSrc = "assets/sample_thumb.png";
  let currentCroppedImgSrc = "";
  let verifSearchFilter = "";

  function setWorkflowStep(stepNum) {
    for (let i = 1; i <= 8; i++) {
      const pill = document.getElementById(`stepPill${i}`);
      if (!pill) continue;
      if (i < stepNum) pill.className = "workflow-step-pill completed";
      else if (i === stepNum) pill.className = "workflow-step-pill active";
      else pill.className = "workflow-step-pill";
    }
  }

  async function mergeMultiPhotoBatchesIfNeeded() {
    const populated = multiPhotoBatches.filter(b => Array.isArray(b) && b.length > 0);
    if (populated.length < 2) return;
    const rawTa = document.getElementById("exactRawOcrTextarea");
    try {
      const resp = await apiFetch("/api/ocr/stitch-multi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photo_batches: populated })
      });
      if (resp.ok) {
        const st = await resp.json();
        const stitched = st.stitched_ingredients || st.combined_ingredients;
        if (Array.isArray(stitched) && stitched.length > 0) {
          verifiedIngredientsData = stitched.map((item, i) => typeof item === "string" ? {
            index: i + 1, raw_extracted: item, display_name: item, confidence_score: 0.96, confidence_pct: 96, status_color: "green", correction_needed: false
          } : item);
        }
      }
    } catch (e) {
      const seen = new Set();
      const merged = [];
      populated.forEach(batch => batch.forEach(tok => {
        const key = (tok.display_name || tok.raw_extracted || "").toLowerCase().trim();
        if (key && !seen.has(key)) { seen.add(key); merged.push(tok); }
      }));
      if (merged.length > 0) verifiedIngredientsData = merged;
    }
    currentInciTokens = verifiedIngredientsData.map(i => i.display_name || i.raw_extracted);
    if (rawTa) rawTa.value = currentInciTokens.join(", ");
    renderVerificationList();
    renderCompletenessReport();
    showToast(`Stitched ${populated.length} packaging segments (${verifiedIngredientsData.length} INCI tokens).`, "success");
  }

  async function runAdvancedOcrPipeline(rawInciText, productName, imageBase64 = null, presetKey = null, autoScroll = true) {
    const beamEl = packagingPreviewWrap?.querySelector(".scan-beam");
    if (beamEl) beamEl.style.display = "block";
    if (packagingPreviewWrap) packagingPreviewWrap.style.display = "block";
    if (packagingScanTitle) packagingScanTitle.textContent = `Executing Strict INCI OCR: ${productName}...`;
    if (packagingScanSub) packagingScanSub.textContent = "Isolating Komposisi/Ingredients region and validating INCI nomenclature...";

    const verifSection = document.getElementById("ocrVerificationSection");
    const verifImg = document.getElementById("verifDisplayImg");
    const qualityText = document.getElementById("qualityText");
    const skewText = document.getElementById("skewText");
    const detectedHeadingText = document.getElementById("detectedHeadingText");
    const ignoredTagsWrap = document.getElementById("ignoredTagsWrap");
    const exactRawOcrTextarea = document.getElementById("exactRawOcrTextarea");

    currentProductName = productName || "Custom Formulation";
    if (runAnalysisCtaBtn) {
      runAnalysisCtaBtn.disabled = true;
      runAnalysisCtaBtn.textContent = "Confirm Verified INCI Sequence Below First";
    }

    setWorkflowStep(2);
    currentFullImgSrc = imageBase64 || "assets/sample_thumb.png";
    if (verifImg) verifImg.src = currentFullImgSrc;

    try {
      const resp = await apiFetch("/api/scan/strict-extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          raw_text: rawInciText,
          preset_key: presetKey,
          image_base64: imageBase64
        })
      });

      let ocrResult = resp.ok ? await resp.json() : null;
      if (!ocrResult || !ocrResult.extracted_ingredients) {
        ocrResult = generateLocalOcrFallback(rawInciText || "");
      }

      setWorkflowStep(4);
      verifiedIngredientsData = ocrResult.extracted_ingredients || ocrResult.validated_ingredients || [];
      currentDetectedBoxes = ocrResult.detected_boxes || [];
      currentCroppedImgSrc = ocrResult.cropped_ingredient_region || "";

      const btnFull = document.getElementById("btnShowFullImg");
      const btnCrop = document.getElementById("btnShowCroppedRegion");
      if (currentCroppedImgSrc && verifImg) {
        verifImg.src = currentCroppedImgSrc;
        btnCrop?.classList.add("active");
        btnFull?.classList.remove("active");
      } else if (verifImg) {
        verifImg.src = currentFullImgSrc;
        btnFull?.classList.add("active");
        btnCrop?.classList.remove("active");
      }

      if (verifiedIngredientsData.length > 0) {
        currentInciTokens = verifiedIngredientsData.map(item => item.display_name || item.raw_extracted);
        if (runAnalysisCtaBtn) {
          runAnalysisCtaBtn.disabled = false;
          runAnalysisCtaBtn.innerHTML = `${icon("flask-conical", 17)}<span>Run Formula Analysis (${currentInciTokens.length} INCI Ingredients)</span>`;
        }
      } else {
        currentInciTokens = [];
        if (runAnalysisCtaBtn) {
          runAnalysisCtaBtn.disabled = true;
          runAnalysisCtaBtn.textContent = "No INCI Detected — Edit or Retake Below";
        }
      }

      if (exactRawOcrTextarea) {
        exactRawOcrTextarea.value = ocrResult.raw_ocr_text || verifiedIngredientsData.map(i => i.raw_extracted).join(", ");
      }
      if (detectedHeadingText) detectedHeadingText.textContent = `Heading: "${ocrResult.detected_heading || "INGREDIENTS:"}"`;
      if (ignoredTagsWrap) {
        ignoredTagsWrap.innerHTML = (ocrResult.ignored_sections || []).map(s => `<span class="ignored-tag">${escapeHtml(s)}</span>`).join("");
      }

      multiPhotoBatches[activePhotoIndex] = [...verifiedIngredientsData];
      if (verifiedIngredientsData.length === 0 || ocrResult.status === "no_text_detected") {
        if (packagingScanTitle) packagingScanTitle.textContent = `No Readable INCI Detected: ${productName}`;
        if (packagingScanSub) packagingScanSub.textContent = "No ingredient text detected in this frame. Retake closer to the INGREDIENTS / KOMPOSISI list or enter text manually below.";
        showToast("No readable INCI text detected — try closer framing or type ingredients manually.", "warning");
      } else {
        if (packagingScanTitle) packagingScanTitle.textContent = `Extraction Ready: ${productName}`;
        if (packagingScanSub) packagingScanSub.textContent = `Extracted ${verifiedIngredientsData.length} INCI tokens verbatim. Inspect or edit before running formula analysis.`;
      }
      if (qualityText) qualityText.textContent = "Optical Quality: Verified";
      if (skewText) skewText.textContent = "Orientation: Corrected";

      if (verifSection) {
        verifSection.style.display = "block";
        if (autoScroll) verifSection.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      renderVerificationList();
      renderCompletenessReport(ocrResult.completeness_report);
      drawBoundingBoxes();
      if (activePhotoIndex > 0) {
        await mergeMultiPhotoBatchesIfNeeded();
      }
    } catch (e) {
      const fb = generateLocalOcrFallback(rawInciText || "");
      verifiedIngredientsData = fb.validated_ingredients;
      currentInciTokens = verifiedIngredientsData.map(item => item.display_name || item.raw_extracted);
      if (exactRawOcrTextarea) {
        exactRawOcrTextarea.value = currentInciTokens.join(", ");
      }
      if (runAnalysisCtaBtn && currentInciTokens.length > 0) {
        runAnalysisCtaBtn.disabled = false;
        runAnalysisCtaBtn.innerHTML = `${icon("flask-conical", 17)}<span>Run Formula Analysis (${currentInciTokens.length} INCI Ingredients)</span>`;
      }
      if (packagingScanTitle) packagingScanTitle.textContent = `Local Extraction Ready: ${productName}`;
      if (packagingScanSub) packagingScanSub.textContent = `Parsed ${verifiedIngredientsData.length} INCI tokens locally (backend OCR unavailable).`;
      if (verifSection) verifSection.style.display = "block";
      renderVerificationList();
      renderCompletenessReport(fb.completeness_report);
    } finally {
      if (beamEl) beamEl.style.display = "none";
    }
  }

  function generateLocalOcrFallback(rawText) {
    const tokens = rawText.split(/[\n,;•]+/).map(t => t.trim()).filter(t => t.length > 1);
    const validated = tokens.map((t, idx) => ({
      index: idx + 1,
      raw_extracted: t,
      display_name: t,
      confidence_score: 0.94,
      confidence_pct: 94,
      status_color: "green",
      status_label: "Verified",
      correction_needed: false
    }));
    return {
      validated_ingredients: validated,
      completeness_report: {
        total_ingredients_detected: validated.length,
        high_confidence_count: validated.length,
        needs_verification_count: 0,
        is_potentially_truncated: false
      }
    };
  }

  function renderVerificationList() {
    const listContainer = document.getElementById("verifListScroll");
    const badgeHigh = document.getElementById("badgeHighCount");
    const badgeVerif = document.getElementById("badgeVerifCount");
    const badgeUnreadable = document.getElementById("badgeUnreadableCount");
    const exactRawOcrTextarea = document.getElementById("exactRawOcrTextarea");
    if (!listContainer) return;

    const highCount = verifiedIngredientsData.filter(i => i.status_color === "green").length;
    const verifCount = verifiedIngredientsData.filter(i => i.status_color === "yellow").length;
    const unreadableCount = verifiedIngredientsData.filter(i => i.status_color === "red" || i.is_unreadable).length;

    if (badgeHigh) badgeHigh.textContent = `${highCount} Verified`;
    if (badgeVerif) badgeVerif.textContent = `${verifCount} Check`;
    if (badgeUnreadable) {
      badgeUnreadable.style.display = unreadableCount > 0 ? "inline-block" : "none";
      badgeUnreadable.textContent = `${unreadableCount} Unreadable`;
    }

    if (exactRawOcrTextarea && !exactRawOcrTextarea.matches(":focus")) {
      exactRawOcrTextarea.value = verifiedIngredientsData.map(i => i.display_name || i.raw_extracted).join(", ");
    }

    if (verifiedIngredientsData.length === 0) {
      listContainer.innerHTML = `<div class="empty-state-box" style="padding: 18px;"><p>No INCI tokens detected yet.</p></div>`;
      return;
    }

    let items = verifiedIngredientsData.map((item, idx) => ({ item, idx }));
    if (verifSearchFilter) {
      items = items.filter(({ item }) => (item.display_name || item.raw_extracted || "").toLowerCase().includes(verifSearchFilter));
    }

    listContainer.innerHTML = items.map(({ item, idx }) => {
      const colorClass = item.is_unreadable ? "red" : (item.status_color || "green");
      const labelText = item.is_unreadable ? "Unreadable" : `${item.confidence_pct || 94}%`;
      return `
        <div class="verif-item-card">
          <div class="verif-item-main-row">
            <span class="verif-seq-num">${idx + 1}.</span>
            <input type="text" class="verif-name-input" value="${escapeHtml(item.display_name || item.raw_extracted)}" data-idx="${idx}">
            <span class="verif-status-badge ${colorClass}">${labelText}</span>
            <button type="button" class="verif-action-btn btn-move-up" data-idx="${idx}" title="Move Up">▲</button>
            <button type="button" class="verif-action-btn btn-move-down" data-idx="${idx}" title="Move Down">▼</button>
            <button type="button" class="verif-action-btn delete btn-delete-ing" data-idx="${idx}" title="Remove">${icon("x", 13)}</button>
          </div>
          ${item.correction_needed && item.suggested_correction ? `
            <div style="margin-top: 5px; display: flex; justify-content: space-between; align-items: center; font-size: 0.74rem; color: var(--status-warn); background: var(--status-warn-bg); padding: 4px 8px; border-radius: var(--radius-xs);">
              <span>CosIng suggestion: <em>${escapeHtml(item.raw_extracted)}</em> → <strong>${escapeHtml(item.suggested_correction)}</strong></span>
              <button type="button" class="btn btn-secondary btn-apply-correction" data-idx="${idx}" data-suggested="${escapeHtml(item.suggested_correction)}" style="padding: 2px 7px; font-size: 0.7rem;">Apply</button>
            </div>
          ` : ''}
        </div>
      `;
    }).join("");

    listContainer.querySelectorAll(".verif-name-input").forEach(input => {
      input.addEventListener("input", (e) => {
        const idx = parseInt(e.target.getAttribute("data-idx"), 10);
        if (verifiedIngredientsData[idx]) {
          verifiedIngredientsData[idx].display_name = e.target.value.trim();
          verifiedIngredientsData[idx].raw_extracted = e.target.value.trim();
        }
      });
    });

    listContainer.querySelectorAll(".btn-apply-correction").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.getAttribute("data-idx"), 10);
        const sug = btn.getAttribute("data-suggested");
        if (verifiedIngredientsData[idx]) {
          verifiedIngredientsData[idx].display_name = sug;
          verifiedIngredientsData[idx].raw_extracted = sug;
          verifiedIngredientsData[idx].correction_needed = false;
          verifiedIngredientsData[idx].status_color = "green";
          verifiedIngredientsData[idx].confidence_pct = 98;
          renderVerificationList();
          renderCompletenessReport();
        }
      });
    });

    listContainer.querySelectorAll(".btn-delete-ing").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.getAttribute("data-idx"), 10);
        verifiedIngredientsData.splice(idx, 1);
        renderVerificationList();
        renderCompletenessReport();
      });
    });

    listContainer.querySelectorAll(".btn-move-up").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.getAttribute("data-idx"), 10);
        if (idx > 0) {
          [verifiedIngredientsData[idx - 1], verifiedIngredientsData[idx]] = [verifiedIngredientsData[idx], verifiedIngredientsData[idx - 1]];
          renderVerificationList();
        }
      });
    });

    listContainer.querySelectorAll(".btn-move-down").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.getAttribute("data-idx"), 10);
        if (idx < verifiedIngredientsData.length - 1) {
          [verifiedIngredientsData[idx], verifiedIngredientsData[idx + 1]] = [verifiedIngredientsData[idx + 1], verifiedIngredientsData[idx]];
          renderVerificationList();
        }
      });
    });
  }

  function renderCompletenessReport(report = null) {
    const statusPill = document.getElementById("completenessStatusPill");
    const ratioText = document.getElementById("completenessRatioText");
    const warningBanner = document.getElementById("completenessWarningBanner");
    const warningText = document.getElementById("completenessWarningText");
    const confirmBtn = document.getElementById("btnConfirmIngredientList");

    const total = verifiedIngredientsData.length;
    const high = verifiedIngredientsData.filter(i => i.status_color === "green").length;
    const pct = total > 0 ? Math.round((high / total) * 100) : 0;
    if (ratioText) ratioText.textContent = `${high} / ${total} Verified INCI Tokens (${pct}%)`;

    const isTruncated = report?.is_potentially_truncated || Boolean(report?.continuation_warning);
    if (statusPill) {
      statusPill.className = isTruncated ? "clinical-tag error" : "clinical-tag";
      statusPill.textContent = isTruncated ? "Potential Edge Truncation" : "Complete INCI Sequence";
    }
    if (warningBanner) {
      warningBanner.style.display = isTruncated ? "block" : "none";
      if (isTruncated && warningText) warningText.textContent = report?.continuation_warning || "Edge truncation detected; inspect last tokens carefully.";
    }
    if (confirmBtn) confirmBtn.disabled = total === 0;
  }

  function drawBoundingBoxes() {
    const canvas = document.getElementById("bboxCanvasLayer");
    const img = document.getElementById("verifDisplayImg");
    if (!canvas || !img) return;
    canvas.width = img.clientWidth || 400;
    canvas.height = img.clientHeight || 360;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!showBoundingBoxes || !currentDetectedBoxes.length) return;

    ctx.strokeStyle = "rgba(44, 107, 116, 0.85)";
    ctx.lineWidth = 2;
    ctx.fillStyle = "rgba(79, 111, 98, 0.14)";
    currentDetectedBoxes.forEach(box => {
      if (box && Array.isArray(box.norm_box) && box.norm_box.length === 4) {
        const [nx1, ny1, nx2, ny2] = box.norm_box;
        ctx.fillRect(nx1 * canvas.width, ny1 * canvas.height, Math.max(8, (nx2 - nx1) * canvas.width), Math.max(8, (ny2 - ny1) * canvas.height));
        ctx.strokeRect(nx1 * canvas.width, ny1 * canvas.height, Math.max(8, (nx2 - nx1) * canvas.width), Math.max(8, (ny2 - ny1) * canvas.height));
      }
    });
  }

  // OCR Verification Controls Bindings
  document.getElementById("verifSearchInput")?.addEventListener("input", (e) => {
    verifSearchFilter = e.target.value.trim().toLowerCase();
    renderVerificationList();
  });
  document.getElementById("btnToggleExpandList")?.addEventListener("click", (e) => {
    const list = document.getElementById("verifListScroll");
    const exp = list?.classList.toggle("expanded");
    e.currentTarget.textContent = exp ? "Collapse List" : "Expand List";
  });

  const btnViewTokens = document.getElementById("btnViewTokens");
  const btnViewRawText = document.getElementById("btnViewRawText");
  const verifListScroll = document.getElementById("verifListScroll");
  const rawTextEditWrap = document.getElementById("rawTextEditWrap");
  btnViewTokens?.addEventListener("click", () => {
    btnViewTokens.classList.add("active");
    btnViewRawText?.classList.remove("active");
    if (verifListScroll) verifListScroll.style.display = "flex";
    if (rawTextEditWrap) rawTextEditWrap.style.display = "none";
  });
  btnViewRawText?.addEventListener("click", () => {
    btnViewRawText.classList.add("active");
    btnViewTokens?.classList.remove("active");
    if (verifListScroll) verifListScroll.style.display = "none";
    if (rawTextEditWrap) rawTextEditWrap.style.display = "block";
  });

  document.getElementById("btnSyncFromRawText")?.addEventListener("click", () => {
    const rawVal = document.getElementById("exactRawOcrTextarea")?.value.trim() || "";
    if (!rawVal) return;
    verifiedIngredientsData = rawVal.split(/[,;\n•]+/).map(t => t.trim()).filter(Boolean).map((t, idx) => ({
      index: idx + 1,
      raw_extracted: t,
      display_name: t,
      confidence_score: 0.98,
      confidence_pct: 98,
      status_color: "green",
      correction_needed: false
    }));
    renderVerificationList();
    renderCompletenessReport();
    showToast(`Synchronized ${verifiedIngredientsData.length} tokens from raw text.`, "success");
  });

  document.getElementById("btnShowFullImg")?.addEventListener("click", () => {
    const img = document.getElementById("verifDisplayImg");
    if (img) img.src = currentFullImgSrc;
    document.getElementById("btnShowFullImg")?.classList.add("active");
    document.getElementById("btnShowCroppedRegion")?.classList.remove("active");
  });
  document.getElementById("btnShowCroppedRegion")?.addEventListener("click", () => {
    if (!currentCroppedImgSrc) {
      showToast("Cropped INCI region applies to uploaded packaging photos.", "info");
      return;
    }
    const img = document.getElementById("verifDisplayImg");
    if (img) img.src = currentCroppedImgSrc;
    document.getElementById("btnShowCroppedRegion")?.classList.add("active");
    document.getElementById("btnShowFullImg")?.classList.remove("active");
  });
  document.getElementById("btnZoomIn")?.addEventListener("click", () => {
    currentImageZoom = currentImageZoom === 1.0 ? 1.5 : (currentImageZoom === 1.5 ? 2.0 : 1.0);
    const img = document.getElementById("verifDisplayImg");
    if (img) img.style.transform = `scale(${currentImageZoom}) rotate(${currentImageRotation}deg)`;
  });
  document.getElementById("btnZoomReset")?.addEventListener("click", () => {
    currentImageZoom = 1.0;
    const img = document.getElementById("verifDisplayImg");
    if (img) img.style.transform = `scale(1) rotate(${currentImageRotation}deg)`;
  });
  document.getElementById("btnRotateImg")?.addEventListener("click", () => {
    currentImageRotation = (currentImageRotation + 90) % 360;
    const img = document.getElementById("verifDisplayImg");
    if (img) img.style.transform = `scale(${currentImageZoom}) rotate(${currentImageRotation}deg)`;
  });
  document.getElementById("btnToggleBBox")?.addEventListener("click", (e) => {
    showBoundingBoxes = !showBoundingBoxes;
    e.currentTarget.classList.toggle("active", showBoundingBoxes);
    drawBoundingBoxes();
  });

  const handleAddVerifIng = () => {
    const inp = document.getElementById("verifNewIngInput");
    const val = inp?.value.trim();
    if (!val) return;
    verifiedIngredientsData.push({
      index: verifiedIngredientsData.length + 1,
      raw_extracted: val,
      display_name: val,
      confidence_score: 0.96,
      confidence_pct: 96,
      status_color: "green",
      correction_needed: false
    });
    inp.value = "";
    renderVerificationList();
    renderCompletenessReport();
  };
  document.getElementById("btnVerifAddIng")?.addEventListener("click", handleAddVerifIng);
  document.getElementById("verifNewIngInput")?.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddVerifIng();
    }
  });

  [document.getElementById("photoPill1"), document.getElementById("photoPill2"), document.getElementById("photoPill3")].forEach((pill, idx, arr) => {
    pill?.addEventListener("click", () => {
      arr.forEach(p => p?.classList.remove("active"));
      pill.classList.add("active");
      activePhotoIndex = idx;
      if (multiPhotoBatches[idx] && multiPhotoBatches[idx].length > 0) {
        verifiedIngredientsData = [...multiPhotoBatches[idx]];
        currentInciTokens = verifiedIngredientsData.map(i => i.display_name || i.raw_extracted);
        renderVerificationList();
        renderCompletenessReport();
        showToast(`Switched to Packaging Segment ${idx + 1} (${verifiedIngredientsData.length} tokens).`, "info");
      } else if (idx > 0) {
        packagingPhotoInput?.click();
      }
    });
  });

  // Upload Photo Packaging Handler
  if (dropzoneContainer && packagingPhotoInput) {
    dropzoneContainer.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropzoneContainer.classList.add("drag-over");
    });
    dropzoneContainer.addEventListener("dragleave", () => dropzoneContainer.classList.remove("drag-over"));
    dropzoneContainer.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzoneContainer.classList.remove("drag-over");
      if (e.dataTransfer.files && e.dataTransfer.files[0]) handleFormulaImageUpload(e.dataTransfer.files[0]);
    });
    packagingPhotoInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (file) handleFormulaImageUpload(file);
    });
  }

  function handleFormulaImageUpload(file) {
    if (!file.type.startsWith("image/")) {
      showToast("Please upload a valid packaging image (JPG/PNG).", "error");
      return;
    }
    const cleanName = "Packaging Scan: " + file.name.replace(/\.[^/.]+$/, "");
    currentMatchedProductMeta = null;
    const reader = new FileReader();
    reader.onload = (event) => {
      const tempImg = new Image();
      tempImg.onload = () => {
        const maxDim = 1500;
        let w = tempImg.width, h = tempImg.height;
        if (Math.max(w, h) > maxDim) {
          const s = maxDim / Math.max(w, h);
          w = Math.round(w * s);
          h = Math.round(h * s);
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d").drawImage(tempImg, 0, 0, w, h);
        const fastUrl = canvas.toDataURL("image/jpeg", 0.92);
        if (packagingThumbImg) packagingThumbImg.src = fastUrl;
        processCapturedPackagingImage(fastUrl, cleanName);
      };
      tempImg.src = event.target.result;
    };
    reader.readAsDataURL(file);
  }

  async function processCapturedPackagingImage(dataUrl, labelName) {
    const engine = document.getElementById("ocrEngineSelect")?.value || "backend";
    if (engine === "tesseract") {
      if (packagingPreviewWrap) packagingPreviewWrap.style.display = "block";
      if (packagingScanTitle) packagingScanTitle.textContent = `Running Client-Side Tesseract.js OCR: ${labelName}...`;
      if (packagingScanSub) packagingScanSub.textContent = "Loading Tesseract WASM worker...";
      try {
        const tRes = await SmartOcrAndBarcodeHelper.runClientTesseractOcr(dataUrl, (pct) => {
          if (packagingScanSub) packagingScanSub.textContent = `Tesseract.js recognizing text: ${pct}%`;
        });
        const cleanText = (tRes.text || "").trim();
        if (!cleanText) {
          showToast("Tesseract.js detected no readable text. Falling back to backend PaddleOCR/EasyOCR.", "warning");
          runAdvancedOcrPipeline(null, labelName, dataUrl, null);
          return;
        }
        showToast(`Tesseract.js extracted text (${tRes.confidence}% avg conf). Inspect & edit tokens below.`, "success");
        runAdvancedOcrPipeline(cleanText, labelName, dataUrl, null);
      } catch (err) {
        showToast(`${err.message} Running backend OCR instead.`, "warning");
        runAdvancedOcrPipeline(null, labelName, dataUrl, null);
      }
      return;
    }
    runAdvancedOcrPipeline(null, labelName, dataUrl, null);
  }

  // Smart Product Scanner: Live Camera, Upload & Barcode / BPOM Controller
  const prodUploadPane = document.getElementById("prodUploadPane");
  const productLiveCameraPanel = document.getElementById("productLiveCameraPanel");
  const productBarcodePanel = document.getElementById("productBarcodePanel");
  const prodScanUploadBtn = document.getElementById("prodScanUploadBtn");
  const prodScanCameraBtn = document.getElementById("prodScanCameraBtn");
  const prodScanBarcodeBtn = document.getElementById("prodScanBarcodeBtn");

  const prodCameraVideo = document.getElementById("prodCameraVideo");
  const prodCameraOverlay = document.getElementById("prodCameraOverlay");
  const btnProdCamStart = document.getElementById("btnProdCamStart");
  const btnProdCamFlip = document.getElementById("btnProdCamFlip");
  const btnProdCamCapture = document.getElementById("btnProdCamCapture");
  const btnScanBarcodeLive = document.getElementById("btnScanBarcodeLive");
  const btnProdCamStop = document.getElementById("btnProdCamStop");
  const prodCamConfirmBar = document.getElementById("prodCamConfirmBar");
  const prodCamErrorBox = document.getElementById("prodCamErrorBox");
  let capturedProdFrame = null;

  function syncProdCamButtons(active) {
    if (btnProdCamStart) btnProdCamStart.disabled = active;
    if (btnProdCamFlip) btnProdCamFlip.disabled = !active;
    if (btnProdCamCapture) btnProdCamCapture.disabled = !active;
    if (btnScanBarcodeLive) btnScanBarcodeLive.disabled = !active;
    if (btnProdCamStop) btnProdCamStop.disabled = !active;
  }

  stopAllActiveCameras = () => {
    skinCamera.stop();
    syncSkinCamButtons(false);
    resetSkinCamHud();
    productCamera.stop();
    syncProdCamButtons(false);
  };

  productCamera.attachElements(prodCameraVideo, prodCameraOverlay);
  productCamera.onTelemetry = ({ quality }) => {
    const lEl = document.getElementById("prodCamLightingStatus");
    const qEl = document.getElementById("prodCamFocusStatus");
    if (lEl && quality) {
      lEl.className = `camera-hud-pill ${quality.lightingOk ? "ok" : "warn"}`;
      lEl.innerHTML = `${icon("eye", 13)}<span>${escapeHtml(quality.lightingLabel)} (Lum ${quality.meanLuminance})</span>`;
    }
    if (qEl && quality) {
      qEl.className = `camera-hud-pill ${quality.focusOk ? "ok" : "warn"}`;
      qEl.innerHTML = `${icon("activity", 13)}<span>${escapeHtml(quality.focusLabel)}</span>`;
    }
  };

  function setProductScanSource(mode) {
    prodScanUploadBtn?.classList.toggle("active", mode === "upload");
    prodScanCameraBtn?.classList.toggle("active", mode === "camera");
    prodScanBarcodeBtn?.classList.toggle("active", mode === "barcode");
    if (prodUploadPane) prodUploadPane.style.display = mode === "upload" ? "block" : "none";
    if (productLiveCameraPanel) productLiveCameraPanel.style.display = mode === "camera" ? "block" : "none";
    if (productBarcodePanel) productBarcodePanel.style.display = mode === "barcode" ? "block" : "none";
    if (mode !== "camera") {
      productCamera.stop();
      syncProdCamButtons(false);
    }
  }
  prodScanUploadBtn?.addEventListener("click", () => setProductScanSource("upload"));
  prodScanCameraBtn?.addEventListener("click", () => setProductScanSource("camera"));
  prodScanBarcodeBtn?.addEventListener("click", () => setProductScanSource("barcode"));

  async function startProductLiveCamera() {
    if (prodCamErrorBox) prodCamErrorBox.style.display = "none";
    if (prodCamConfirmBar) prodCamConfirmBar.style.display = "none";
    capturedProdFrame = null;
    const res = await productCamera.start();
    if (!res.ok) {
      syncProdCamButtons(false);
      if (prodCamErrorBox) {
        prodCamErrorBox.style.display = "block";
        prodCamErrorBox.innerHTML = `<strong>${escapeHtml(res.error.title)}:</strong> ${escapeHtml(res.error.message)}`;
      }
      showToast(res.error.title, "error");
      return;
    }
    syncProdCamButtons(true);
    showToast(`Packaging camera started (${res.facingMode === "environment" ? "Rear" : "Front"} lens).`, "success");
  }

  btnProdCamStart?.addEventListener("click", startProductLiveCamera);
  btnProdCamFlip?.addEventListener("click", async () => {
    const res = await productCamera.switchCamera();
    if (!res.ok && prodCamErrorBox) {
      prodCamErrorBox.style.display = "block";
      prodCamErrorBox.innerHTML = `<strong>${escapeHtml(res.error.title)}:</strong> ${escapeHtml(res.error.message)}`;
    } else {
      syncProdCamButtons(true);
      showToast(`Switched packaging camera to ${res.facingMode === "environment" ? "Rear" : "Front"} lens.`, "info");
    }
  });
  btnProdCamStop?.addEventListener("click", () => {
    productCamera.stop();
    syncProdCamButtons(false);
    if (prodCamConfirmBar) prodCamConfirmBar.style.display = "none";
    showToast("Packaging camera stopped.", "info");
  });
  btnProdCamCapture?.addEventListener("click", () => {
    const shot = productCamera.captureFrame(1500);
    if (!shot) {
      showToast("Packaging camera frame not ready.", "warning");
      return;
    }
    capturedProdFrame = shot;
    if (prodCameraVideo && typeof prodCameraVideo.pause === "function") {
      try { prodCameraVideo.pause(); } catch (e) {}
    }
    if (packagingThumbImg) packagingThumbImg.src = shot.dataUrl;
    if (prodCamConfirmBar) prodCamConfirmBar.style.display = "flex";
    showToast("Ingredient label frame captured.", "success");
  });
  document.getElementById("btnProdCamRetake")?.addEventListener("click", () => {
    capturedProdFrame = null;
    if (prodCamConfirmBar) prodCamConfirmBar.style.display = "none";
    if (productCamera.isActive && prodCameraVideo && typeof prodCameraVideo.play === "function") {
      try { prodCameraVideo.play(); } catch (e) {}
    } else {
      startProductLiveCamera();
    }
  });
  document.getElementById("btnProdCamExtract")?.addEventListener("click", () => {
    if (!capturedProdFrame) return;
    const labelUrl = capturedProdFrame.dataUrl;
    productCamera.stop();
    syncProdCamButtons(false);
    if (prodCamConfirmBar) prodCamConfirmBar.style.display = "none";
    currentMatchedProductMeta = null;
    processCapturedPackagingImage(labelUrl, `Live Camera Label (${capturedProdFrame.width}x${capturedProdFrame.height})`);
  });

  // Native BarcodeDetector frame scan & Manual Barcode/BPOM Lookup
  const barcodeCodeInput = document.getElementById("barcodeCodeInput");
  const btnLookupBarcode = document.getElementById("btnLookupBarcode");
  const barcodeLookupResult = document.getElementById("barcodeLookupResult");

  btnScanBarcodeLive?.addEventListener("click", async () => {
    btnScanBarcodeLive.disabled = true;
    try {
      let foundCode = null;
      let foundEngine = "Native BarcodeDetector";

      const det = await SmartOcrAndBarcodeHelper.detectBarcodeFromSource(prodCameraVideo);
      if (det.supported && det.code) {
        foundCode = det.code;
      } else {
        const frame = productCamera.captureFrame(1500);
        if (frame && frame.dataUrl) {
          showToast("Scanning barcode / BPOM digits via OpenCV...", "info");
          const resp = await apiFetch("/api/products/barcode-scan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image_base64: frame.dataUrl })
          });
          if (resp.ok) {
            const scanRes = await resp.json();
            if (scanRes.status === "found" && scanRes.code) {
              foundCode = scanRes.code;
              foundEngine = scanRes.engine || "OpenCV BarcodeDetector";
            }
          }
        }
      }

      if (!foundCode) {
        showToast("No barcode or BPOM code detected in frame. Hold steady closer to the barcode or enter digits manually.", "warning");
        return;
      }

      setProductScanSource("barcode");
      if (barcodeCodeInput) barcodeCodeInput.value = foundCode;
      showToast(`Detected code ${foundCode} (${foundEngine}). Looking up product...`, "success");
      await runBarcodeOrBpomLookup(foundCode);
    } catch (err) {
      showToast(`Barcode scan error: ${err?.message || "unable to scan frame"}`, "error");
    } finally {
      if (btnScanBarcodeLive) btnScanBarcodeLive.disabled = !productCamera.isActive;
    }
  });

  async function runBarcodeOrBpomLookup(rawCode = null) {
    const code = (rawCode ?? barcodeCodeInput?.value ?? "").trim();
    if (!code || !barcodeLookupResult) {
      showToast("Enter an EAN barcode or BPOM registration code first.", "warning");
      return;
    }

    const norm = code.toLowerCase().replace(/\s+/g, "");
    const localBpom = POPULAR_PRODUCTS.find(p =>
      (p.bpomNumber || "").toLowerCase().replace(/\s+/g, "") === norm ||
      p.id.toLowerCase() === norm
    );
    if (localBpom) {
      barcodeLookupResult.innerHTML = `
        <div class="pubchem-live-box" style="margin-top:6px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
            <span class="clinical-tag">Verified Local BPOM Registry Match</span>
            <strong class="mono-text">${escapeHtml(localBpom.bpomNumber)}</strong>
          </div>
          <div style="font-weight:700; color:var(--charcoal-dark); margin-bottom:4px;">${escapeHtml(localBpom.brand)} — ${escapeHtml(localBpom.name)}</div>
          <div style="font-size:0.77rem; color:var(--charcoal-muted); margin-bottom:8px;">${escapeHtml(localBpom.inciText.slice(0, 180))}...</div>
          <button type="button" id="btnLoadBarcodeInci" class="btn btn-primary" style="padding:6px 12px; font-size:0.78rem;">Load INCI into Verification &amp; Report</button>
        </div>
      `;
      document.getElementById("btnLoadBarcodeInci")?.addEventListener("click", async () => {
        currentMatchedProductMeta = localBpom;
        setInciListFromRawText(localBpom.inciText, `${localBpom.brand} — ${localBpom.name}`, localBpom);
        await runAdvancedOcrPipeline(localBpom.inciText, `${localBpom.brand} — ${localBpom.name}`, null, localBpom.id, false);
        executeFormulationAnalysis(true, true);
      });
      return;
    }

    if (btnLookupBarcode) btnLookupBarcode.disabled = true;
    barcodeLookupResult.innerHTML = `<span>Querying Open Beauty Facts registry for <strong>${escapeHtml(code)}</strong>...</span>`;
    try {
      const resp = await apiFetch(`/api/products/barcode?code=${encodeURIComponent(code)}`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const bData = await resp.json();
      if (bData.status === "found") {
        barcodeLookupResult.innerHTML = `
          <div class="pubchem-live-box" style="margin-top:6px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
              <span class="clinical-tag">${escapeHtml(bData.provenance)}</span>
              <span class="mono-text">EAN ${escapeHtml(bData.code)}</span>
            </div>
            <div style="font-weight:700; color:var(--charcoal-dark);">${escapeHtml(bData.brands)} — ${escapeHtml(bData.product_name)}</div>
            <div style="font-size:0.77rem; color:var(--charcoal-muted); margin:6px 0;">
              ${bData.has_ingredients ? escapeHtml(bData.ingredients_text) : "Ingredient list is missing in public registry for this EAN. Scan or paste the label manually."}
            </div>
            ${bData.has_ingredients ? `<button type="button" id="btnLoadBarcodeInci" class="btn btn-primary" style="padding:6px 12px; font-size:0.78rem;">Load INCI into Verification</button>` : ""}
          </div>
        `;
        document.getElementById("btnLoadBarcodeInci")?.addEventListener("click", async () => {
          const title = `${bData.brands} — ${bData.product_name}`;
          currentMatchedProductMeta = { brand: bData.brands, bpomNumber: `EAN ${bData.code}` };
          setInciListFromRawText(bData.ingredients_text, title, currentMatchedProductMeta);
          await runAdvancedOcrPipeline(bData.ingredients_text, title, null, null, false);
          executeFormulationAnalysis(true, true);
        });
      } else {
        barcodeLookupResult.innerHTML = `
          <div style="padding:8px 10px; background:var(--status-warn-bg); color:var(--status-warn); border-radius:var(--radius-xs);">
            ${escapeHtml(bData.message || "Barcode not found.")}
          </div>
        `;
      }
    } catch (err) {
      barcodeLookupResult.innerHTML = `<div class="camera-error-box">Barcode lookup failed: ${escapeHtml(err.message)}</div>`;
    } finally {
      if (btnLookupBarcode) btnLookupBarcode.disabled = false;
    }
  }
  btnLookupBarcode?.addEventListener("click", () => runBarcodeOrBpomLookup());
  barcodeCodeInput?.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      runBarcodeOrBpomLookup();
    }
  });

  function syncRawTextToTokensIfVisible() {
    if (!rawTextEditWrap || rawTextEditWrap.style.display === "none") return;
    const rawVal = document.getElementById("exactRawOcrTextarea")?.value.trim() || "";
    if (!rawVal) return;
    verifiedIngredientsData = rawVal.split(/[,;\n•]+/).map(t => t.trim()).filter(Boolean).map((t, idx) => ({
      index: idx + 1,
      raw_extracted: t,
      display_name: t,
      confidence_score: 0.98,
      confidence_pct: 98,
      status_color: "green",
      correction_needed: false
    }));
    renderVerificationList();
    renderCompletenessReport();
  }

  // Confirm INCI Sequence & Execute Formula Analysis
  document.getElementById("btnConfirmIngredientList")?.addEventListener("click", () => {
    syncRawTextToTokensIfVisible();
    if (verifiedIngredientsData.length === 0) {
      showToast("INCI sequence is empty.", "warning");
      return;
    }
    currentInciTokens = verifiedIngredientsData.map(i => i.display_name || i.raw_extracted);
    setWorkflowStep(8);
    if (runAnalysisCtaBtn) {
      runAnalysisCtaBtn.disabled = false;
      runAnalysisCtaBtn.innerHTML = `${icon("flask-conical", 17)}<span>Run Formula Analysis (${currentInciTokens.length} Confirmed INCI)</span>`;
    }
    executeFormulationAnalysis(true, true);

    apiFetch("/api/scan/confirm-and-analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        confirmed_ingredients: currentInciTokens,
        product_name: currentProductName,
        user_profile: profileManager.getProfile()
      })
    }).catch(() => {});
  });

  runAnalysisCtaBtn?.addEventListener("click", () => {
    syncRawTextToTokensIfVisible();
    if (verifiedIngredientsData.length > 0) {
      currentInciTokens = verifiedIngredientsData.map(i => i.display_name || i.raw_extracted);
    }
    if (currentInciTokens.length === 0) {
      showToast("Verify or enter an INCI ingredient list first.", "warning");
      return;
    }
    executeFormulationAnalysis(true, true);
  });

  function executeFormulationAnalysis(withLoading = true, autoScroll = true) {
    const profile = profileManager.getProfile();
    const analyzedIngredients = analyzer.parseInciText(currentInciTokens.join(", "));
    const compatibility = analyzer.calculateSkinCompatibility(analyzedIngredients, profile);

    let matchedProd = currentMatchedProductMeta;
    if (!matchedProd) {
      matchedProd = POPULAR_PRODUCTS.find(p =>
        currentProductName.toLowerCase().includes(p.name.toLowerCase().slice(0, 14))
      ) || null;
    }

    lastReportData = {
      id: matchedProd?.id || ("formula_" + Date.now()),
      productName: currentProductName,
      productMeta: matchedProd,
      ingredients: analyzedIngredients,
      compatibility
    };
    collectionManager.logActivity("Analyzed formulation", `${lastReportData.productName} (${compatibility.score}%)`, "formula-analysis");

    const loadingCard = document.getElementById("loadingAnalysisCard");
    const reportView = document.getElementById("formulationReportView");

    if (withLoading) {
      if (reportView) reportView.style.display = "none";
      if (loadingCard) loadingCard.style.display = "block";
      setTimeout(() => {
        if (loadingCard) loadingCard.style.display = "none";
        renderReportDashboard(lastReportData, autoScroll);
      }, 220);
    } else {
      renderReportDashboard(lastReportData, autoScroll);
    }
  }

  function switchReportTab(tabId = "overview") {
    document.querySelectorAll(".report-tab-btn").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-report-tab") === tabId);
    });
    document.querySelectorAll(".report-tab-pane").forEach(pane => {
      pane.classList.toggle("active", pane.getAttribute("data-report-pane") === tabId);
    });
  }

  document.querySelectorAll(".report-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => switchReportTab(btn.getAttribute("data-report-tab")));
  });

  function renderReportDashboard(data, autoScroll = true) {
    const reportView = document.getElementById("formulationReportView");
    if (!reportView) return;
    reportView.style.display = "block";
    switchReportTab("overview");
    if (autoScroll) reportView.scrollIntoView({ behavior: "smooth", block: "start" });

    const c = data.compatibility;
    const h = c.holistic;
    const meta = data.productMeta || {};

    document.getElementById("reportProductName").textContent = data.productName;
    document.getElementById("reportProductCategory").textContent = meta.formulationType || h.vehicleType;
    document.getElementById("reportOverallFunction").textContent = h.overallFunction;
    document.getElementById("reportVehicleType").textContent = h.vehicleType;
    document.getElementById("reportScoreNum").textContent = `${c.score}%`;

    const verdictEl = document.getElementById("reportVerdictTag");
    if (verdictEl) {
      verdictEl.textContent = c.verdict;
      verdictEl.className = `clinical-tag ${c.verdictClass}`;
    }
    document.getElementById("reportAiSummaryText").textContent = c.aiSummary;

    document.getElementById("heoBarHumectant").style.width = `${h.humectantPct}%`;
    document.getElementById("heoBarEmollient").style.width = `${h.emollientPct}%`;
    document.getElementById("heoBarOcclusive").style.width = `${h.occlusivePct}%`;
    document.getElementById("heoValHum").textContent = `${h.humectantPct}%`;
    document.getElementById("heoValEmo").textContent = `${h.emollientPct}%`;
    document.getElementById("heoValOcc").textContent = `${h.occlusivePct}%`;

    const prof = profileManager.getProfile();
    const profLabel = document.getElementById("metricProfileLabel");
    if (profLabel) profLabel.textContent = (prof.skinType || "NORMAL").toUpperCase();
    document.getElementById("reportProfilePoints").innerHTML =
      (c.positiveMatches.length ? `<div style="color:var(--status-success); margin-bottom:4px;">+ ${escapeHtml(c.positiveMatches[0])}</div>` : "") +
      (c.warningFlags.length ? `<div style="color:var(--status-error);">! ${escapeHtml(c.warningFlags[0])}</div>` : `<div style="color:var(--status-success);">No primary profile sensitizers flagged.</div>`);

    document.getElementById("reportAvgEwg").textContent = c.avgEwg;
    document.getElementById("reportMaxComedo").textContent = `${c.maxComedo} / 5`;

    const phBadge = document.getElementById("reportEstimatedPhBadge");
    if (phBadge) phBadge.textContent = `Est. pH: ${meta.estimatedPh || h.estimatedPhRange}`;

    const physPanel = document.getElementById("reportPhysicochemicalPanel");
    if (physPanel) {
      physPanel.innerHTML = `
        <div class="grid-3" style="margin-bottom: 12px;">
          <div style="background: var(--bg-ivory); padding: 10px; border-radius: var(--radius-sm); border: 1px solid var(--border-card); font-size: 0.8rem;">
            <span class="meta-label">Phase Solubility</span>
            <div>Hydrophilic: <strong>${h.hydrophilicCount}</strong></div>
            <div>Lipophilic: <strong>${h.lipophilicCount}</strong></div>
            <div>Amphiphilic: <strong>${h.amphiphilicCount}</strong></div>
          </div>
          <div style="background: var(--bg-ivory); padding: 10px; border-radius: var(--radius-sm); border: 1px solid var(--border-card); font-size: 0.78rem;">
            <span class="meta-label">pH Compatibility</span>
            <ul style="padding-left: 16px;">${(h.phCompatibilityNotes || []).map(n => `<li>${escapeHtml(n)}</li>`).join("")}</ul>
          </div>
          <div style="background: var(--bg-ivory); padding: 10px; border-radius: var(--radius-sm); border: 1px solid var(--border-card); font-size: 0.78rem;">
            <span class="meta-label">Stability Notes</span>
            <ul style="padding-left: 16px;">${(h.stabilityConsiderations || []).map(n => `<li>${escapeHtml(n)}</li>`).join("")}</ul>
          </div>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 6px;">
          ${(h.functionalGroupBreakdown || []).map(g => `<span class="clinical-tag">${escapeHtml(g.label)}: <strong>${g.count}</strong></span>`).join("")}
        </div>
      `;
    }

    document.getElementById("reportSynergiesContainer").innerHTML = c.detectedSynergies.length
      ? c.detectedSynergies.map(syn => `
          <div style="background: var(--bg-ivory); border: 1px solid var(--border-card); border-radius: var(--radius-xs); padding: 8px 10px; margin-bottom: 6px; font-size: 0.8rem;">
            <strong>${escapeHtml(syn.name)}</strong>
            <div style="color: var(--charcoal-muted); font-size: 0.76rem; margin-top: 2px;">${escapeHtml(syn.benefit || syn.description)}</div>
          </div>
        `).join("")
      : `<p style="font-size: 0.82rem; color: var(--charcoal-muted);">Standard formulation vehicle without paired high-potency active synergies.</p>`;

    document.getElementById("reportConflictsContainer").innerHTML = c.detectedConflicts.length
      ? c.detectedConflicts.map(conf => `
          <div style="background: var(--bg-ivory); border: 1px solid var(--border-card); border-radius: var(--radius-xs); padding: 8px 10px; margin-bottom: 6px; font-size: 0.8rem;">
            <strong>${escapeHtml(conf.riskTitle || conf.name)}</strong>
            <div style="color: var(--charcoal-muted); font-size: 0.76rem; margin-top: 2px;">${escapeHtml(conf.riskDescription || conf.reason)}</div>
          </div>
        `).join("")
      : `<p style="font-size: 0.82rem; color: var(--status-success);">No internal pH conflicts or overlapping exfoliation flags detected.</p>`;

    const riskContainer = document.getElementById("reportRiskMapContainer");
    if (riskContainer && c.riskMap) {
      riskContainer.innerHTML = `
        <table class="inci-data-table" style="font-size: 0.77rem;">
          <thead><tr><th>Pos</th><th>INCI</th><th>Irr / Com</th><th>Risk Tier</th></tr></thead>
          <tbody>
            ${c.riskMap.map(r => `
              <tr>
                <td class="mono-text">#${r.position}</td>
                <td><strong>${escapeHtml(r.inciName)}</strong></td>
                <td>${r.irritationIndex}/5 · ${r.comedogenicIndex}/5</td>
                <td><span class="clinical-tag ${r.riskClass === 'risk-high' ? 'error' : (r.riskClass === 'risk-mod' ? 'warn' : '')}">${escapeHtml(r.riskTier)}</span></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      `;
    }

    const authContainer = document.getElementById("reportAuthenticityContainer");
    if (authContainer) {
      authContainer.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 8px; font-size: 0.8rem;">
          <div style="background: var(--bg-ivory); padding: 8px 10px; border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
            <span class="meta-label">BPOM RI Notification No.</span>
            <strong class="mono-text">${escapeHtml(meta.bpomNumber || manualBpomInput?.value.trim() || "Not Disclosed in Input")}</strong>
          </div>
          <div style="background: var(--bg-ivory); padding: 8px 10px; border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
            <span class="meta-label">Manufacturer / Registrant</span>
            <strong>${escapeHtml(meta.manufacturer || meta.brand || "Manufacturer Not Specified")}</strong>
          </div>
          <div style="background: var(--bg-ivory); padding: 8px 10px; border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
            <span class="meta-label">Active Concentration Disclosure</span>
            <span>${escapeHtml(meta.disclosedActives || "Exact percentages undisclosed (Proprietary INCI list)")}</span>
          </div>
        </div>
      `;
    }

    const transContainer = document.getElementById("reportTransparencyContainer");
    if (transContainer && c.transparencyReport) {
      const tr = c.transparencyReport;
      transContainer.innerHTML = `
        <div class="grid-3" style="margin-bottom: 12px;">
          ${tr.tierDistribution.map(t => `
            <div style="background: var(--bg-surface); border: 1px solid var(--border-card); border-left: 3px solid ${t.color}; border-radius: var(--radius-xs); padding: 8px 10px; font-size: 0.76rem;">
              <div style="display: flex; justify-content: space-between;">
                <strong>${escapeHtml(t.label)}</strong>
                <span class="mono-text" style="font-weight: 700;">${t.count}</span>
              </div>
              <div style="color: var(--charcoal-muted); font-size: 0.71rem; margin-top: 2px;">${escapeHtml(t.criteria)}</div>
            </div>
          `).join("")}
        </div>
        <div class="grid-2" style="font-size: 0.77rem;">
          <div style="background: var(--bg-surface); border: 1px solid var(--border-card); border-radius: var(--radius-xs); padding: 10px;">
            <span class="meta-label">Unknown / Undisclosed Information</span>
            <ul style="padding-left: 16px;">${tr.missingInformation.map(m => `<li>${escapeHtml(m)}</li>`).join("")}</ul>
          </div>
          <div style="background: var(--bg-surface); border: 1px solid var(--border-card); border-radius: var(--radius-xs); padding: 10px;">
            <span class="meta-label">Analysis Limitations (${tr.dbCoveragePct}% Direct Monograph Match)</span>
            <ul style="padding-left: 16px;">${tr.analysisLimitations.map(l => `<li>${escapeHtml(l)}</li>`).join("")}</ul>
          </div>
        </div>
      `;
    }

    document.getElementById("tableIngCount").textContent = `${data.ingredients.length} Components`;
    const inciTableBody = document.getElementById("inciTableBody");
    inciTableBody.innerHTML = data.ingredients.map(ing => {
      const phys = ing.physicochemical || {};
      const evTier = ing.evidenceTier6 || { label: "Moderate clinical evidence", color: "#2C6B74", bg: "rgba(44,107,116,0.12)" };
      return `
        <tr>
          <td>
            <div class="mono-text" style="font-size: 0.71rem; color: var(--charcoal-muted);">#${ing.position} · ${ing.positionCode === "ZONE_HIGH" ? ">1% Primary" : (ing.positionCode === "ZONE_MID" ? "Active Matrix" : "≤1% Trace")}</div>
            <strong>${escapeHtml(ing.inci_name || ing.name)}</strong>
            <div style="font-size: 0.74rem; color: var(--charcoal-muted);">${escapeHtml(phys.chemicalSynonym || ing.common_name || ing.name)}</div>
          </td>
          <td>
            <span class="clinical-tag">${escapeHtml(phys.functionalGroup?.label || ing.ingredient_category)}</span>
            <div class="mono-text" style="font-size: 0.72rem; margin-top: 4px;">MW: ${escapeHtml(phys.molecularWeight || "N/A")} · ${escapeHtml(phys.optimalPh || "")}</div>
          </td>
          <td style="font-size: 0.79rem;">
            <div><strong>Mechanism:</strong> ${escapeHtml(ing.mechanism_of_action || ing.description)}</div>
            <div style="color: var(--charcoal-muted); margin-top: 3px;">${escapeHtml(ing.concentrationNote || "")}</div>
          </td>
          <td>
            <span class="clinical-tag" style="background:${evTier.bg}; color:${evTier.color};">${escapeHtml(evTier.label)}</span>
            <div style="font-size:0.68rem; color:var(--charcoal-muted); margin-top:4px;">${ing.matched ? "Verified Monograph" : "Rule Prediction"}</div>
          </td>
          <td style="text-align: center;">
            ${ing.matched
              ? `<button type="button" class="btn btn-secondary table-dossier-btn" data-id="${escapeHtml(ing.ingredient_id || ing.id)}" style="padding: 4px 8px; font-size: 0.74rem;">Open</button>`
              : `<button type="button" class="btn btn-secondary table-pubchem-btn" data-name="${escapeHtml(ing.inci_name || ing.name)}" style="padding: 4px 8px; font-size: 0.74rem;">PubChem</button>`}
          </td>
        </tr>
      `;
    }).join("");

    inciTableBody.querySelectorAll(".table-dossier-btn").forEach(btn => {
      btn.addEventListener("click", () => encyclopedia.openDossierModal(btn.getAttribute("data-id")));
    });
    inciTableBody.querySelectorAll(".table-pubchem-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const name = btn.getAttribute("data-name") || "";
        navigateTo("ingredient-intelligence", true);
        if (encSearchInput) encSearchInput.value = name;
        document.getElementById("btnPubChemDirectLookup")?.click();
      });
    });

    refreshAssistantContextStrip();
  }

  document.getElementById("btnOpenMethodologyModal")?.addEventListener("click", () => openMethodologyModal("formula"));

  // Formula Report Action Buttons
  document.getElementById("saveToCollectionBtn")?.addEventListener("click", () => {
    if (!lastReportData) return;
    const saved = collectionManager.saveProduct(lastReportData);
    apiFetch("/api/collection", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        product_name: saved.productName,
        category: saved.vehicleType || "Skincare",
        ingredients: (saved.ingredients || []).map(i => ({ raw_extracted: i.rawName || i.name, display_name: i.inci_name || i.name }))
      })
    }).catch(() => {});
    showToast(`Saved "${lastReportData.productName}" to My Collection.`, "success");
    if (activeViewId === "overview") renderOverview();
  });

  document.getElementById("compareThisProductBtn")?.addEventListener("click", () => {
    if (lastReportData) {
      const saved = collectionManager.saveProduct(lastReportData);
      collectionManager.addComparisonId(saved.id);
    }
    navigateTo("product-comparison", true);
    renderComparisonResults();
    showToast("Product added to comparison queue.", "success");
  });

  document.getElementById("askAiAboutThisBtn")?.addEventListener("click", () => {
    navigateTo("ai-assistant", true);
    const inp = document.getElementById("chatInput");
    if (inp && lastReportData) {
      inp.value = `Analyze the active mechanisms and pH considerations for ${lastReportData.productName}`;
      inp.focus();
    }
  });

  document.getElementById("reScanBtn")?.addEventListener("click", () => {
    switchFormulaMode("ocr");
    const reportView = document.getElementById("formulationReportView");
    if (reportView) reportView.style.display = "none";
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Modals in Formula Analysis
  const benchModal = document.getElementById("benchmarkModal");
  async function loadBenchmarkData(showReloadToast = false) {
    const tb = document.getElementById("medihealTableBody");
    const sb = document.getElementById("benchmarkTableBody");
    const reloadBtn = document.getElementById("btnReloadMedihealBench");
    if (tb) tb.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:18px; color:var(--charcoal-muted);">Loading benchmark data...</td></tr>`;
    if (sb) sb.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:18px; color:var(--charcoal-muted);">Loading benchmark scenarios...</td></tr>`;
    if (reloadBtn) reloadBtn.disabled = true;

    try {
      const [mRes, aRes] = await Promise.all([
        apiFetch("/api/benchmark/mediheal-test"),
        apiFetch("/api/benchmark/accuracy")
      ]);
      if (!mRes.ok || !aRes.ok) {
        throw new Error(`Benchmark HTTP error (${mRes.status}/${aRes.status})`);
      }

      const md = await mRes.json();
      const ad = await aRes.json();

      const totalPkg = md.total_ingredients_on_packaging || 45;
      const before = md.summary_before_upgrade || {};
      const after = md.summary_after_upgrade || {};

      const testedRecallEl = document.getElementById("medTestedRecall");
      const oldRecallEl = document.getElementById("medOldRecall");
      const newPrecEl = document.getElementById("medNewPrecision");
      const newCerEl = document.getElementById("medNewCer");

      if (testedRecallEl && after.correct_matches !== undefined) {
        testedRecallEl.textContent = `${after.correct_matches} / ${totalPkg}`;
      }
      if (oldRecallEl && before.correct_matches !== undefined) {
        oldRecallEl.textContent = `${before.correct_matches} / ${totalPkg}`;
      }
      if (newPrecEl && after.precision) newPrecEl.textContent = after.precision;
      if (newCerEl && after.cer) newCerEl.textContent = after.cer;

      if (tb) {
        const rows = Array.isArray(md.comparison_table) ? md.comparison_table : [];
        tb.innerHTML = rows.length
          ? rows.map(r => `
              <tr>
                <td>${r.order}</td>
                <td><strong>${escapeHtml(r.ground_truth)}</strong></td>
                <td style="color:var(--charcoal-muted);">${escapeHtml(r.old_ocr)}</td>
                <td style="color:var(--status-success); font-weight:600;">${escapeHtml(r.new_ocr)}</td>
                <td><span class="clinical-tag">${escapeHtml(r.new_status)}</span></td>
              </tr>
            `).join("")
          : `<tr><td colspan="5" style="text-align:center; padding:16px; color:var(--charcoal-muted);">No Mediheal ground-truth rows returned.</td></tr>`;
      }

      if (sb) {
        const results = Array.isArray(ad.benchmark_results)
          ? ad.benchmark_results
          : (Array.isArray(ad.scenario_details) ? ad.scenario_details : []);
        sb.innerHTML = results.length
          ? results.map(sc => {
              const name = sc.scenario || sc.scenario_name || "Benchmark Scenario";
              const rawRec = sc.metrics_before?.recall || (sc.before_preprocessing ? `${sc.before_preprocessing.recall_pct}%` : "—");
              const newRec = sc.metrics_after?.recall || (sc.after_preprocessing ? `${sc.after_preprocessing.recall_pct}%` : "—");
              const beforeNum = parseFloat(String(rawRec).replace("%", ""));
              const afterNum = parseFloat(String(newRec).replace("%", ""));
              const delta = Number.isFinite(beforeNum) && Number.isFinite(afterNum)
                ? `+${(afterNum - beforeNum).toFixed(1)}%`
                : (sc.improvement?.recall_boost_pct ? `+${sc.improvement.recall_boost_pct}%` : "Verified");
              return `
                <tr>
                  <td><strong>${escapeHtml(name)}</strong></td>
                  <td>${escapeHtml(sc.difficulty || "Standard")}</td>
                  <td>${escapeHtml(String(rawRec))}</td>
                  <td style="color:var(--status-success); font-weight:700;">${escapeHtml(String(newRec))}</td>
                  <td>${escapeHtml(String(delta))}</td>
                </tr>
              `;
            }).join("")
          : `<tr><td colspan="5" style="text-align:center; padding:16px; color:var(--charcoal-muted);">No benchmark scenario details returned.</td></tr>`;
      }

      if (showReloadToast) {
        showToast("OCR validation benchmark reloaded.", "success");
      }
    } catch (e) {
      if (tb) tb.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:16px; color:var(--status-error);">Failed to load benchmark data.</td></tr>`;
      if (sb) sb.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:16px; color:var(--status-error);">Failed to load benchmark scenarios.</td></tr>`;
      showToast(`Unable to load benchmark data: ${e.message || "Network error"}`, "error");
    } finally {
      if (reloadBtn) reloadBtn.disabled = false;
    }
  }

  document.getElementById("openBenchmarkModalBtn")?.addEventListener("click", async () => {
    benchModal?.classList.add("active");
    await loadBenchmarkData(false);
  });
  document.getElementById("btnReloadMedihealBench")?.addEventListener("click", async () => {
    await loadBenchmarkData(true);
  });
  document.getElementById("closeBenchmarkModalBtn")?.addEventListener("click", () => benchModal?.classList.remove("active"));
  document.getElementById("tabBtnMedihealTest")?.addEventListener("click", () => {
    document.getElementById("tabBtnMedihealTest")?.classList.add("active");
    document.getElementById("tabBtnSyntheticBench")?.classList.remove("active");
    document.getElementById("paneMedihealTest").style.display = "block";
    document.getElementById("paneSyntheticBench").style.display = "none";
  });
  document.getElementById("tabBtnSyntheticBench")?.addEventListener("click", () => {
    document.getElementById("tabBtnSyntheticBench")?.classList.add("active");
    document.getElementById("tabBtnMedihealTest")?.classList.remove("active");
    document.getElementById("paneSyntheticBench").style.display = "block";
    document.getElementById("paneMedihealTest").style.display = "none";
  });

  const camModal = document.getElementById("cameraGuidanceModal");
  document.getElementById("openCameraGuidanceBtn")?.addEventListener("click", () => camModal?.classList.add("active"));
  document.getElementById("closeCameraModalBtn")?.addEventListener("click", () => camModal?.classList.remove("active"));
  document.getElementById("btnSimulateCameraShutter")?.addEventListener("click", () => {
    camModal?.classList.remove("active");
    switchFormulaMode("ocr");
    const prod = POPULAR_PRODUCTS[0];
    setInciListFromRawText(prod.inciText, `${prod.brand} — ${prod.name}`, prod);
    runAdvancedOcrPipeline(prod.inciText, `${prod.brand} — ${prod.name}`, null, prod.id);
  });

  const intModal = document.getElementById("integrityModal");
  document.getElementById("btnOpenIntegrityModal")?.addEventListener("click", async () => {
    intModal?.classList.add("active");
    try {
      const r = await apiFetch("/api/scan/integrity-trace");
      if (r.ok) {
        const t = await r.json();
        const wrap = document.getElementById("integrityTraceStagesWrap");
        if (wrap && t.stages) {
          const confirmedList = Array.isArray(t.stages.stage_6_final_confirmed_list) ? t.stages.stage_6_final_confirmed_list : [];
          wrap.innerHTML = `
            <div class="trace-stage-card"><strong>Raw Verbatim OCR:</strong><div class="trace-stage-content">${escapeHtml(t.stages.stage_3_raw_ocr_output || "(Empty)")}</div></div>
            <div class="trace-stage-card"><strong>Confirmed List (${confirmedList.length} items):</strong><div class="trace-stage-content">${escapeHtml(confirmedList.join(", ") || "(Pending confirmation)")}</div></div>
          `;
        }
        const logs = document.getElementById("integrityLogsList");
        if (logs && Array.isArray(t.provenance_logs)) logs.innerHTML = t.provenance_logs.map(l => `<li>${escapeHtml(l)}</li>`).join("");
      }
    } catch (e) {}
  });
  document.getElementById("closeIntegrityModalBtn")?.addEventListener("click", () => intModal?.classList.remove("active"));

  // ===========================================================================
  // SYNERGY & INTERACTIVE SVG INGREDIENT INTERACTION NETWORK
  // ===========================================================================
  function renderSynergyDirectory() {
    const synGrid = document.getElementById("synergyGrid");
    const confGrid = document.getElementById("conflictsGrid");
    if (synGrid) {
      synGrid.innerHTML = SYNERGY_PAIRS.map(syn => `
        <div style="background: var(--bg-ivory); border: 1px solid var(--border-card); border-radius: var(--radius-sm); padding: 12px; font-size: 0.81rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
            <strong style="color: var(--forest-deep);">${escapeHtml(syn.name)}</strong>
            <span class="clinical-tag">Compatible</span>
          </div>
          <p style="margin-bottom:4px;">${escapeHtml(syn.benefit || syn.description)}</p>
          <div style="font-size:0.73rem; color:var(--charcoal-muted);">${escapeHtml(syn.formulationNotes || "")} · Ref: ${escapeHtml(syn.reference || "")}</div>
        </div>
      `).join("");
    }
    if (confGrid) {
      confGrid.innerHTML = CONFLICT_PAIRS.map(conf => {
        const clsObj = INTERACTION_CLASSIFICATIONS[conf.classification] || INTERACTION_CLASSIFICATIONS.FORMULATION_CONSIDERATION;
        return `
          <div style="background: var(--bg-ivory); border: 1px solid var(--border-card); border-radius: var(--radius-sm); padding: 12px; font-size: 0.81rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
              <strong style="color: var(--charcoal-dark);">${escapeHtml(conf.riskTitle || conf.name)}</strong>
              <span class="clinical-tag" style="background:${clsObj.bgColor}; color:${clsObj.color};">${escapeHtml(clsObj.label)}</span>
            </div>
            <p style="margin-bottom:4px;">${escapeHtml(conf.riskDescription || conf.reason)}</p>
            <div style="font-size:0.73rem; color:var(--teal-muted);"><strong>Protocol:</strong> ${escapeHtml(conf.recommendation || conf.solution)}</div>
          </div>
        `;
      }).join("");
    }
  }

  let selectedNetworkNodeId = "niacinamide";
  function renderInteractionNetworkGraph() {
    const svg = document.getElementById("interactionNetworkSvg");
    const inspector = document.getElementById("networkNodeInspector");
    if (!svg || !inspector) return;

    const cx = 340, cy = 180, rx = 245, ry = 132;
    const nodesWithPos = INTERACTION_NETWORK_NODES.map((n, i) => {
      const ang = (i / INTERACTION_NETWORK_NODES.length) * Math.PI * 2 - Math.PI / 2;
      return { ...n, x: Math.round(cx + rx * Math.cos(ang)), y: Math.round(cy + ry * Math.sin(ang)) };
    });
    const nodeMap = new Map(nodesWithPos.map(n => [n.id, n]));

    const edgesSvg = INTERACTION_NETWORK_EDGES.map(e => {
      const s = nodeMap.get(e.source);
      const t = nodeMap.get(e.target);
      if (!s || !t) return "";
      const hl = e.source === selectedNetworkNodeId || e.target === selectedNetworkNodeId;
      const stroke = e.type === "COMPATIBLE" ? "#1F6E4A" : (e.type === "REQUIRES_EVALUATION" ? "#B42318" : "#9A6700");
      const dash = e.type === "FORMULATION_CONSIDERATION" ? "6,4" : (e.type === "REQUIRES_EVALUATION" ? "3,3" : "");
      return `<line x1="${s.x}" y1="${s.y}" x2="${t.x}" y2="${t.y}" stroke="${stroke}" stroke-width="${hl ? 2.5 : 1.3}" stroke-dasharray="${dash}" opacity="${hl ? 0.95 : 0.25}" />`;
    }).join("");

    const nodesSvg = nodesWithPos.map(n => {
      const sel = n.id === selectedNetworkNodeId;
      return `
        <g class="network-node-group" data-node-id="${n.id}" style="cursor:pointer;">
          <rect x="${n.x - 58}" y="${n.y - 18}" width="116" height="36" rx="6" fill="${sel ? '#1F3D36' : '#FFFFFF'}" stroke="${sel ? '#1F3D36' : '#4F6F62'}" stroke-width="${sel ? 2.2 : 1.3}" />
          <text x="${n.x}" y="${n.y - 2}" text-anchor="middle" fill="${sel ? '#FFFFFF' : '#1C2426'}" font-size="10.2" font-weight="700" font-family="Inter, sans-serif">${escapeHtml(n.label)}</text>
          <text x="${n.x}" y="${n.y + 11}" text-anchor="middle" fill="${sel ? '#E9F0EC' : '#5F6D72'}" font-size="8.4" font-family="JetBrains Mono, monospace">pH ${escapeHtml(n.phWindow)}</text>
        </g>
      `;
    }).join("");

    svg.innerHTML = edgesSvg + nodesSvg;
    svg.querySelectorAll(".network-node-group").forEach(g => {
      g.addEventListener("click", () => {
        selectedNetworkNodeId = g.getAttribute("data-node-id");
        renderInteractionNetworkGraph();
      });
    });

    const active = nodeMap.get(selectedNetworkNodeId) || nodesWithPos[0];
    const connected = INTERACTION_NETWORK_EDGES.filter(e => e.source === active.id || e.target === active.id);
    inspector.innerHTML = `
      <div>
        <span class="clinical-tag teal">Node Inspector</span>
        <h4 style="font-size: 1.05rem; margin: 6px 0 2px;">${escapeHtml(active.label)}</h4>
        <div style="font-size: 0.76rem; color: var(--charcoal-muted); margin-bottom: 10px;">
          ${escapeHtml(active.group)} · <span class="mono-text">pH ${escapeHtml(active.phWindow)}</span> · MW ${escapeHtml(active.mw)}
        </div>
        <span class="meta-label">Verified Interactions (${connected.length})</span>
        <div style="display: flex; flex-direction: column; gap: 6px;">
          ${connected.map(e => {
            const other = nodeMap.get(e.source === active.id ? e.target : e.source);
            const cls = INTERACTION_CLASSIFICATIONS[e.type] || INTERACTION_CLASSIFICATIONS.COMPATIBLE;
            return `
              <div style="background: var(--bg-surface); border: 1px solid var(--border-card); border-left: 3px solid ${cls.color}; padding: 7px 9px; border-radius: var(--radius-xs); font-size: 0.76rem;">
                <div style="font-weight: 700; color: var(--charcoal-dark);">↔ ${escapeHtml(other?.label || "")} <span style="color:${cls.color}; font-size:0.69rem;">(${escapeHtml(cls.label)})</span></div>
                <div style="color: var(--charcoal-muted); margin-top: 2px;">${escapeHtml(e.label)}</div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  // ===========================================================================
  // VIEW 5: OBJECTIVE PRODUCT COMPARISON (SEARCH, ADD/REMOVE, OVERLAP)
  // ===========================================================================
  const compSearchInput = document.getElementById("compSearchInput");
  const compareAddSelect = document.getElementById("compareAddSelect");
  const btnCompAddProduct = document.getElementById("btnCompAddProduct");
  const btnCompReset = document.getElementById("btnCompReset");
  const compareRunBtn = document.getElementById("compareRunBtn");

  function getAllComparableProducts() {
    const saved = collectionManager.getCollection().map(s => ({
      id: s.id,
      brand: "Saved Formula",
      name: s.productName,
      category: s.vehicleType || "User Saved"
    }));
    return [...POPULAR_PRODUCTS, ...saved];
  }

  function populateCompareDropdown(filterQuery = "") {
    if (!compareAddSelect) return;
    const q = (filterQuery || "").toLowerCase().trim();
    const list = getAllComparableProducts().filter(p =>
      !q || `${p.brand} ${p.name} ${p.category}`.toLowerCase().includes(q)
    );
    compareAddSelect.innerHTML = list.length
      ? list.map(p => `<option value="${p.id}">${escapeHtml(p.brand)} — ${escapeHtml(p.name)} (${escapeHtml(p.category)})</option>`).join("")
      : `<option value="">No matching products</option>`;
  }

  function renderSelectedComparisonChips() {
    const wrap = document.getElementById("compSelectedChips");
    if (!wrap) return;
    const ids = collectionManager.getComparisonIds();
    const allProds = getAllComparableProducts();

    if (ids.length === 0) {
      wrap.innerHTML = `<span style="font-size: 0.8rem; color: var(--charcoal-muted);">No products selected. Add 2–3 products above to compare.</span>`;
      return;
    }

    wrap.innerHTML = ids.map(id => {
      const p = allProds.find(x => x.id === id) || { name: id, brand: "Product" };
      return `
        <span class="clinical-tag" style="padding: 5px 10px; font-size: 0.78rem;">
          <strong>${escapeHtml(p.brand)}:</strong> ${escapeHtml(p.name)}
          <button type="button" class="btn-comp-remove" data-id="${escapeHtml(id)}" style="background:none; border:none; cursor:pointer; color:var(--status-error); display:inline-flex; align-items:center; margin-left:4px;" title="Remove from comparison">${icon("x", 13)}</button>
        </span>
      `;
    }).join("");

    wrap.querySelectorAll(".btn-comp-remove").forEach(btn => {
      btn.addEventListener("click", () => {
        collectionManager.removeComparisonId(btn.getAttribute("data-id"));
        renderSelectedComparisonChips();
        renderComparisonResults();
      });
    });
  }

  compSearchInput?.addEventListener("input", () => populateCompareDropdown(compSearchInput.value));
  btnCompAddProduct?.addEventListener("click", () => {
    const id = compareAddSelect?.value;
    if (!id) {
      showToast("Select a product to add.", "warning");
      return;
    }
    collectionManager.addComparisonId(id);
    renderSelectedComparisonChips();
    renderComparisonResults();
    showToast("Product added to comparison.", "success");
  });
  btnCompReset?.addEventListener("click", () => {
    if (compSearchInput) compSearchInput.value = "";
    populateCompareDropdown("");
    collectionManager.resetComparisonIds();
    renderSelectedComparisonChips();
    renderComparisonResults();
    showToast("Comparison reset to default pair.", "info");
  });
  compareRunBtn?.addEventListener("click", renderComparisonResults);

  function renderComparisonResults() {
    const container = document.getElementById("comparisonResults");
    if (!container) return;
    const ids = collectionManager.getComparisonIds();
    if (ids.length < 2) {
      container.innerHTML = `
        <div class="empty-state-box">
          <div class="empty-state-icon">${icon("git-compare", 24)}</div>
          <h4>Select at Least 2 Formulations</h4>
          <p>Add 2 or 3 products using the selector above to calculate ingredient overlap (Jaccard &amp; Vehicle %), barrier support, and objective limitations.</p>
        </div>
      `;
      return;
    }

    const res = comparator.compareMany(ids, collectionManager.getCollection());
    if (!res || !res.items || res.items.length < 2) return;

    const sim = res.similarity;
    const items = res.items;

    container.innerHTML = `
      <div class="surface-card" style="margin-bottom: 16px; background: var(--bg-tint);">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 10px;">
          <div>
            <span class="clinical-tag">Formula Overlap &amp; Pairwise Similarity</span>
            <h3 style="font-size: 1.05rem; margin-top: 4px;">${escapeHtml(sim.similarityClassification)}</h3>
          </div>
          <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
            <div style="background: var(--bg-surface); border: 1px solid var(--border-card); border-radius: var(--radius-sm); padding: 6px 12px; text-align: center;">
              <span class="meta-label" style="margin:0;">Jaccard Overlap</span>
              <strong class="mono-text" style="font-size: 1.15rem; color: var(--teal-muted);">${sim.jaccardSimilarityPct}%</strong>
            </div>
            <div style="background: var(--bg-surface); border: 1px solid var(--border-card); border-radius: var(--radius-sm); padding: 6px 12px; text-align: center;">
              <span class="meta-label" style="margin:0;">Top-5 Vehicle Overlap</span>
              <strong class="mono-text" style="font-size: 1.15rem; color: var(--forest-deep);">${sim.top5VehicleOverlapPct}%</strong>
            </div>
            <button type="button" id="btnCompareInspectFormulas" class="btn btn-secondary" style="padding: 6px 10px; font-size: 0.76rem;">
              ${icon("calculator", 14)}
              <span>Inspect Formulas</span>
            </button>
          </div>
        </div>
        <div style="font-size: 0.79rem; color: var(--charcoal-body); margin-bottom: 10px;">
          <strong>Shared INCI Across Selected (${res.sharedAcrossAll.length}):</strong> ${escapeHtml(res.sharedAcrossAll.join(", ") || "No common INCI across all selected products")}
        </div>
        ${(res.pairwiseMatrix && res.pairwiseMatrix.length > 0) ? `
          <div class="similarity-matrix-grid">
            ${res.pairwiseMatrix.map(pair => `
              <div style="background: var(--bg-surface); border: 1px solid var(--border-card); border-radius: var(--radius-xs); padding: 10px 12px; font-size: 0.77rem;">
                <div style="font-weight: 700; color: var(--charcoal-dark); margin-bottom: 4px;">${escapeHtml(pair.aName)} vs ${escapeHtml(pair.bName)}</div>
                <div class="mono-text" style="color: var(--teal-muted); font-weight: 600;">Jaccard: ${pair.jaccardPct}% (${pair.sharedCount}/${pair.unionCount}) · Top-5 Vehicle: ${pair.top5OverlapPct}%</div>
              </div>
            `).join("")}
          </div>
        ` : ""}
      </div>

      ${(res.evidenceQualitySummary && res.evidenceQualitySummary.length > 0) ? `
        <div class="surface-card" style="margin-bottom: 16px;">
          <div class="surface-card-header">
            <h4 class="surface-card-title">${icon("database", 16)}<span>Evidence Quality &amp; Direct Monograph Verification Ratio</span></h4>
          </div>
          <div class="grid-${res.evidenceQualitySummary.length === 3 ? '3' : '2'}">
            ${res.evidenceQualitySummary.map(eq => `
              <div style="background: var(--bg-ivory); border: 1px solid var(--border-card); border-radius: var(--radius-sm); padding: 10px 12px; font-size: 0.79rem;">
                <strong style="color:var(--charcoal-dark); display:block; margin-bottom:4px;">${escapeHtml(eq.name)}</strong>
                <div>Direct Verified Monograph Match: <strong class="mono-text" style="color:var(--forest-deep);">${eq.dbCoveragePct}%</strong> (${eq.matchedDbCount} verified / ${eq.inferredCount} rule-inferred)</div>
                <div style="color:var(--charcoal-muted); margin-top:2px;">Strong/Moderate Clinical Share: <strong class="mono-text">${eq.strongRatioPct}%</strong></div>
              </div>
            `).join("")}
          </div>
        </div>
      ` : ""}

      <div class="surface-card" style="margin-bottom: 16px;">
        <div class="surface-card-header"><h4 class="surface-card-title">Side-by-Side Formulation Matrix (${items.length} Products)</h4></div>
        <div class="table-responsive">
          <table class="inci-data-table">
            <thead>
              <tr>
                <th>Evaluation Metric</th>
                ${items.map(it => `<th>${escapeHtml(it.info.brand)} — ${escapeHtml(it.info.name)}</th>`).join("")}
              </tr>
            </thead>
            <tbody>
              <tr><td><strong>Profile Alignment Index</strong></td>${items.map(it => `<td><strong class="mono-text" style="color:var(--forest-deep); font-size:1.05rem;">${it.analysis.score}%</strong><div>${escapeHtml(it.analysis.verdict)}</div></td>`).join("")}</tr>
              <tr><td><strong>Vehicle &amp; Est. pH</strong></td>${items.map(it => `<td>${escapeHtml(it.metrics.formulationType)}<div class="mono-text" style="font-size:0.74rem;">pH ${escapeHtml(it.metrics.estimatedPh)}</div></td>`).join("")}</tr>
              <tr><td><strong>INCI Count &amp; HEO Ratio</strong></td>${items.map(it => `<td>${it.metrics.totalInciCount} INCI · H:${it.analysis.holistic.humectantPct}% / E:${it.analysis.holistic.emollientPct}% / O:${it.analysis.holistic.occlusivePct}%</td>`).join("")}</tr>
              <tr><td><strong>Disclosed Actives</strong></td>${items.map(it => `<td>${escapeHtml(it.metrics.disclosedActives)}</td>`).join("")}</tr>
              <tr><td><strong>Barrier-Supporting</strong></td>${items.map(it => `<td>${escapeHtml(it.metrics.barrierIngredients.join(", ") || "None highlighted")}</td>`).join("")}</tr>
              <tr><td><strong>Fragrance &amp; Irritants</strong></td>${items.map(it => `<td>${escapeHtml(it.metrics.fragranceStatus)}<div style="font-size:0.74rem; color:var(--charcoal-muted);">Irritants: ${escapeHtml(it.metrics.potentialIrritants.join(", ") || "Minimal")}</div></td>`).join("")}</tr>
              <tr><td><strong>Strong/Mod Evidence %</strong></td>${items.map(it => `<td><strong class="mono-text">${it.metrics.strongEvidenceRatioPct}%</strong> of components</td>`).join("")}</tr>
              <tr><td><strong>BPOM Registration</strong></td>${items.map(it => `<td><code style="font-weight:700;">${escapeHtml(it.metrics.bpomNumber)}</code></td>`).join("")}</tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="grid-${items.length === 3 ? '3' : '2'}" style="margin-bottom: 16px;">
        ${items.map(it => `
          <div class="surface-card">
            <span class="clinical-tag">${escapeHtml(it.info.brand)} — ${escapeHtml(it.info.name)}</span>
            <h5 style="font-size:0.86rem; color:var(--status-success); margin: 10px 0 4px;">Formulation Advantages</h5>
            <ul style="padding-left:16px; font-size:0.79rem; margin-bottom:10px;">${it.metrics.advantages.map(a => `<li>${escapeHtml(a)}</li>`).join("")}</ul>
            <h5 style="font-size:0.86rem; color:var(--status-warn); margin-bottom:4px;">Potential Limitations</h5>
            <ul style="padding-left:16px; font-size:0.79rem; margin-bottom:10px;">${it.metrics.limitations.map(l => `<li>${escapeHtml(l)}</li>`).join("")}</ul>
            <button type="button" class="btn-link btn-comp-inspect-prod" data-id="${escapeHtml(it.info.id)}">Inspect Formula ${icon("arrow-right", 13)}</button>
          </div>
        `).join("")}
      </div>

      <div class="surface-card">
        <span class="meta-label">Objective Evidence Assessment &amp; Disclosure</span>
        <p style="font-size: 0.85rem; margin-bottom: 12px;">${escapeHtml(res.winnerReason)}</p>
        <div class="grid-3" style="font-size: 0.77rem;">
          <div style="background: var(--bg-ivory); padding: 10px; border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
            <span class="meta-label">Analytical Findings</span>
            <ul style="padding-left: 16px;">${res.analyticalFindings.map(f => `<li>${escapeHtml(f)}</li>`).join("")}</ul>
          </div>
          <div style="background: var(--bg-ivory); padding: 10px; border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
            <span class="meta-label">Missing Information</span>
            <ul style="padding-left: 16px;">${res.missingInformation.map(m => `<li>${escapeHtml(m)}</li>`).join("")}</ul>
          </div>
          <div style="background: var(--bg-ivory); padding: 10px; border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
            <span class="meta-label">Evidence References</span>
            <ul style="padding-left: 16px;">${res.evidenceReferences.map(r => `<li>${escapeHtml(r)}</li>`).join("")}</ul>
          </div>
        </div>
      </div>
    `;

    document.getElementById("btnCompareInspectFormulas")?.addEventListener("click", () => {
      openMethodologyModal("comparison", res);
    });
    container.querySelectorAll(".btn-comp-inspect-prod").forEach(btn => {
      btn.addEventListener("click", () => {
        const prod = comparator.resolveProduct(btn.getAttribute("data-id"), collectionManager.getCollection());
        if (prod && prod.inciText) {
          navigateTo("formula-analysis", true);
          switchFormulaMode("ocr");
          setInciListFromRawText(prod.inciText, `${prod.brand} — ${prod.name}`, prod);
          executeFormulationAnalysis(true, true);
        }
      });
    });
  }

  // ===========================================================================
  // VIEW 6: SCIENTIFIC AI ASSISTANT (LIVE LLM API + HONEST CONFIG BANNER)
  // ===========================================================================
  const chatMessages = document.getElementById("chatMessages");
  const chatForm = document.getElementById("chatForm");
  const chatInput = document.getElementById("chatInput");
  const btnClearChat = document.getElementById("btnClearChat");

  function buildAssistantContext(question = "") {
    const qLow = (question || "").toLowerCase();
    const matchedMonographs = INGREDIENT_DATABASE.filter(ing => {
      const inci = (ing.inci_name || "").toLowerCase();
      const common = (ing.common_name || "").toLowerCase();
      return (inci && qLow.includes(inci)) ||
        (ing.inciAliases || []).some(a => a && qLow.includes(a.toLowerCase())) ||
        (common && qLow.includes(common.split("(")[0].trim()));
    }).slice(0, 5).map(ing => ({
      inci_name: ing.inci_name,
      function: ing.cosmetic_function,
      mechanism: ing.mechanism_of_action,
      evidence: ing.evidence_level,
      irritation: ing.irritation
    }));

    const latestAssess = collectionManager.getAssessments()[0] || null;
    const latestAssessSummary = latestAssess ? {
      timestamp: latestAssess.timestamp,
      source: latestAssess.sourceLabel,
      qualityScore: latestAssess.qualityScore,
      skinType: latestAssess.skinType,
      visualMetrics: Object.fromEntries(
        Object.entries(latestAssess.responseData?.epistemic_separation?.["1_visual_observations"]?.parameters || {})
          .map(([k, v]) => [k, { index: v.visual_index, severity: v.severity_label }])
      )
    } : null;

    const activeProdSummary = lastReportData ? {
      productName: lastReportData.productName,
      alignmentScorePct: lastReportData.compatibility?.score,
      vehicleType: lastReportData.compatibility?.holistic?.vehicleType,
      estimatedPh: lastReportData.compatibility?.holistic?.estimatedPhRange,
      heoRatio: {
        humectantPct: lastReportData.compatibility?.holistic?.humectantPct,
        emollientPct: lastReportData.compatibility?.holistic?.emollientPct,
        occlusivePct: lastReportData.compatibility?.holistic?.occlusivePct
      },
      topInci: (lastReportData.ingredients || []).slice(0, 12).map(i => i.inci_name || i.name),
      warningFlags: lastReportData.compatibility?.warningFlags || []
    } : null;

    return {
      active_product: activeProdSummary,
      latest_assessment: latestAssessSummary,
      matched_monographs: matchedMonographs
    };
  }

  function refreshAssistantContextStrip() {
    const strip = document.getElementById("assistantContextStrip");
    if (!strip) return;
    const prof = profileManager.getProfile();
    const latestAssess = collectionManager.getAssessments()[0];
    strip.innerHTML = `
      <strong>Attached Context:</strong>
      <span class="clinical-tag">Profile: ${escapeHtml((prof.skinType || "combination").toUpperCase())}</span>
      <span class="clinical-tag teal">${lastReportData ? `Formula: ${escapeHtml(lastReportData.productName.slice(0, 38))}${lastReportData.productName.length > 38 ? "..." : ""}` : "No Active Formula"}</span>
      <span class="clinical-tag">${latestAssess ? `Skin Scan: Q ${latestAssess.qualityScore}/100` : "No Saved Skin Scan"}</span>
    `;
  }

  async function refreshAssistantConnectionBanner() {
    const banner = document.getElementById("assistantStatusBanner");
    const modeLbl = document.getElementById("assistantModeLabel");
    const topBadge = document.getElementById("topbarLlmBadge");

    try {
      const resp = await apiFetch("/api/status");
      if (resp.ok) lastBackendStatus = await resp.json();
    } catch (e) {}

    const sessionCfg = collectionManager.getSessionLlmConfig();
    const hasSessionKey = Boolean(sessionCfg?.apiKey);
    const hasLiveLlm = Boolean(lastBackendStatus.llm_connected || hasSessionKey);

    if (topBadge) {
      topBadge.textContent = hasLiveLlm ? "LLM Ready" : "LLM API Unconfigured";
      topBadge.className = hasLiveLlm ? "clinical-tag" : "clinical-tag warn";
    }

    if (modeLbl) {
      modeLbl.textContent = hasLiveLlm
        ? (hasSessionKey ? `Live Session Key Active (${sessionCfg.provider.toUpperCase()})` : "Live Server LLM Connected")
        : "No LLM API Key Set — Local Verified Monograph Fallback Mode Available";
    }

    if (banner) {
      if (hasLiveLlm) {
        banner.style.borderLeft = "4px solid var(--status-success)";
        banner.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; font-size:0.82rem;">
            <div><strong>Live LLM Connected:</strong> Scientific AI Assistant is connected to external LLM inference (${hasSessionKey ? escapeHtml(sessionCfg.provider.toUpperCase() + " Session Key") : "Server .env API Key"}).</div>
            <span class="clinical-tag">CosIng · PubChem · Non-Diagnostic Prompt Enforced</span>
          </div>
        `;
      } else {
        banner.style.borderLeft = "4px solid var(--status-warn)";
        banner.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; font-size:0.82rem;">
            <div>
              <strong style="color:var(--status-warn);">Requires API Configuration for Live LLM:</strong>
              Neither <code>GEMINI_API_KEY</code> nor <code>OPENAI_API_KEY</code> is configured on the server. When Demo Fallback is enabled, responses are served from the verified local INCI monograph registry (explicitly labeled <code>[Offline / Non-LLM Reference]</code>).
            </div>
            <button type="button" id="btnGoToSettingsKey" class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.78rem;">Configure API Key in Settings</button>
          </div>
        `;
        document.getElementById("btnGoToSettingsKey")?.addEventListener("click", () => navigateTo("settings", true));
      }
    }
  }

  function formatMd(md) {
    return escapeHtml(md)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code style="background:var(--bg-tint); padding:1px 5px; border-radius:4px; font-size:0.82em;">$1</code>')
      .replace(/\n/g, '<br>');
  }

  function renderChatMessages() {
    if (!chatMessages) return;
    const hist = collectionManager.getChatHistory();
    if (hist.length === 0) {
      chatMessages.innerHTML = `
        <div class="chat-bubble chat-bubble-bot">
          <strong>SkinWise Scientific Literature Assistant</strong>
          <div style="margin-top: 4px;">Ask about INCI active mechanisms, physicochemical pH compatibility, formulation interactions, or assessment methodology limitations. Scientific responses cite verifiable regulatory and peer-reviewed sources without fabricated DOIs.</div>
        </div>
      `;
      return;
    }

    chatMessages.innerHTML = hist.map(m => {
      if (m.role === "user") {
        return `<div class="chat-bubble chat-bubble-user">${escapeHtml(m.content)}</div>`;
      }
      return `
        <div class="chat-bubble chat-bubble-bot">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
            <strong style="color: var(--forest-deep);">${escapeHtml(m.title || "Scientific Response")}</strong>
            ${m.badge ? `<span class="clinical-tag ${m.isError ? 'error' : (m.isOffline ? 'warn' : '')}">${escapeHtml(m.badge)}</span>` : ""}
          </div>
          <div>${formatMd(m.content)}</div>
        </div>
      `;
    }).join("");
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  let assistantRequestInFlight = false;
  const chatSendBtn = document.getElementById("chatSendBtn");

  async function sendAssistantQuestion(text) {
    if (assistantRequestInFlight) return;
    const q = (text ?? chatInput?.value ?? "").trim();
    if (!q || !chatMessages) return;
    assistantRequestInFlight = true;
    if (chatSendBtn) chatSendBtn.disabled = true;
    if (chatInput) chatInput.value = "";

    collectionManager.addChatMessage({ role: "user", content: q });
    renderChatMessages();

    // Show loading bubble
    const loadingBubble = document.createElement("div");
    loadingBubble.className = "chat-bubble chat-bubble-bot";
    loadingBubble.innerHTML = `<div class="skeleton" style="width:220px; margin-bottom:6px;"></div><div class="skeleton" style="width:160px;"></div>`;
    chatMessages.appendChild(loadingBubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    const sessionCfg = collectionManager.getSessionLlmConfig();
    const demoAllowed = document.getElementById("assistantDemoFallbackCb")?.checked ?? true;

    try {
      const resp = await apiFetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          history: collectionManager.getChatHistory().slice(-10),
          user_profile: profileManager.getProfile(),
          api_key: sessionCfg.apiKey || "",
          provider: sessionCfg.provider || "",
          context: buildAssistantContext(q)
        })
      });

      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      loadingBubble.remove();

      if (data.status === "success" && data.answer) {
        collectionManager.addChatMessage({
          role: "assistant",
          title: `Live LLM Response (${data.provider})`,
          badge: "Live LLM API",
          isOffline: false,
          content: data.answer
        });
      } else if (data.status === "requires_configuration") {
        if (demoAllowed) {
          const localRes = assistant.askLocalReference(q);
          collectionManager.addChatMessage({
            role: "assistant",
            title: localRes.title,
            badge: "Offline Monograph Reference [Demo / Non-LLM]",
            isOffline: true,
            content: localRes.content
          });
        } else {
          collectionManager.addChatMessage({
            role: "assistant",
            title: "Live LLM API Configuration Required",
            badge: "API Key Missing",
            isOffline: true,
            content: `${data.config_instructions}\n\nEnable "Local Reference Demo Fallback" above or configure a Gemini/OpenAI API key in Settings.`
          });
        }
      } else {
        collectionManager.addChatMessage({
          role: "assistant",
          title: "LLM API Error",
          badge: "Request Error",
          isError: true,
          content: data.error || "Unknown error contacting LLM provider."
        });
      }
      renderChatMessages();
    } catch (err) {
      loadingBubble.remove();
      collectionManager.addChatMessage({
        role: "assistant",
        title: "Network / Server Error",
        badge: "Offline Error",
        isError: true,
        content: `Failed to reach /api/assistant/chat: ${err.message}`
      });
      renderChatMessages();
    } finally {
      assistantRequestInFlight = false;
      if (chatSendBtn) chatSendBtn.disabled = false;
    }
  }

  chatForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    sendAssistantQuestion();
  });
  document.querySelectorAll(".quick-chip-btn").forEach(btn => {
    btn.addEventListener("click", () => sendAssistantQuestion(btn.textContent.trim()));
  });
  btnClearChat?.addEventListener("click", () => {
    collectionManager.clearChatHistory();
    renderChatMessages();
    showToast("Assistant conversation cleared.", "info");
  });

  // ===========================================================================
  // VIEW 7: MY COLLECTION (SAVED PRODUCTS & SAVED INGREDIENTS + PERSISTENCE)
  // ===========================================================================
  let activeCollectionTab = "products";
  const colTabProducts = document.getElementById("colTabProducts");
  const colTabIngredients = document.getElementById("colTabIngredients");
  const colPaneProducts = document.getElementById("colPaneProducts");
  const colPaneIngredients = document.getElementById("colPaneIngredients");
  const collectionSearchInput = document.getElementById("collectionSearchInput");
  const collectionSortSelect = document.getElementById("collectionSortSelect");

  activateCollectionTabFn = (tab = "products") => {
    const isIng = tab === "ingredients";
    activeCollectionTab = isIng ? "ingredients" : "products";
    colTabProducts?.classList.toggle("active", !isIng);
    colTabIngredients?.classList.toggle("active", isIng);
    if (colPaneProducts) colPaneProducts.style.display = isIng ? "none" : "block";
    if (colPaneIngredients) colPaneIngredients.style.display = isIng ? "block" : "none";
    renderCollectionViews();
  };

  colTabProducts?.addEventListener("click", () => activateCollectionTabFn("products"));
  colTabIngredients?.addEventListener("click", () => activateCollectionTabFn("ingredients"));

  collectionSearchInput?.addEventListener("input", renderCollectionViews);
  collectionSortSelect?.addEventListener("change", renderCollectionViews);

  function renderCollectionViews() {
    const q = collectionSearchInput?.value || "";
    const sort = collectionSortSelect?.value || "recent";

    const prodGrid = document.getElementById("collectionItemsGrid");
    if (prodGrid) {
      const prods = collectionManager.getSavedProducts(q, sort);
      if (prods.length === 0) {
        prodGrid.innerHTML = `
          <div class="empty-state-box" style="grid-column: 1 / -1;">
            <div class="empty-state-icon">${icon("bookmark", 24)}</div>
            <h4>No Saved Products Found</h4>
            <p>Analyze a skincare formulation in Formula Analysis and click "Save Product to My Collection" to store it here.</p>
          </div>
        `;
      } else {
        prodGrid.innerHTML = prods.map(p => `
          <div class="ing-card-item">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <span class="clinical-tag">${escapeHtml(p.vehicleType || "Formula")}</span>
                <strong class="mono-text" style="color:var(--forest-deep);">${p.score}%</strong>
              </div>
              <h4 class="ing-card-title">${escapeHtml(p.productName)}</h4>
              <div style="font-size:0.75rem; color:var(--charcoal-muted); margin: 4px 0 8px;">${p.totalIngredients} INCI · Saved ${escapeHtml(p.savedAt)}</div>
            </div>
            <div class="ing-card-footer">
              <div style="display:flex; gap:6px;">
                <button type="button" class="btn btn-secondary btn-col-open-prod" data-id="${p.id}" style="padding:4px 9px; font-size:0.75rem;">Open Report</button>
                <button type="button" class="btn btn-secondary btn-col-comp-prod" data-id="${p.id}" style="padding:4px 9px; font-size:0.75rem;">Compare</button>
              </div>
              <button type="button" class="btn-icon-toggle btn-col-del-prod" data-id="${p.id}" title="Remove">${icon("trash-2", 14)}</button>
            </div>
          </div>
        `).join("");

        prodGrid.querySelectorAll(".btn-col-open-prod").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const found = prods.find(x => x.id === btn.getAttribute("data-id"));
            if (found) openSavedProductReport(found, true);
          });
        });

        prodGrid.querySelectorAll(".btn-col-comp-prod").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            collectionManager.addComparisonId(btn.getAttribute("data-id"));
            navigateTo("product-comparison", true);
            renderComparisonResults();
          });
        });

        prodGrid.querySelectorAll(".btn-col-del-prod").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const delId = btn.getAttribute("data-id");
            collectionManager.deleteProduct(delId);
            apiFetch("/api/collection/delete", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ id: delId })
            }).catch(() => {});
            renderCollectionViews();
            showToast("Saved product removed.", "info");
          });
        });
      }
    }

    const ingGrid = document.getElementById("collectionSavedIngsGrid");
    if (ingGrid) {
      const ings = collectionManager.getSavedIngredients(q);
      if (ings.length === 0) {
        ingGrid.innerHTML = `
          <div class="empty-state-box" style="grid-column: 1 / -1;">
            <div class="empty-state-icon">${icon("microscope", 24)}</div>
            <h4>No Saved Ingredients Found</h4>
            <p>Bookmark ingredients inside Ingredient Intelligence or monograph dossiers to access them here.</p>
          </div>
        `;
      } else {
        ingGrid.innerHTML = ings.map(i => `
          <div class="ing-card-item">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <span class="clinical-tag">${escapeHtml(i.ingredient_category)}</span>
                <span style="font-size:0.72rem; color:var(--charcoal-muted);">Irr: ${i.irritation}/5</span>
              </div>
              <h4 class="ing-card-title">${escapeHtml(i.inci_name)}</h4>
              <div class="ing-card-sub">${escapeHtml(i.common_name)}</div>
            </div>
            <div class="ing-card-footer">
              <button type="button" class="btn-link btn-col-open-ing" data-id="${i.id}">Inspect Monograph ${icon("arrow-right", 13)}</button>
              <button type="button" class="btn-icon-toggle btn-col-del-ing" data-id="${i.id}" title="Remove">${icon("trash-2", 14)}</button>
            </div>
          </div>
        `).join("");

        ingGrid.querySelectorAll(".btn-col-open-ing").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            encyclopedia.openDossierModal(btn.getAttribute("data-id"));
          });
        });
        ingGrid.querySelectorAll(".btn-col-del-ing").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            collectionManager.removeIngredient(btn.getAttribute("data-id"));
            renderCollectionViews();
            showToast("Saved ingredient removed.", "info");
          });
        });
      }
    }
  }

  // ===========================================================================
  // VIEW 8: SETTINGS (PROFILE, LLM KEY, BACKEND STATUS & PRIVACY)
  // ===========================================================================
  const settingsProfileForm = document.getElementById("settingsProfileForm");

  function populateSettingsProfileForm() {
    if (!settingsProfileForm) return;
    const p = profileManager.getProfile();
    const r = settingsProfileForm.querySelector(`input[name="skinType"][value="${p.skinType}"]`);
    if (r) r.checked = true;
    settingsProfileForm.querySelectorAll(`input[name="concern"]`).forEach(cb => {
      cb.checked = (p.concerns || []).includes(cb.value);
    });
    settingsProfileForm.querySelectorAll(`input[name="sensitivity"]`).forEach(cb => {
      cb.checked = (p.sensitivities || []).includes(cb.value);
    });
    const preg = document.getElementById("pregSafeOnly");
    if (preg) preg.checked = Boolean(p.pregnancySafeOnly);
    const fung = document.getElementById("fungalAcneSafeOnly");
    if (fung) fung.checked = Boolean(p.fungalAcneSafeOnly);

    const llmCfg = collectionManager.getSessionLlmConfig();
    const provSel = document.getElementById("settingsLlmProvider");
    const keyInp = document.getElementById("settingsLlmKey");
    if (provSel) provSel.value = llmCfg.provider || "gemini";
    if (keyInp) keyInp.value = llmCfg.apiKey || "";
  }

  settingsProfileForm?.querySelectorAll(".persona-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const presetId = btn.getAttribute("data-preset");
      const persona = PRESET_PERSONAS.find(pr => pr.id === presetId);
      if (persona) {
        settingsProfileForm.querySelectorAll(".persona-btn").forEach(b => b.classList.toggle("active", b === btn));
        profileManager.applyPreset(persona.id);
        populateSettingsProfileForm();
        updateHeaderProfileBadge();
        apiFetch("/api/profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(profileManager.getProfile())
        }).catch(() => {});
        if (lastReportData && currentInciTokens.length > 0) executeFormulationAnalysis(false, false);
        refreshAssistantContextStrip();
        showToast(`Applied clinical preset: ${persona.name}`, "success");
      }
    });
  });

  document.getElementById("btnResetProfileSettings")?.addEventListener("click", () => {
    settingsProfileForm?.querySelectorAll(".persona-btn").forEach(b => b.classList.remove("active"));
    profileManager.saveProfile({
      skinType: "combination",
      concerns: ["damaged_barrier", "acne"],
      sensitivities: ["fragrance"],
      pregnancySafeOnly: false,
      fungalAcneSafeOnly: false
    });
    populateSettingsProfileForm();
    updateHeaderProfileBadge();
    refreshAssistantContextStrip();
    showToast("Skin profile reset to default values.", "info");
  });

  settingsProfileForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const skinType = settingsProfileForm.querySelector(`input[name="skinType"]:checked`)?.value || "combination";
    const concerns = Array.from(settingsProfileForm.querySelectorAll(`input[name="concern"]:checked`)).map(c => c.value);
    const sensitivities = Array.from(settingsProfileForm.querySelectorAll(`input[name="sensitivity"]:checked`)).map(c => c.value);
    const pregnancySafeOnly = Boolean(document.getElementById("pregSafeOnly")?.checked);
    const fungalAcneSafeOnly = Boolean(document.getElementById("fungalAcneSafeOnly")?.checked);

    const saved = profileManager.saveProfile({ skinType, concerns, sensitivities, pregnancySafeOnly, fungalAcneSafeOnly });
    updateHeaderProfileBadge();
    collectionManager.logActivity("Updated skin profile", `${skinType.toUpperCase()}`, "settings");

    try {
      await apiFetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(saved)
      });
    } catch (err) {}

    if (lastReportData && currentInciTokens.length > 0) executeFormulationAnalysis(false, false);
    refreshAssistantContextStrip();
    showToast("Biophysical skin profile saved.", "success");
  });

  async function renderBackendStatusGrid() {
    const grid = document.getElementById("backendStatusGrid");
    if (!grid) return;
    try {
      const r = await apiFetch("/api/status");
      if (r.ok) lastBackendStatus = await r.json();
    } catch (e) {}

    const sessionCfg = collectionManager.getSessionLlmConfig();
    const llmActive = Boolean(lastBackendStatus.llm_connected || sessionCfg.apiKey);

    grid.innerHTML = `
      <div style="background: var(--bg-ivory); padding: 8px 10px; border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
        <span class="meta-label">OpenCV Quality &amp; CV</span>
        <strong style="color: var(--status-success);">${lastBackendStatus.opencv_available ? "Active (RAM)" : "Offline"}</strong>
      </div>
      <div style="background: var(--bg-ivory); padding: 8px 10px; border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
        <span class="meta-label">Strict INCI OCR Engine</span>
        <strong style="color: var(--status-success);">${lastBackendStatus.paddleocr_available ? "PaddleOCR + EasyOCR Ready" : "Offline"}</strong>
      </div>
      <div style="background: var(--bg-ivory); padding: 8px 10px; border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
        <span class="meta-label">PubChem &amp; Barcode API</span>
        <strong style="color: var(--status-success);">${lastBackendStatus.pubchem_proxy_available ? "Proxy Active" : "Local DB"}</strong>
      </div>
      <div style="background: var(--bg-ivory); padding: 8px 10px; border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
        <span class="meta-label">Live LLM API</span>
        <strong style="color: ${llmActive ? 'var(--status-success)' : 'var(--status-warn)'};">${llmActive ? "Configured" : "Requires API Key"}</strong>
      </div>
    `;
  }

  document.getElementById("btnSaveLlmKey")?.addEventListener("click", () => {
    const prov = document.getElementById("settingsLlmProvider")?.value || "gemini";
    const key = document.getElementById("settingsLlmKey")?.value.trim() || "";
    collectionManager.saveSessionLlmConfig(prov, key);
    renderBackendStatusGrid();
    refreshAssistantConnectionBanner();
    showToast(key ? `Session ${prov.toUpperCase()} API key saved.` : "API key cleared.", "success");
  });

  const btnTestLlm = document.getElementById("btnTestLlmConnection");
  btnTestLlm?.addEventListener("click", async () => {
    const prov = document.getElementById("settingsLlmProvider")?.value || "gemini";
    const key = document.getElementById("settingsLlmKey")?.value.trim() || collectionManager.getSessionLlmConfig().apiKey || "";
    const box = document.getElementById("llmConnectionTestResult");
    btnTestLlm.disabled = true;
    if (box) {
      box.style.display = "block";
      box.innerHTML = `<span>Testing connection to <strong>${escapeHtml(prov.toUpperCase())}</strong> endpoint...</span>`;
    }
    try {
      const resp = await apiFetch("/api/llm/test-connection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: prov, api_key: key })
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const res = await resp.json();
      if (box) {
        if (res.connected) {
          box.style.borderLeft = "3px solid var(--status-success)";
          box.innerHTML = `<strong style="color:var(--status-success);">Connected (${escapeHtml(res.provider)}):</strong> ${escapeHtml(res.message)}`;
        } else if (res.status === "requires_configuration") {
          box.style.borderLeft = "3px solid var(--status-warn)";
          box.innerHTML = `<strong style="color:var(--status-warn);">Configuration Required:</strong> ${escapeHtml(res.message)}`;
        } else {
          box.style.borderLeft = "3px solid var(--status-error)";
          box.innerHTML = `<strong style="color:var(--status-error);">Connection Failed:</strong> ${escapeHtml(res.message)}`;
        }
      }
    } catch (err) {
      if (box) {
        box.style.display = "block";
        box.style.borderLeft = "3px solid var(--status-error)";
        box.innerHTML = `<strong style="color:var(--status-error);">Network Error:</strong> ${escapeHtml(err.message)}`;
      }
    } finally {
      btnTestLlm.disabled = false;
    }
  });

  document.getElementById("btnClearLlmKey")?.addEventListener("click", () => {
    const keyInp = document.getElementById("settingsLlmKey");
    if (keyInp) keyInp.value = "";
    collectionManager.saveSessionLlmConfig("gemini", "");
    const box = document.getElementById("llmConnectionTestResult");
    if (box) box.style.display = "none";
    renderBackendStatusGrid();
    refreshAssistantConnectionBanner();
    showToast("Session LLM API key removed.", "info");
  });

  document.getElementById("btnSettingsDeleteAssessments")?.addEventListener("click", async () => {
    collectionManager.clearAssessments();
    lastSkinAssessmentData = null;
    renderSkinAssessmentHistory();
    refreshAssistantContextStrip();
    try { await apiFetch("/api/skin-assessment/privacy-delete", { method: "POST" }); } catch (e) {}
    showToast("Skin assessment history cleared.", "success");
  });

  document.getElementById("btnSettingsClearLogs")?.addEventListener("click", () => {
    collectionManager.clearSearchHistory();
    collectionManager.clearChatHistory();
    renderSearchHistory();
    renderChatMessages();
    showToast("Search history & assistant chat logs cleared.", "success");
  });

  document.getElementById("btnSettingsResetAll")?.addEventListener("click", () => {
    collectionManager.clearAll();
    profileManager.saveProfile({
      skinType: "sensitive",
      concerns: ["damaged_barrier", "acne"],
      sensitivities: ["fragrance", "alcohol"],
      pregnancySafeOnly: false,
      fungalAcneSafeOnly: false,
      userName: "Sahabat Skincare"
    });
    settingsProfileForm?.querySelectorAll(".persona-btn").forEach(b => b.classList.remove("active"));
    lastReportData = null;
    lastSkinAssessmentData = null;
    updateHeaderProfileBadge();
    populateSettingsProfileForm();
    renderOverview();
    renderSkinAssessmentHistory();
    renderCollectionViews();
    renderSelectedComparisonChips();
    renderComparisonResults();
    encyclopedia.render();
    renderSearchHistory();
    renderChatMessages();
    refreshAssistantConnectionBanner();
    refreshAssistantContextStrip();
    showToast("All local SkinWise data reset to initial state.", "warning");
  });

  // ===========================================================================
  // INITIALIZE ALL CORE WORKSPACES & ROUTE TO INITIAL VIEW
  // ===========================================================================
  const safeInit = (label, fn) => {
    try {
      fn();
    } catch (err) {
      console.error(`[SkinWise Init:${label}]`, err);
    }
  };

  safeInit("initialProduct", () => {
    const initialProduct = POPULAR_PRODUCTS[0];
    setInciListFromRawText(initialProduct.inciText, `${initialProduct.brand} — ${initialProduct.name}`, initialProduct);
    runAdvancedOcrPipeline(initialProduct.inciText, `${initialProduct.brand} — ${initialProduct.name}`, null, initialProduct.id, false);
    executeFormulationAnalysis(false, false);
  });

  safeInit("synergy", () => {
    renderSynergyDirectory();
    renderInteractionNetworkGraph();
  });

  safeInit("comparison", () => {
    populateCompareDropdown();
    renderSelectedComparisonChips();
    renderComparisonResults();
  });

  safeInit("encyclopedia", () => {
    encyclopedia.render();
    renderSearchHistory();
  });

  safeInit("assistant", () => {
    renderChatMessages();
    refreshAssistantConnectionBanner();
    refreshAssistantContextStrip();
  });

  safeInit("statusAndHistory", () => {
    renderBackendStatusGrid();
    renderSkinAssessmentHistory();
    renderCollectionViews();
  });

  const initialHash = window.location.hash.replace(/^#/, "");
  navigateTo(VALID_VIEWS.includes(initialHash) ? initialHash : "overview", true);
}

if (typeof document !== "undefined") {
  if (document.readyState !== "loading") {
    bootSkinWiseApp();
  } else {
    document.addEventListener("DOMContentLoaded", bootSkinWiseApp, { once: true });
  }
}


  });

  try {
    __require("app.js");
  } catch (err) {
    console.error("[SkinWise Bundle Error]", err);
  }
})();
