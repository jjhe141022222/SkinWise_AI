// ==============================================================================
// SkinWise AI - Cosmetic Ingredient & Formulation Intelligence Engine
// Evaluasi INCI, Sifat Fisikokimia, Kelarutan, Kompatibilitas pH, Stabilitas,
// Klasifikasi Interaksi 4-Tingkat, Pemetaan Risiko Iritasi, dan Transparansi Bukti Ilmiah
// ==============================================================================

import { INGREDIENT_DATABASE } from './data/ingredients.js?v=20261126a';
import { SYNERGY_PAIRS, CONFLICT_PAIRS, INTERACTION_CLASSIFICATIONS } from './data/interactions.js?v=20261126a';
import { getIngredientPhysicochemicalProfile, SIX_TIER_EVIDENCE_SYSTEM, FUNCTIONAL_GROUPS_12 } from './encyclopedia.js?v=20261126a';

export class SkinAIAnalyzer {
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
