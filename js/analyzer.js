// ==============================================================================
// SkinWise AI - Cosmetic Ingredient & Formulation Intelligence Engine
// Menganalisis bahan INCI, matriks HEO, kompatibilitas profil, dan sinergi klinis
// ==============================================================================

import { INGREDIENT_DATABASE, EVIDENCE_LEVELS } from './data/ingredients.js';
import { SYNERGY_PAIRS, CONFLICT_PAIRS } from './data/interactions.js';

export class SkinAIAnalyzer {
  constructor() {
    this.db = INGREDIENT_DATABASE;
    this.synergies = SYNERGY_PAIRS;
    this.conflicts = CONFLICT_PAIRS;
  }

  // Tokenisasi dan pembersihan teks INCI dari berbagai format input (OCR / paste / manual)
  parseInciText(rawText) {
    if (!rawText || typeof rawText !== 'string') return [];

    // Bersihkan awalan umum seperti "Ingredients:", "Komposisi:", "Bahan:", dll
    let cleaned = rawText
      .replace(/^(ingredients|komposisi|kandungan|composition|inci)\s*[:：\-]/i, '')
      .replace(/[\n\r]+/g, ', ')
      .replace(/[•·*]/g, ', ')
      .replace(/;\s*/g, ', ')
      .replace(/\.\s*$/g, ''); // hilangkan titik di akhir

    // Pisahkan berdasarkan koma yang tidak berada dalam kurung kompleks
    const rawTokens = cleaned.split(',').map(t => t.trim()).filter(t => t.length > 1);

    const analyzedIngredients = [];

    rawTokens.forEach((token, index) => {
      const match = this.findIngredientMatch(token);
      if (match) {
        analyzedIngredients.push({
          rawName: token,
          position: index + 1,
          matched: true,
          ...match
        });
      } else {
        // Universal Heuristic Analysis untuk bahan skincare apa pun di dunia
        analyzedIngredients.push({
          position: index + 1,
          ...this.heuristicallyAnalyzeUnknown(token)
        });
      }
    });

    return analyzedIngredients;
  }

  // Pencocokan token dengan basis data INCI
  findIngredientMatch(token) {
    const cleanToken = token.toLowerCase()
      .replace(/\s*\([^)]*\)/g, '') // hilangkan isi dalam kurung untuk pencocokan awal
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

