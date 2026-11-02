// ==============================================================================
// SkinWise AI - Product Collection Manager (Koleksi Skincare Saya)
// Menyimpan laporan analisis produk ke LocalStorage & mendukung komparasi
// ==============================================================================

const COLLECTION_STORAGE_KEY = "skinwise_saved_products";

export class CollectionManager {
  constructor() {
    this.collection = this.loadCollection();
  }

  loadCollection() {
    try {
      const data = localStorage.getItem(COLLECTION_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.warn("Could not load collection from localStorage:", e);
      return [];
    }
  }

  saveProduct(productReport) {
    const item = {
      id: "prod_" + Date.now(),
      savedAt: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
      productName: productReport.productName || "Produk Skincare",
      score: productReport.compatibility.score,
      verdict: productReport.compatibility.verdict,
      verdictClass: productReport.compatibility.verdictClass,
      totalIngredients: productReport.ingredients.length,
      vehicleType: productReport.compatibility.holistic.vehicleType,
      ingredients: productReport.ingredients,
      compatibility: productReport.compatibility
    };

    this.collection.unshift(item);
    this.persist();
    return item;
  }

  deleteProduct(id) {
    this.collection = this.collection.filter(p => p.id !== id);
    this.persist();
  }

  persist() {
    try {
      localStorage.setItem(COLLECTION_STORAGE_KEY, JSON.stringify(this.collection));
    } catch (e) {
      console.error("Failed to save collection to localStorage:", e);
    }
  }

  getCollection() {
    return this.collection;
  }
}
