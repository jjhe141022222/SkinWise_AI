// ==============================================================================
// SkinWise AI - Formulation Interaction & Physicochemical Compatibility Matrix
// 4-Tier Scientific Interaction Classification:
// 1. COMPATIBLE
// 2. FORMULATION_CONSIDERATION ("Potentially compatible with formulation considerations")
// 3. REQUIRES_EVALUATION ("Interaction requiring further evaluation")
// 4. INSUFFICIENT_EVIDENCE ("Insufficient evidence")
// Distinguishes experimental/clinical evidence from theoretical hypotheses.
// ==============================================================================

export const INTERACTION_CLASSIFICATIONS = {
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

export const SYNERGY_PAIRS = [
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

export const CONFLICT_PAIRS = [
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

export const INTERACTION_NETWORK_NODES = [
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

export const INTERACTION_NETWORK_EDGES = [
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