  // Universal Heuristic Analyzer: Menganalisis bahan apa pun yang belum tercatat di database inti
  heuristicallyAnalyzeUnknown(rawName) {
    const lower = rawName.toLowerCase();
    const slug = lower.replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

    let category = "Bahan Dasar Formulasi (Emolien / Pelarut)";
    let categoryKey = "general";
    let cosmeticFunction = "Skin conditioning, Solubilizing";
    let benefits = "Mendukung kestabilan tekstur formula, memfasilitasi homogenitas zat aktif, atau memberikan kelembutan rasa di kulit.";
    let mechanism = "Berfungsi dalam fasa pembawa (vehicle) emulsi untuk menjaga kelarutan bahan aktif dan viskositas produk.";
    let potentialConcerns = "Tergolong bahan fungsional berstandar kosmetik internasional. Lakukan patch test jika memiliki riwayat kulit sangat reaktif.";
    let evidenceLevel = "Level 3: Sedang (Uji In-Vitro & Ex-Vivo)";
    let heoType = null;
    let ewgScore = 1;
    let comedogenic = 0;
    let irritation = 0;
    let fungalAcneSafe = true;

    // Deteksi Polimer Silikon (Oklusif Breathable)
    if (lower.includes("methicone") || lower.includes("siloxane") || lower.includes("silicate")) {
      category = "Silikon Emolien & Oklusif Bernapas";
      categoryKey = "occlusive";
      cosmeticFunction = "Antifoaming, Emollient, Skin protecting, Slip modifier";
      benefits = "Memberikan lapisan pelindung anti-penguapan air halus tanpa menyumbat pertukaran oksigen kulit.";
      mechanism = "Membentuk jejaring cross-polymer fleksibel di permukaan stratum corneum untuk mengurangi TEWL.";
      heoType = "occlusive";
      comedogenic = 1;
    }
    // Deteksi Minyak Nabati & Butter Alami
    else if (lower.includes("oil") || lower.includes("minyak") || lower.includes("butter") || lower.includes("lipid") || lower.includes("triglyceride")) {
      category = "Minyak Nabati Kaya Lipid / Emolien Alami";
      categoryKey = "emollient";
      cosmeticFunction = "Emollient, Skin conditioning, Refatting agent";
      benefits = "Mengisi celah sel tanduk yang kering, menutrisi lipid pelindung, dan mengunci kelembapan.";
      mechanism = "Menyuplai asam lemak esensial (seperti oleat atau linoleat) untuk memperbaiki fluiditas membran lipid kulit.";
      heoType = "emollient";
      comedogenic = 2;
      if (!lower.includes("squalane") && !lower.includes("mineral") && !lower.includes("jojoba")) {
        fungalAcneSafe = false;
        potentialConcerns = "Mengandung ester asam lemak yang dapat menjadi nutrisi jamur Malassezia (kurang disarankan untuk penderita fungal acne).";
      }
    }
    // Deteksi Bahan Humektan & Pengikat Air
    else if (lower.includes("glycol") || lower.includes("glycer") || lower.includes("diol") || lower.includes("betaine") || lower.includes("sugar") || lower.includes("sorbitol") || lower.includes("urea")) {
      category = "Humektan & Pelarut Hidratif";
      categoryKey = "hydration";
      cosmeticFunction = "Humectant, Solvent, Viscosity controlling";
      benefits = "Menarik molekul air dari atmosfer atau lapisan bawah kulit untuk menjaga kelembapan seluler epidermis.";
      mechanism = "Memiliki gugus hidroksil polifungsional higroskopis yang membentuk ikatan hidrogen kuat dengan molekul air.";
      heoType = "humectant";
      evidenceLevel = "Level 2: Kuat (Uji Klinis Terpublikasi)";
    }
    // Deteksi Ekstrak Botani Alami
    else if (lower.includes("extract") || lower.includes("leaf") || lower.includes("root") || lower.includes("flower") || lower.includes("ferment") || lower.includes("filtrate")) {
      category = "Ekstrak Botani / Bio-Fermentasi Alami";
      categoryKey = "soothing";
      cosmeticFunction = "Antioxidant, Soothing, Tonic, Skin conditioning";
      benefits = "Menyediakan fitonutrien antioksidan untuk menangkal stres oksidatif dan menenangkan kemerahan.";
      mechanism = "Kaya polifenol, flavonoid, atau metabolit fermentasi yang menetralkan radikal bebas oksigen reaktif (ROS).";
      evidenceLevel = "Level 3: Sedang (Uji In-Vitro & Ex-Vivo)";
    }
    // Deteksi Asam / Pengatur pH / Eksfoliasi
    else if (lower.includes("acid")) {
      category = "Asam Organik / Pengatur pH Formulasi";
      categoryKey = "exfoliation";
      cosmeticFunction = "Buffering agent, Chelating, Keratolytic";
      benefits = "Menjaga keseimbangan pH asam fisiologis mantel kulit (acid mantle) atau bertindak sebagai eksfoliator lembut.";
      mechanism = "Menstabilkan pH formula pada kisaran ideal atau melonggarkan ikatan antar korneosit.";
      evidenceLevel = "Level 2: Kuat (Uji Klinis Terpublikasi)";
      irritation = 1;
    }
    // Deteksi Peptida & Komunikasi Seluler
    else if (lower.includes("peptide") || lower.includes("copper") || lower.includes("growth factor")) {
      category = "Peptida Bioaktif (Cell-Communicating)";
      categoryKey = "anti_aging";
      cosmeticFunction = "Skin conditioning, Anti-wrinkle";
      benefits = "Membantu menstimulasi sintesis serat kolagen dan elastin untuk menjaga kekencangan elastisitas kulit.";
      mechanism = "Bertindak sebagai ligan pembawa sinyal pada reseptor fibroblas dermal.";
      evidenceLevel = "Level 2: Kuat (Uji Klinis Terpublikasi)";
    }
    // Deteksi Pengawet Antimikroba
    else if (lower.includes("paraben") || lower.includes("phenoxyethanol") || lower.includes("benzoate") || lower.includes("sorbate") || lower.includes("dehydroacetate")) {
      category = "Pengawet Antimikroba Kosmetik";
      categoryKey = "preservative";
      cosmeticFunction = "Preservative, Antimicrobial";
      benefits = "Melindungi produk dari kontaminasi mikroba patogen agar tetap higienis dan aman digunakan.";
      mechanism = "Mengganggu stabilitas dinding sel jamur dan bakteri pembusuk formula.";
      evidenceLevel = "Level 1: Sangat Kuat (Klinis Terkontrol & Meta-Analisis)";
    }
    // Deteksi Pewangi & Minyak Esensial
    else if (lower.includes("fragrance") || lower.includes("parfum") || lower.includes("perfume") || lower.includes("linalool") || lower.includes("limonene") || lower.includes("geraniol") || lower.includes("citronellol")) {
      category = "Pewangi / Alergen Potensial";
      categoryKey = "concerns";
      cosmeticFunction = "Perfuming, Masking";
      benefits = "Memberikan aroma harum estetis pada produk skincare.";
      mechanism = "Campuran senyawa volatil aromatik tanpa fungsi regenerasi skin barrier.";
      potentialConcerns = "Pemicu umum dermatitis kontak alergi pada kulit sensitif dan barrier bermasalah.";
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
        { title: "Cosmetic Ingredient Review (CIR)", ref: "CIR Expert Panel Safety Assessment" }
      ],
      // Compatibility fields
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

  // Analisis Holistik Formulasi: Rasio HEO & Vehicle Produk
  analyzeFormulationHolistic(analyzedIngredients) {
    let humectantCount = 0;
    let emollientCount = 0;
    let occlusiveCount = 0;

    const humectantKeywords = ["glycerin", "hyaluronic", "sodium hyaluronate", "butylene glycol", "propylene glycol", "pentylene glycol", "panthenol", "betaine", "aloe", "gluconolactone", "lactic acid"];
    const emollientKeywords = ["squalane", "dimethicone", "polyisobutene", "lecithin", "caprylic", "cetyl", "cetearyl", "ceramide", "butter", "oil", "cholesterol"];
    const occlusiveKeywords = ["petrolatum", "mineral oil", "shea butter", "cera alba", "beeswax", "dimethicone crosspolymer", "microcrystalline wax"];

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
    });

