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

export class CollectionManager {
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
