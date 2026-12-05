// ==============================================================================
// SkinWise AI - Objective Product Comparison & Formula Similarity Engine
// Membandingkan komposisi INCI, kategori fungsional, potensi iritan, kualitas bukti,
// informasi regulasi BPOM, serta Indeks Kemiripan Formulasi (Jaccard & Vehicle Overlap)
// ==============================================================================

import { POPULAR_PRODUCTS } from './data/products.js?v=20261126a';

export class ProductComparator {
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