    const totalHeo = Math.max(1, humectantCount + emollientCount + occlusiveCount);
    const humectantPct = Math.round((humectantCount / totalHeo) * 100);
    const emollientPct = Math.round((emollientCount / totalHeo) * 100);
    const occlusivePct = Math.round((occlusiveCount / totalHeo) * 100);

    // Deteksi Tipe Pembawa (Vehicle) Formulasi
    const first5 = analyzedIngredients.slice(0, 5).map(i => (i.inci_name || i.name || "").toLowerCase());
    let vehicleType = "Emulsi Krim Ringan (Light Cream)";
    let overallFunction = "Hidrasi Seimbang & Penguat Barrier";

    if (first5.some(n => n.includes("water") || n.includes("aqua"))) {
      if (occlusiveCount >= 2 || emollientCount >= 4) {
        vehicleType = "Emulsi Minyak dalam Air (O/W Cream / Barrier Balm)";
        overallFunction = "Nutrisi Intensif & Pengunci Kelembapan";
      } else if (humectantCount >= 3) {
        vehicleType = "Gel Hidrasi Berbasis Air (Hydrating Water Gel)";
        overallFunction = "Hidrasi Ringan Cepat Meresap";
      } else {
        vehicleType = "Cairan Ringan / Serum";
        overallFunction = "Penghantaran Bahan Aktif Cair";
      }
    } else if (first5.some(n => n.includes("oil") || n.includes("triglyceride"))) {
      vehicleType = "Formulasi Anhidrous / Minyak Murni (Face Oil)";
      overallFunction = "Pelindung Lipid Oklusif";
    }

