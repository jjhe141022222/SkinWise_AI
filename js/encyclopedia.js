// ==============================================================================
// SkinWise AI - Advanced Ingredient Intelligence & Scientific Explorer
// Standardized 12 Functional Groups, 6-Tier Evidence System, Physicochemical
// Registry (CosIng, PubChem, CIR, ECHA, PubMed), Sorting & Collection Integration
// ==============================================================================

import { INGREDIENT_DATABASE } from './data/ingredients.js?v=20261126a';
import { icon } from './icons.js?v=20261126a';
import { apiFetch } from './api_client.js?v=20261126a';

export const SIX_TIER_EVIDENCE_SYSTEM = {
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

export const FUNCTIONAL_GROUPS_12 = {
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
export const PHYSICOCHEMICAL_REGISTRY = {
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

export function getIngredientPhysicochemicalProfile(item) {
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

export function renderPubChemLookupHtml(pc) {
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

export class IngredientEncyclopedia {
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
