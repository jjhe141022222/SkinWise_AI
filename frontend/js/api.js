// SkinWise AI - API Client
// Mengirim request ke Backend Python REST API dan menangani mode demo secara transparan

export const API = {
  async getStatus() {
    try {
      const res = await fetch('/api/status');
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn("Could not fetch API status:", e);
    }
    return { llm_connected: false, vision_connected: false, supabase_connected: false, mode: "Demo / Simulation Mode" };
  },

  async runOcrScan(payload) {
    try {
      const res = await fetch('/api/ocr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.error("OCR Request error:", e);
    }
    return null;
  },

  async analyzeFormulation(inciList, rawText, userProfile, productName) {
    try {
      const res = await fetch('/api/formulation/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inci_list: inciList,
          raw_text: rawText,
          user_profile: userProfile,
          product_name: productName
        })
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.error("Formulation analyze error:", e);
    }
    return null;
  },

  async getProfile() {
    try {
      const res = await fetch('/api/profile');
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn("Get profile error:", e);
    }
    return null;
  },

  async saveProfile(profileData) {
    try {
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData)
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.error("Save profile error:", e);
    }
    return null;
  },

  async getCollection() {
    try {
      const res = await fetch('/api/collection');
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn("Get collection error:", e);
    }
    return [];
  },

  async saveCollection(item) {
    try {
      const res = await fetch('/api/collection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.error("Save collection error:", e);
    }
    return null;
  },

  async deleteCollection(itemId) {
    try {
      const res = await fetch('/api/collection/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: itemId })
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.error("Delete collection error:", e);
    }
    return { success: false };
  }
};
