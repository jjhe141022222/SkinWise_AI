// ==============================================================================
// SkinWise AI - Structured Cosmetic Ingredient Database (INCI Schema)
// Sesuai Standar CosIng (European Commission), PubChem, CIR & Dermatologi Klinis
// ==============================================================================

export const EVIDENCE_LEVELS = {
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

export const INGREDIENT_DATABASE = [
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
export function getEwgBadge(score) {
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