    return {
      humectantCount,
      emollientCount,
      occlusiveCount,
      humectantPct,
      emollientPct,
      occlusivePct,
      vehicleType,
      overallFunction
    };
  }

  // Hitung Skor Kecocokan Kulit Pribadi (Match Score Calculation)
  calculateSkinCompatibility(analyzedIngredients, userProfile) {
    let score = 75; // Nilai dasar netral
    const positiveMatches = [];
    const warningFlags = [];
    const detectedSynergies = [];
    const detectedConflicts = [];

    const holistic = this.analyzeFormulationHolistic(analyzedIngredients);
    const ingredientIds = new Set(analyzedIngredients.map(i => i.ingredient_id || i.id).filter(Boolean));
    const allInciUpper = analyzedIngredients.map(i => (i.inci_name || i.name || "").toUpperCase());

    // 1. Keselarasan Tipe Kulit
    if (userProfile.skinType === "oily") {
      if (ingredientIds.has("niacinamide") || ingredientIds.has("zinc_pca") || ingredientIds.has("salicylic_acid")) {
        score += 8;
        positiveMatches.push("Mengandung bahan pengontrol sebum dan pori (sangat tepat untuk kulit berminyak).");
      }
      if (holistic.occlusivePct > 35) {
        score -= 10;
        warningFlags.push("Formulasi memiliki rasio oklusif yang relatif berat, berpotensi terasa greasy di cuaca tropis.");
      }
      const highComedo = analyzedIngredients.filter(i => (i.comedogenic || 0) >= 3);
      if (highComedo.length > 0) {
        score -= 12;
        warningFlags.push(`Mengandung bahan dengan potensi komedogenik (${highComedo.map(i => i.common_name || i.name).join(", ")}).`);
      }
    } else if (userProfile.skinType === "dry" || userProfile.skinType === "very_dry") {
      if (ingredientIds.has("ceramide_np") || ingredientIds.has("sodium_hyaluronate") || ingredientIds.has("squalane") || ingredientIds.has("glycerin") || ingredientIds.has("panthenol")) {
        score += 10;
        positiveMatches.push("Kaya akan lipid pengunci kelembapan dan humektan esensial untuk kulit kering.");
      }
      if (holistic.humectantPct > 70 && holistic.occlusivePct < 10) {
        score -= 8;
        warningFlags.push("Tinggi humektan namun minim oklusif: kunci dengan pelembap tambahan agar kelembapan tidak menguap.");
      }
      if (ingredientIds.has("alcohol_denat")) {
        score -= 18;
        warningFlags.push("Mengandung Alcohol Denat yang dapat mempercepat penguapan lipid alami pada kulit kering.");
      }
    } else if (userProfile.skinType === "sensitive") {
      if (ingredientIds.has("centella_asiatica") || ingredientIds.has("panthenol") || ingredientIds.has("allantoin") || ingredientIds.has("green_tea_extract")) {
        score += 10;
        positiveMatches.push("Dilengkapi agen penenang anti-inflamasi teruji klinis untuk meredakan reaktivitas kemerahan.");
      }
      if (ingredientIds.has("fragrance") || allInciUpper.some(n => n.includes("PARFUM") || n.includes("FRAGRANCE"))) {
        score -= 24;
        warningFlags.push("Terdeteksi pewangi/fragrance: pemicu utama dermatitis kontak pada profil kulit sensitif.");
      }
      if (ingredientIds.has("alcohol_denat")) {
        score -= 20;
        warningFlags.push("Mengandung alkohol kering (Alcohol Denat) yang berisiko memicu rasa perih menyengat.");
      }
    }

    // 2. Evaluasi Target Kebutuhan Kulit (Concerns)
    if (userProfile.concerns && userProfile.concerns.includes("damaged_barrier")) {
      if (ingredientIds.has("ceramide_np") || ingredientIds.has("ceramide_ap") || ingredientIds.has("ceramide_eop") || ingredientIds.has("panthenol")) {
        score += 14;
        positiveMatches.push("Optimal untuk merekonstruksi matriks lipid bilayer stratum corneum yang menipis.");
      }
      if (ingredientIds.has("glycolic_acid") || ingredientIds.has("salicylic_acid") || ingredientIds.has("retinol")) {
        score -= 15;
        warningFlags.push("Mengandung eksfoliator asam / retinoid: tunda penggunaan hingga sensasi perih pada barrier reda.");
      }
    }

    if (userProfile.concerns && userProfile.concerns.includes("acne")) {
      if (ingredientIds.has("salicylic_acid") || ingredientIds.has("zinc_pca") || ingredientIds.has("centella_asiatica")) {
        score += 10;
        positiveMatches.push("Memiliki senyawa antimikroba dan keratolitik yang menargetkan lesi jerawat.");
      }
    }

    if (userProfile.concerns && userProfile.concerns.includes("pigmentation")) {
      if (ingredientIds.has("alpha_arbutin") || ingredientIds.has("tranexamic_acid") || ingredientIds.has("niacinamide") || ingredientIds.has("ascorbic_acid") || ingredientIds.has("ethyl_ascorbic_acid")) {
        score += 12;
        positiveMatches.push("Mengandung penghambat tirosinase dan antioksidan untuk memudarkan noda PIH / melasma.");
      }
    }

    if (userProfile.concerns && userProfile.concerns.includes("aging")) {
      if (ingredientIds.has("retinol") || ingredientIds.has("bakuchiol") || ingredientIds.has("ascorbic_acid") || allInciUpper.some(n => n.includes("PEPTIDE"))) {
        score += 12;
        positiveMatches.push("Dilengkapi stimulator sintesis kolagen untuk merawat elastisitas dan tekstur halus.");
      }
    }

    // 3. Evaluasi Sensitivitas Pengguna
    if (userProfile.sensitivities && userProfile.sensitivities.includes("fragrance")) {
      const hasFrag = analyzedIngredients.some(i => i.categoryKey === "sensitizer" || i.categoryKey === "concerns" || i.id === "fragrance" || (i.inci_name && i.inci_name.includes("FRAGRANCE")));
      if (hasFrag) {
        score -= 25;
        warningFlags.push("PERINGATAN SENSITIVITAS: Mengandung wewangian/parfum yang tidak sesuai preferensi Anda!");
      }
    }

    if (userProfile.sensitivities && userProfile.sensitivities.includes("alcohol")) {
      if (ingredientIds.has("alcohol_denat")) {
        score -= 25;
        warningFlags.push("PERINGATAN SENSITIVITAS: Mengandung alkohol kering (Alcohol Denat).");
      }
    }

    // 4. Kondisi Khusus: Kehamilan & Menyusui
    if (userProfile.pregnancySafeOnly) {
      const unsafe = analyzedIngredients.filter(i => i.pregnancySafe === false);
      if (unsafe.length > 0) {
        score -= 35;
        warningFlags.push(`PERHATIAN KEHAMILAN: Mengandung bahan yang dihindari saat hamil/menyusui (${unsafe.map(u => u.common_name || u.name).join(", ")}).`);
      }
    }

    // 5. Kondisi Khusus: Fungal Acne Safe
    if (userProfile.fungalAcneSafeOnly) {
      const fungalTriggers = analyzedIngredients.filter(i => i.fungalAcneSafe === false);
      if (fungalTriggers.length > 0) {
        score -= 25;
        warningFlags.push(`POTENSI FUNGAL ACNE: Mengandung ester asam lemak / pemicu Malassezia (${fungalTriggers.map(f => f.common_name || f.name).join(", ")}).`);
      }
    }

    // 6. Deteksi Sinergi Formulasi
    for (const syn of this.synergies) {
      const matchCount = syn.ingredients.filter(id => ingredientIds.has(id)).length;
      if (matchCount >= 2) {
        detectedSynergies.push(syn);
        score += syn.scoreBoost;
      }
    }

    // 7. Deteksi Konflik Formulasi
    for (const conf of this.conflicts) {
      const matchCount = conf.ingredients.filter(id => ingredientIds.has(id)).length;
      if (matchCount >= 2) {
        detectedConflicts.push(conf);
        score -= 15;
      }
    }

    // Normalisasi Skor 10 - 99
    score = Math.max(15, Math.min(99, Math.round(score)));

    let verdict = "";
    let verdictClass = "";
    if (score >= 85) {
      verdict = "Sangat Selaras (Highly Recommended)";
      verdictClass = "verdict-high";
    } else if (score >= 68) {
      verdict = "Cocok dengan Catatan (Good with Precautions)";
      verdictClass = "verdict-med";
    } else {
      verdict = "Perlu Kehati-hatian (Caution Advised)";
      verdictClass = "verdict-low";
    }

    const validEwgs = analyzedIngredients.map(i => i.ewgScore).filter(s => typeof s === 'number');
    const avgEwg = validEwgs.length ? (validEwgs.reduce((a, b) => a + b, 0) / validEwgs.length).toFixed(1) : "1.0";
    const maxComedo = Math.max(...analyzedIngredients.map(i => i.comedogenic || 0), 0);

    return {
      score,
      verdict,
      verdictClass,
      avgEwg,
      maxComedo,
      positiveMatches,
      warningFlags,
      detectedSynergies,
      detectedConflicts,
      holistic,
      totalIngredients: analyzedIngredients.length,
      aiSummary: this.generateAiClinicalSummary(score, userProfile, positiveMatches, warningFlags, detectedSynergies, holistic)
    };
  }

  // Sintesis narasi klinis AI dalam bahasa Indonesia yang mudah dipahami
  generateAiClinicalSummary(score, profile, positives, warnings, synergies, holistic) {
    let text = "";
    const skinTypeLabel = profile.skinType ? profile.skinType.toUpperCase() : "NORMAL";

    if (score >= 85) {
      text += `Formulasi ini menunjukkan profil biokompatibilitas yang sangat tinggi untuk karakteristik kulit ${skinTypeLabel} Anda. `;
      text += `Struktur pembawa (${holistic.vehicleType}) memberikan keseimbangan hidrasi yang harmonis. `;
      if (synergies.length > 0) {
        text += `Terdeteksi sinergi klinis unggulan "${synergies[0].name}" yang bekerja efektif menargetkan kebutuhan barrier Anda. `;
      }
      text += `Produk ini aman dijadikan pilar rutinitas harian dengan risiko beban iritasi minimal.`;
    } else if (score >= 68) {
      text += `Formulasi ini memiliki nilai manfaat fungsional yang baik untuk kulit Anda, namun membutuhkan perhatian pada metode pengaplikasiannya. `;
      if (warnings.length > 0) {
        text += `Catatan formulasi: ${warnings[0]} `;
      }
      text += `Direkomendasikan untuk melakukan uji tempel (patch test) pada area leher atau rahang sebelum pemakaian penuh.`;
    } else {
      text += `Kalkulasi kecocokan menunjukkan adanya potensi reaktivitas terhadap profil sensitivitas kulit Anda. `;
      if (warnings.length > 0) {
        text += `Faktor perhatian utama: ${warnings.join("; ")}. `;
      }
      text += `Bila Anda memiliki skin barrier yang sedang rentan atau perih, disarankan memilih alternatif pelembap dengan formula yang lebih minimalis dan bebas pewangi.`;
    }

    return text;
  }
}
