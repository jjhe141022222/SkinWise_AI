from datetime import date, datetime, timezone
import json
import os
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.db.catalog_expansion import (
    EXPANSION_INGREDIENTS,
    EXPANSION_INTERACTIONS,
    EXPANSION_PRODUCTS,
    EXPANSION_SYNONYMS,
)
from app.models.tables import (
    EvidenceReference,
    Ingredient,
    IngredientInteraction,
    IngredientSynonym,
    Product,
    ProductBarcode,
    ProductIngredient,
    ProductRegistration,
    User,
    UserProfile,
)

SEED_INGREDIENTS = [
    {
        "ingredient_id": "niacinamide",
        "inci_name": "NIACINAMIDE",
        "common_name": "Vitamin B3 (Nicotinamide)",
        "ingredient_category": "Barrier & Sebum Regulator",
        "cosmetic_function": "Skin conditioning, Smoothing, Sebum regulating",
        "benefits": "Supports stratum corneum ceramide synthesis and reduces uneven tone appearance.",
        "mechanism_of_action": "NAD+/NADP+ precursor; inhibits melanosome transfer to keratinocytes.",
        "potential_concerns": "Transient flushing reported at >10% or compromised barriers.",
        "concentration_information": "Clinical studies commonly evaluate 2%-5%; exact product % requires manufacturer disclosure.",
        "ph_information": "Optimal pH 5.0-7.0",
        "solubility_information": "Water-soluble",
        "evidence_level": "Level 1: Strong Clinical Evidence",
        "data_source": "EU CosIng Ref 35596; PubChem CID 936; Bissett et al. 2005",
    },
    {
        "ingredient_id": "ceramide_np",
        "inci_name": "CERAMIDE NP",
        "common_name": "Ceramide 3",
        "ingredient_category": "Skin Barrier Restorative",
        "cosmetic_function": "Skin conditioning, Lipid lamellar matrix",
        "benefits": "Reinforces intercellular lipid bilayers to reduce transepidermal water loss.",
        "mechanism_of_action": "Integrates into stratum corneum lamellar lipid organization.",
        "potential_concerns": "Low sensitization risk per CIR safety evaluation.",
        "concentration_information": "Typically formulated at 0.05%-1.0% in lamellar emulsions.",
        "ph_information": "pH 4.5-6.5",
        "solubility_information": "Lipid / emulsion-dispersible",
        "evidence_level": "Level 1: Strong Clinical Evidence",
        "data_source": "EU CosIng; CIR Expert Panel",
    },
    {
        "ingredient_id": "salicylic_acid",
        "inci_name": "SALICYLIC ACID",
        "common_name": "Beta Hydroxy Acid (BHA)",
        "ingredient_category": "Chemical Exfoliant",
        "cosmetic_function": "Keratolytic, Skin conditioning, Preservative",
        "benefits": "Unclogs sebum-rich follicular openings and refines surface texture.",
        "mechanism_of_action": "Lipophilic phenolic acid disrupting corneodesmosome cohesion.",
        "potential_concerns": "Can cause dryness/peeling; regulated concentration caps apply.",
        "concentration_information": "EU/BPOM leave-on limits apply (typically up to 2.0%).",
        "ph_information": "pH 3.0-4.0",
        "solubility_information": "Lipophilic / glycol-solubilized",
        "evidence_level": "Level 1: Strong Clinical Evidence",
        "data_source": "EU CosIng Annex III; PubChem CID 338; CIR",
    },
    {
        "ingredient_id": "panthenol",
        "inci_name": "PANTHENOL",
        "common_name": "Pro-Vitamin B5",
        "ingredient_category": "Humectant & Soothing Agent",
        "cosmetic_function": "Skin conditioning, Humectant, Soothing",
        "benefits": "Attracts moisture and reduces subjective post-cleansing tightness.",
        "mechanism_of_action": "Enzymatically oxidized to pantothenic acid supporting epidermal lipid synthesis.",
        "potential_concerns": "Very low irritation risk.",
        "concentration_information": "Commonly 0.5%-5.0% in soothing emulsions.",
        "ph_information": "pH 4.0-7.0",
        "solubility_information": "Water-soluble",
        "evidence_level": "Level 2: Moderate Clinical Evidence",
        "data_source": "EU CosIng; PubChem CID 13004068; Ebner et al. 2002",
    },
    {
        "ingredient_id": "glycerin",
        "inci_name": "GLYCERIN",
        "common_name": "Glycerol",
        "ingredient_category": "Humectant",
        "cosmetic_function": "Humectant, Skin protecting",
        "benefits": "Maintains stratum corneum hydration and supports desquamation enzymes.",
        "mechanism_of_action": "Hygroscopic polyol transported via aquaporin-3 channels.",
        "potential_concerns": "Minimal irritation risk; tacky feel above 10% if unbuffered.",
        "concentration_information": "Usually 2%-10% in leave-on products.",
        "ph_information": "pH 3.0-9.0",
        "solubility_information": "Water-soluble",
        "evidence_level": "Level 1: Strong Clinical Evidence",
        "data_source": "EU CosIng; CIR; PubChem CID 753",
    },
    {
        "ingredient_id": "squalane",
        "inci_name": "SQUALANE",
        "common_name": "Hydrogenated Squalene",
        "ingredient_category": "Biomimetic Emollient",
        "cosmetic_function": "Emollient, Skin conditioning, Refatting",
        "benefits": "Softens skin surface and reduces transepidermal moisture loss without heavy residue.",
        "mechanism_of_action": "Saturated hydrocarbon structurally related to native human sebum squalene.",
        "potential_concerns": "Low irritation and low comedogenic profile.",
        "concentration_information": "Commonly 1%-15% in barrier creams and facial oils.",
        "ph_information": "Non-aqueous / pH-independent",
        "solubility_information": "Oil-soluble",
        "evidence_level": "Level 2: Moderate Clinical Evidence",
        "data_source": "EU CosIng; CIR; PubChem CID 8089",
    },
    {
        "ingredient_id": "sodium_hyaluronate",
        "inci_name": "SODIUM HYALURONATE",
        "common_name": "Hyaluronic Acid Salt",
        "ingredient_category": "Humectant",
        "cosmetic_function": "Humectant, Skin conditioning",
        "benefits": "Binds surface water to hydrate stratum corneum.",
        "mechanism_of_action": "Polysaccharide salt forming a hydrated film on the skin surface.",
        "potential_concerns": "Low molecular weight fragments may occasionally feel irritating on broken skin.",
        "concentration_information": "Commonly 0.1%-2.0% in aqueous serums.",
        "ph_information": "pH 5.0-7.5",
        "solubility_information": "Water-soluble",
        "evidence_level": "Level 1: Strong Clinical Evidence",
        "data_source": "EU CosIng; CIR; PubChem",
    },
    {
        "ingredient_id": "centella_asiatica_extract",
        "inci_name": "CENTELLA ASIATICA EXTRACT",
        "common_name": "Cica / Gotu Kola Extract",
        "ingredient_category": "Skin-Soothing Agent",
        "cosmetic_function": "Skin conditioning, Soothing, Antioxidant",
        "benefits": "Supports soothing of visible redness and skin comfort.",
        "mechanism_of_action": "Contains triterpenoid saponins (madecassoside, asiaticoside) studied in soothing assays.",
        "potential_concerns": "Rare botanical contact sensitization.",
        "concentration_information": "Extract % varies widely by standardization.",
        "ph_information": "pH 4.5-7.0",
        "solubility_information": "Water/glycol dispersible",
        "evidence_level": "Level 2: Moderate Clinical Evidence",
        "data_source": "EU CosIng; Bylka et al.",
    },
    {
        "ingredient_id": "retinol",
        "inci_name": "RETINOL",
        "common_name": "Vitamin A",
        "ingredient_category": "Cell-Communicating Retinoid",
        "cosmetic_function": "Skin conditioning",
        "benefits": "Supports epidermal turnover and helps improve fine-line and uneven-tone appearance.",
        "mechanism_of_action": "Converted in keratinocytes to retinoic acid binding nuclear RAR/RXR receptors.",
        "potential_concerns": "Can trigger erythema, dryness, and peeling; avoid layering simultaneously with strong exfoliants; pregnancy precaution applies.",
        "concentration_information": "EU SCCS limits facial leave-on retinol equivalents (e.g., 0.3% max).",
        "ph_information": "pH 5.5-6.5",
        "solubility_information": "Oil-soluble",
        "evidence_level": "Level 1: Strong Clinical Evidence",
        "data_source": "EU CosIng; SCCS; PubChem CID 445354",
    },
    {
        "ingredient_id": "zinc_pca",
        "inci_name": "ZINC PCA",
        "common_name": "Zinc Pyrrolidone Carboxylate",
        "ingredient_category": "Sebum-Regulating & Humectant",
        "cosmetic_function": "Skin conditioning, Sebum regulating, Humectant",
        "benefits": "Supports oil-shine moderation and blemish-prone skin care.",
        "mechanism_of_action": "Combines zinc ion 5-alpha-reductase modulation with PCA humectancy.",
        "potential_concerns": "Generally well tolerated at cosmetic concentrations.",
        "concentration_information": "Typically 0.2%-1.5% in serums.",
        "ph_information": "pH 4.5-6.5",
        "solubility_information": "Water-soluble",
        "evidence_level": "Level 2: Moderate Clinical Evidence",
        "data_source": "EU CosIng; PubChem",
    },
    {
        "ingredient_id": "phenoxyethanol",
        "inci_name": "PHENOXYETHANOL",
        "common_name": "Phenoxyethanol",
        "ingredient_category": "Preservative",
        "cosmetic_function": "Preservative",
        "benefits": "Protects water-based formulations against microbial contamination.",
        "mechanism_of_action": "Broad-spectrum antimicrobial preservative.",
        "potential_concerns": "Regulated max 1.0% in EU/ASEAN cosmetics; mild stinging in highly compromised barriers.",
        "concentration_information": "Regulated cap <= 1.0% in EU/BPOM.",
        "ph_information": "pH 3.0-8.5",
        "solubility_information": "Partially water-soluble / glycol-miscible",
        "evidence_level": "Level 1: Strong Clinical Evidence",
        "data_source": "EU CosIng Annex V; SCCS",
    },
    {
        "ingredient_id": "fragrance",
        "inci_name": "PARFUM",
        "common_name": "Fragrance / Parfum",
        "ingredient_category": "Fragrance",
        "cosmetic_function": "Perfuming",
        "benefits": "Provides sensory scent only; no barrier or clinical skin benefit.",
        "mechanism_of_action": "Volatile aromatic mixture.",
        "potential_concerns": "Common cause of cosmetic contact sensitivity in reactive skin.",
        "concentration_information": "Undisclosed proprietary blend.",
        "ph_information": "N/A",
        "solubility_information": "Oil/alcohol soluble",
        "evidence_level": "Regulatory Consensus (Safety/Allergen)",
        "data_source": "EU CosIng; SCCS Fragrance Allergens",
    },
    {
        "ingredient_id": "alcohol_denat",
        "inci_name": "ALCOHOL DENAT.",
        "common_name": "Denatured Ethanol",
        "ingredient_category": "Solvent",
        "cosmetic_function": "Solvent, Astringent, Penetration enhancer",
        "benefits": "Lightweight solvent for lipophilic actives and fast-dry sunscreens.",
        "mechanism_of_action": "Volatile organic solvent.",
        "potential_concerns": "Can increase surface dryness or irritation in dry/sensitive skin.",
        "concentration_information": "Undisclosed unless specified.",
        "ph_information": "N/A",
        "solubility_information": "Miscible with water and oils",
        "evidence_level": "Regulatory Consensus (Formulation Role)",
        "data_source": "EU CosIng; CIR",
    },
    {
        "ingredient_id": "aqua",
        "inci_name": "AQUA",
        "common_name": "Water",
        "ingredient_category": "Solvent",
        "cosmetic_function": "Solvent",
        "benefits": "Primary aqueous carrier dissolving water-soluble cosmetic actives and humectants.",
        "mechanism_of_action": "Polar solvent base.",
        "potential_concerns": "Generally well tolerated across skin types.",
        "concentration_information": "Formulation base; exact % undisclosed.",
        "ph_information": "Neutral ~7.0",
        "solubility_information": "Universal aqueous phase",
        "evidence_level": "Regulatory Consensus (Formulation Role)",
        "data_source": "EU CosIng",
    },
    {
        "ingredient_id": "dimethicone",
        "inci_name": "DIMETHICONE",
        "common_name": "Polydimethylsiloxane",
        "ingredient_category": "Emollient",
        "cosmetic_function": "Emollient, Skin protectant, Antifoaming",
        "benefits": "Forms a breathable, non-greasy protective film reducing transepidermal water loss.",
        "mechanism_of_action": "Silicone polymer smoothing corneocyte surface.",
        "potential_concerns": "Generally non-comedogenic; personal preference for silicone-free formulas varies.",
        "concentration_information": "Commonly 1%-5% in emulsions.",
        "ph_information": "Stable pH 3-9",
        "solubility_information": "Silicone/oil-miscible",
        "evidence_level": "Level 1: Strong Clinical Evidence",
        "data_source": "EU CosIng; CIR Expert Panel",
    },
    {
        "ingredient_id": "ascorbic_acid",
        "inci_name": "ASCORBIC ACID",
        "common_name": "Vitamin C (L-Ascorbic Acid)",
        "ingredient_category": "Antioxidant",
        "cosmetic_function": "Antioxidant, Skin conditioning",
        "benefits": "Provides antioxidant photoprotection support and helps brighten uneven tone.",
        "mechanism_of_action": "Free-radical scavenger and tyrosinase pathway modulator.",
        "potential_concerns": "Low-pH formulas may sting sensitive or compromised skin; oxidizes if poorly stabilized.",
        "concentration_information": "Commonly 5%-20% in leave-on serums.",
        "ph_information": "Optimal < 3.5",
        "solubility_information": "Water-soluble",
        "evidence_level": "Level 1: Strong Clinical Evidence",
        "data_source": "EU CosIng; PubChem CID 54670067; CIR",
    },
    {
        "ingredient_id": "tocopherol",
        "inci_name": "TOCOPHEROL",
        "common_name": "Vitamin E",
        "ingredient_category": "Antioxidant",
        "cosmetic_function": "Antioxidant, Skin conditioning",
        "benefits": "Lipid-soluble antioxidant supporting formula stability and surface lipid protection.",
        "mechanism_of_action": "Scavenges lipid peroxyl radicals in stratum corneum.",
        "potential_concerns": "Rare contact sensitivity in predisposed individuals.",
        "concentration_information": "Commonly 0.1%-1%.",
        "ph_information": "N/A",
        "solubility_information": "Oil-soluble",
        "evidence_level": "Level 2: Moderate Clinical Evidence",
        "data_source": "EU CosIng; CIR Expert Panel",
    },
    {
        "ingredient_id": "tocopheryl_acetate",
        "inci_name": "TOCOPHERYL ACETATE",
        "common_name": "Vitamin E Acetate",
        "ingredient_category": "Antioxidant",
        "cosmetic_function": "Antioxidant, Skin conditioning",
        "benefits": "Stable esterified Vitamin E supporting skin conditioning and lipid antioxidant defense.",
        "mechanism_of_action": "Lipophilic antioxidant ester.",
        "potential_concerns": "Generally well tolerated; rare sensitivity reported.",
        "concentration_information": "Commonly 0.1%-1%.",
        "ph_information": "N/A",
        "solubility_information": "Oil-soluble",
        "evidence_level": "Level 2: Moderate Clinical Evidence",
        "data_source": "EU CosIng; CIR Expert Panel",
    },
    {
        "ingredient_id": "butyrospermum_parkii_butter",
        "inci_name": "BUTYROSPERMUM PARKII BUTTER",
        "common_name": "Shea Butter",
        "ingredient_category": "Emollient",
        "cosmetic_function": "Skin conditioning, Viscosity controlling, Emollient",
        "benefits": "Rich plant lipid butter that softens dry skin and helps reduce moisture loss.",
        "mechanism_of_action": "Triglyceride and unsaponifiable lipid barrier conditioning.",
        "potential_concerns": "Rich texture may feel heavy on very oily or acne-prone skin.",
        "concentration_information": "Undisclosed unless specified.",
        "ph_information": "N/A",
        "solubility_information": "Oil-soluble",
        "evidence_level": "Level 2: Moderate Clinical Evidence",
        "data_source": "EU CosIng; CIR",
    },
    {
        "ingredient_id": "butylene_glycol",
        "inci_name": "BUTYLENE GLYCOL",
        "common_name": "1,3-Butanediol",
        "ingredient_category": "Humectant",
        "cosmetic_function": "Humectant, Solvent, Skin conditioning",
        "benefits": "Lightweight humectant and solvent improving spreadability and hydration.",
        "mechanism_of_action": "Hygroscopic diol retaining water in upper stratum corneum.",
        "potential_concerns": "Generally well tolerated; rare sensitivity at high levels.",
        "concentration_information": "Commonly 1%-10%.",
        "ph_information": "Stable pH 3-9",
        "solubility_information": "Water/alcohol miscible",
        "evidence_level": "Regulatory Consensus (Formulation Role)",
        "data_source": "EU CosIng; CIR",
    },
    {
        "ingredient_id": "allantoin",
        "inci_name": "ALLANTOIN",
        "common_name": "Allantoin",
        "ingredient_category": "Skin-Soothing Agent",
        "cosmetic_function": "Skin protecting, Soothing, Skin conditioning",
        "benefits": "Calms mild skin discomfort and supports smooth surface conditioning.",
        "mechanism_of_action": "Keratolytic-soothing surface protectant.",
        "potential_concerns": "Low irritation potential.",
        "concentration_information": "Typically 0.1%-0.5%.",
        "ph_information": "pH 4.0-8.0",
        "solubility_information": "Sparingly water-soluble",
        "evidence_level": "Level 2: Moderate Clinical Evidence",
        "data_source": "EU CosIng; CIR",
    },
    {
        "ingredient_id": "madecassoside",
        "inci_name": "MADECASSOSIDE",
        "common_name": "Madecassoside (Centella Triterpene)",
        "ingredient_category": "Skin-Soothing Agent",
        "cosmetic_function": "Skin conditioning, Soothing",
        "benefits": "Purified Centella fraction supporting redness calming and barrier comfort.",
        "mechanism_of_action": "Modulates inflammatory mediators and supports collagen/barrier homeostasis.",
        "potential_concerns": "Generally well tolerated.",
        "concentration_information": "Commonly 0.05%-0.5%.",
        "ph_information": "pH 4.5-7.5",
        "solubility_information": "Water/glycol soluble",
        "evidence_level": "Level 2: Moderate Clinical Evidence",
        "data_source": "EU CosIng; PubChem",
    },
    {
        "ingredient_id": "betaine_salicylate",
        "inci_name": "BETAINE SALICYLATE",
        "common_name": "Betaine Salicylate (Mild BHA)",
        "ingredient_category": "Chemical Exfoliant",
        "cosmetic_function": "Keratolytic, Skin conditioning",
        "benefits": "Gentle BHA derivative helping clear congested pores with lower stinging than free salicylic acid.",
        "mechanism_of_action": "Mild keratolytic action in sebum-rich pores.",
        "potential_concerns": "Over-exfoliation risk if stacked with multiple acids or retinoids.",
        "concentration_information": "Commonly 2%-4% (note: 4% betaine salicylate is milder than 2% free BHA).",
        "ph_information": "pH 3.5-4.5",
        "solubility_information": "Water-soluble",
        "evidence_level": "Level 2: Moderate Clinical Evidence",
        "data_source": "EU CosIng",
    },
    {
        "ingredient_id": "glycolic_acid",
        "inci_name": "GLYCOLIC ACID",
        "common_name": "Alpha Hydroxy Acid (AHA)",
        "ingredient_category": "Chemical Exfoliant",
        "cosmetic_function": "Buffering, Exfoliant, Keratolytic",
        "benefits": "Exfoliates surface corneocytes to improve uneven tone and rough texture.",
        "mechanism_of_action": "Reduces corneocyte cohesion via low-pH AHA activity.",
        "potential_concerns": "Can cause stinging, peeling, and increased sun sensitivity; use sunscreen daily.",
        "concentration_information": "Leave-on cosmetic products typically <= 10%.",
        "ph_information": "Optimal pH 3.5-4.2",
        "solubility_information": "Water-soluble",
        "evidence_level": "Level 1: Strong Clinical Evidence",
        "data_source": "EU CosIng; CIR Expert Panel",
    },
    {
        "ingredient_id": "1_2_hexanediol",
        "inci_name": "1,2-HEXANEDIOL",
        "common_name": "1,2-Hexanediol",
        "ingredient_category": "Humectant",
        "cosmetic_function": "Humectant, Solvent, Preservative booster",
        "benefits": "Multi-functional humectant and antimicrobial-supporting glycol.",
        "mechanism_of_action": "Water-binding diol reducing water activity.",
        "potential_concerns": "Generally well tolerated at standard cosmetic levels.",
        "concentration_information": "Commonly 0.5%-2%.",
        "ph_information": "Broad pH stability",
        "solubility_information": "Water/oil miscible",
        "evidence_level": "Regulatory Consensus (Formulation Role)",
        "data_source": "EU CosIng; CIR",
    },
    {
        "ingredient_id": "c15_19_alkane",
        "inci_name": "C15-19 ALKANE",
        "common_name": "C15-19 Alkane",
        "ingredient_category": "Emollient",
        "cosmetic_function": "Emollient, Solvent",
        "benefits": "Lightweight plant-derived hydrocarbon emollient providing silky spreadability.",
        "mechanism_of_action": "Non-polar emollient smoothing surface friction.",
        "potential_concerns": "Low irritation potential.",
        "concentration_information": "Undisclosed unless specified.",
        "ph_information": "N/A",
        "solubility_information": "Oil-miscible",
        "evidence_level": "Regulatory Consensus (Formulation Role)",
        "data_source": "EU CosIng",
    },
    {
        "ingredient_id": "distarch_phosphate",
        "inci_name": "DISTARCH PHOSPHATE",
        "common_name": "Distarch Phosphate",
        "ingredient_category": "Skin-Conditioning Agent",
        "cosmetic_function": "Skin conditioning, Viscosity controlling, Bulking",
        "benefits": "Cross-linked starch improving matte skin feel and emulsion texture.",
        "mechanism_of_action": "Absorbent modified starch polymer.",
        "potential_concerns": "Low irritation potential.",
        "concentration_information": "Undisclosed unless specified.",
        "ph_information": "Stable pH 4-8",
        "solubility_information": "Dispersible",
        "evidence_level": "Regulatory Consensus (Formulation Role)",
        "data_source": "EU CosIng; CIR",
    },
    {
        "ingredient_id": "glyceryl_stearate_citrate",
        "inci_name": "GLYCERYL STEARATE CITRATE",
        "common_name": "Glyceryl Stearate Citrate",
        "ingredient_category": "Emulsifier",
        "cosmetic_function": "Emulsifying, Skin conditioning",
        "benefits": "Anionic O/W emulsifier stabilizing creams and lotions with mild skin feel.",
        "mechanism_of_action": "Amphiphilic surfactant stabilizing oil-water interface.",
        "potential_concerns": "Generally well tolerated.",
        "concentration_information": "Commonly 1%-4%.",
        "ph_information": "pH 5.0-7.5",
        "solubility_information": "Oil/warm-water dispersible",
        "evidence_level": "Regulatory Consensus (Formulation Role)",
        "data_source": "EU CosIng",
    },
    {
        "ingredient_id": "isopropyl_palmitate",
        "inci_name": "ISOPROPYL PALMITATE",
        "common_name": "Isopropyl Palmitate",
        "ingredient_category": "Emollient",
        "cosmetic_function": "Emollient, Skin conditioning, Solvent",
        "benefits": "Fast-absorbing ester emollient softening dry skin.",
        "mechanism_of_action": "Lipophilic fatty acid ester.",
        "potential_concerns": "May feel comedogenic for acne-prone facial skin; common in body lotions.",
        "concentration_information": "Undisclosed unless specified.",
        "ph_information": "N/A",
        "solubility_information": "Oil-soluble",
        "evidence_level": "Regulatory Consensus (Formulation Role)",
        "data_source": "EU CosIng; CIR",
    },
    {
        "ingredient_id": "carbomer",
        "inci_name": "CARBOMER",
        "common_name": "Carbomer",
        "ingredient_category": "Thickener",
        "cosmetic_function": "Emulsion stabilising, Gel forming, Viscosity controlling",
        "benefits": "Creates lightweight, non-sticky aqueous gel textures.",
        "mechanism_of_action": "Cross-linked polyacrylic acid polymer neutralized to form gel network.",
        "potential_concerns": "Generally non-irritating.",
        "concentration_information": "Commonly 0.1%-1%.",
        "ph_information": "Gel forms at pH 5.5-7.5",
        "solubility_information": "Water-dispersible",
        "evidence_level": "Regulatory Consensus (Formulation Role)",
        "data_source": "EU CosIng; CIR",
    },
    {
        "ingredient_id": "cetearyl_alcohol",
        "inci_name": "CETEARYL ALCOHOL",
        "common_name": "Cetearyl Alcohol (Fatty Alcohol)",
        "ingredient_category": "Emollient",
        "cosmetic_function": "Emollient, Emulsion stabilising, Viscosity controlling",
        "benefits": "Non-drying fatty alcohol that thickens emulsions and softens skin.",
        "mechanism_of_action": "Long-chain cetyl/stearyl alcohol blend.",
        "potential_concerns": "Distinct from drying ethanol; rare sensitivity in predisposed skin.",
        "concentration_information": "Commonly 1%-5%.",
        "ph_information": "N/A",
        "solubility_information": "Oil-soluble",
        "evidence_level": "Regulatory Consensus (Formulation Role)",
        "data_source": "EU CosIng; CIR",
    },
    {
        "ingredient_id": "sodium_hydroxide",
        "inci_name": "SODIUM HYDROXIDE",
        "common_name": "Sodium Hydroxide (pH Adjuster)",
        "ingredient_category": "pH Adjuster",
        "cosmetic_function": "Buffering, Denaturant",
        "benefits": "Adjusts finished formulation pH and neutralizes carbomer gels.",
        "mechanism_of_action": "Alkaline buffering agent used in trace amounts.",
        "potential_concerns": "Safe at trace neutralizing levels in finished cosmetic products.",
        "concentration_information": "Trace pH-adjusting levels.",
        "ph_information": "pH adjuster",
        "solubility_information": "Water-soluble",
        "evidence_level": "Regulatory Consensus (Formulation Role)",
        "data_source": "EU CosIng; CIR",
    },
    {
        "ingredient_id": "persea_gratissima_oil",
        "inci_name": "PERSEA GRATISSIMA OIL",
        "common_name": "Avocado Oil",
        "ingredient_category": "Emollient",
        "cosmetic_function": "Emollient, Skin conditioning",
        "benefits": "Plant oil rich in oleic acid and phytosterols to nourish dry skin.",
        "mechanism_of_action": "Lipid replenishment of dry stratum corneum.",
        "potential_concerns": "Rich plant oil; monitor if very acne-prone.",
        "concentration_information": "Undisclosed unless specified.",
        "ph_information": "N/A",
        "solubility_information": "Oil-soluble",
        "evidence_level": "Level 2: Moderate Clinical Evidence",
        "data_source": "EU CosIng; CIR",
    },
    {
        "ingredient_id": "vitis_vinifera_seed_oil",
        "inci_name": "VITIS VINIFERA SEED OIL",
        "common_name": "Grape Seed Oil",
        "ingredient_category": "Emollient",
        "cosmetic_function": "Emollient, Skin conditioning",
        "benefits": "Lightweight linoleic-acid-rich plant oil supporting barrier softness.",
        "mechanism_of_action": "Linoleic triglyceride lipid conditioning.",
        "potential_concerns": "Generally well tolerated.",
        "concentration_information": "Undisclosed unless specified.",
        "ph_information": "N/A",
        "solubility_information": "Oil-soluble",
        "evidence_level": "Level 2: Moderate Clinical Evidence",
        "data_source": "EU CosIng; CIR",
    },
    {
        "ingredient_id": "glyceryl_glucoside",
        "inci_name": "GLYCERYL GLUCOSIDE",
        "common_name": "Glyceryl Glucoside",
        "ingredient_category": "Humectant",
        "cosmetic_function": "Humectant, Skin conditioning",
        "benefits": "Supports skin hydration pathways and moisture retention.",
        "mechanism_of_action": "Humectant conjugate of glycerol and glucose.",
        "potential_concerns": "Low irritation potential.",
        "concentration_information": "Undisclosed unless specified.",
        "ph_information": "pH 4.5-7.5",
        "solubility_information": "Water-soluble",
        "evidence_level": "Level 2: Moderate Clinical Evidence",
        "data_source": "EU CosIng",
    },
    {
        "ingredient_id": "ceramide_ap",
        "inci_name": "CERAMIDE AP",
        "common_name": "Ceramide AP",
        "ingredient_category": "Skin Barrier Restorative",
        "cosmetic_function": "Skin conditioning",
        "benefits": "Complements Ceramide NP/EOP in multi-ceramide barrier formulations.",
        "mechanism_of_action": "Lamellar lipid barrier constituent.",
        "potential_concerns": "Low irritation potential.",
        "concentration_information": "Undisclosed unless specified.",
        "ph_information": "pH 5.0-7.0",
        "solubility_information": "Lipid-dispersible",
        "evidence_level": "Level 1: Strong Clinical Evidence",
        "data_source": "EU CosIng; CIR",
    },
    {
        "ingredient_id": "ceramide_eop",
        "inci_name": "CERAMIDE EOP",
        "common_name": "Ceramide EOP (Ceramide 1)",
        "ingredient_category": "Skin Barrier Restorative",
        "cosmetic_function": "Skin conditioning",
        "benefits": "Long-chain ceramide supporting lamellar lipid organization.",
        "mechanism_of_action": "Structural stratum corneum lipid.",
        "potential_concerns": "Low irritation potential.",
        "concentration_information": "Undisclosed unless specified.",
        "ph_information": "pH 5.0-7.0",
        "solubility_information": "Lipid-dispersible",
        "evidence_level": "Level 1: Strong Clinical Evidence",
        "data_source": "EU CosIng; CIR",
    },
    {
        "ingredient_id": "cholesterol",
        "inci_name": "CHOLESTEROL",
        "common_name": "Cholesterol",
        "ingredient_category": "Skin Barrier Restorative",
        "cosmetic_function": "Emollient, Emulsion stabilising, Skin conditioning",
        "benefits": "Physiological stratum corneum lipid pairing with ceramides and fatty acids.",
        "mechanism_of_action": "Supports physiological 3:1:1 barrier lipid matrix.",
        "potential_concerns": "Low irritation potential.",
        "concentration_information": "Undisclosed unless specified.",
        "ph_information": "N/A",
        "solubility_information": "Oil-soluble",
        "evidence_level": "Level 1: Strong Clinical Evidence",
        "data_source": "EU CosIng; CIR",
    },
    {
        "ingredient_id": "snail_secretion_filtrate",
        "inci_name": "SNAIL SECRETION FILTRATE",
        "common_name": "Snail Mucin Filtrate",
        "ingredient_category": "Humectant",
        "cosmetic_function": "Skin conditioning, Humectant",
        "benefits": "Glycoprotein-rich humectant supporting surface hydration and comfort.",
        "mechanism_of_action": "Hygroscopic mucopolysaccharide matrix.",
        "potential_concerns": "Rare sensitivity in individuals reactive to animal/mollusk-derived proteins.",
        "concentration_information": "Undisclosed unless specified.",
        "ph_information": "pH 5.5-7.0",
        "solubility_information": "Water-soluble",
        "evidence_level": "Level 3: Limited Clinical Evidence",
        "data_source": "EU CosIng",
    },
    {
        "ingredient_id": "citric_acid",
        "inci_name": "CITRIC ACID",
        "common_name": "Citric Acid (pH Adjuster)",
        "ingredient_category": "pH Adjuster",
        "cosmetic_function": "Buffering, Chelating",
        "benefits": "Adjusts formulation pH and supports chelation stability.",
        "mechanism_of_action": "Weak alpha-hydroxy organic acid buffer.",
        "potential_concerns": "Safe at buffering levels; high exfoliating levels require pH care.",
        "concentration_information": "Typically trace buffering levels (<0.5%).",
        "ph_information": "pH adjuster",
        "solubility_information": "Water-soluble",
        "evidence_level": "Regulatory Consensus (Formulation Role)",
        "data_source": "EU CosIng; CIR",
    },
]


def seed_initial_data(db: Session) -> None:
    existing_by_id = {row.ingredient_id: row for row in db.query(Ingredient).all()}
    existing_by_inci = {row.inci_name.upper(): row for row in existing_by_id.values()}
    for item in [*SEED_INGREDIENTS, *EXPANSION_INGREDIENTS]:
        iid = item["ingredient_id"]
        inci_key = item["inci_name"].upper()
        if iid in existing_by_id or inci_key in existing_by_inci:
            continue
        new_ing = Ingredient(**item, last_verified_at=datetime.now(timezone.utc))
        db.add(new_ing)
        existing_by_id[iid] = new_ing
        existing_by_inci[inci_key] = new_ing
    db.flush()

    existing_syns = {
        (s.ingredient_id, s.normalized_text.lower()) for s in db.query(IngredientSynonym).all()
    }
    for syn_text, target_iid in EXPANSION_SYNONYMS:
        norm_syn = syn_text.strip().lower()
        if target_iid in existing_by_id and (target_iid, norm_syn) not in existing_syns:
            db.add(
                IngredientSynonym(
                    ingredient_id=target_iid,
                    synonym_text=syn_text.strip(),
                    normalized_text=norm_syn,
                )
            )
            existing_syns.add((target_iid, norm_syn))
    db.flush()

    existing_refs = {
        (r.ingredient_id, r.source_title) for r in db.query(EvidenceReference).all()
    }
    seed_refs = [
        EvidenceReference(
            ingredient_id="niacinamide",
            source_title="European Commission CosIng — NIACINAMIDE (Ref No. 35596)",
            author_or_institution="European Commission DG GROW",
            publication_date=date(2024, 5, 12),
            source_url="https://ec.europa.eu/growth/tools-databases/cosing/",
            evidence_category="Regulatory Consensus",
            last_reviewed_at=date(2026, 11, 24),
        ),
        EvidenceReference(
            ingredient_id="niacinamide",
            source_title="Niacinamide: A B Vitamin that Improves Aging Facial Skin Appearance",
            author_or_institution="Bissett DL, Oblong JE, Berge CA (Dermatol Surg)",
            publication_date=date(2005, 7, 1),
            doi="10.1111/j.1524-4725.2005.31732",
            evidence_category="Strong Clinical Evidence",
            last_reviewed_at=date(2026, 11, 24),
        ),
        EvidenceReference(
            ingredient_id="ceramide_np",
            source_title="Safety Assessment of Ceramides as Used in Cosmetics",
            author_or_institution="Cosmetic Ingredient Review (CIR) Expert Panel",
            publication_date=date(2020, 3, 18),
            source_url="https://www.cir-safety.org/",
            evidence_category="Regulatory Consensus",
            last_reviewed_at=date(2026, 11, 24),
        ),
    ]
    for ref in seed_refs:
        if (ref.ingredient_id, ref.source_title) not in existing_refs:
            db.add(ref)

    existing_pairs = {
        (r.ingredient_a_id, r.ingredient_b_id) for r in db.query(IngredientInteraction).all()
    }
    if ("niacinamide", "ceramide_np") not in existing_pairs:
        db.add(
            IngredientInteraction(
                ingredient_a_id="niacinamide",
                ingredient_b_id="ceramide_np",
                interaction_class="supported_synergy",
                mechanism="Niacinamide stimulates endogenous ceramide synthesis complementing topical Ceramide NP.",
                recommendation="Well-suited combination for compromised skin barrier support.",
            )
        )
        existing_pairs.add(("niacinamide", "ceramide_np"))

    for inter in EXPANSION_INTERACTIONS:
        a_id, b_id = inter["a"], inter["b"]
        if (
            a_id in existing_by_id
            and b_id in existing_by_id
            and (a_id, b_id) not in existing_pairs
            and (b_id, a_id) not in existing_pairs
        ):
            db.add(
                IngredientInteraction(
                    ingredient_a_id=a_id,
                    ingredient_b_id=b_id,
                    interaction_class=inter["cls"],
                    mechanism=inter["mech"],
                    recommendation=inter["rec"],
                )
            )
            existing_pairs.add((a_id, b_id))

    if db.query(Product).count() == 0:
        demo_prod = Product(
            slug="skintific-5x-ceramide-demo",
            name="5X Ceramide Barrier Repair Moisture Gel",
            brand="SKINTIFIC",
            category="Moisturizer",
            record_status="DEMO",
            price_range_idr="Rp 115.000 - Rp 149.000",
            estimated_ph_window="5.3 - 5.8",
            raw_inci_text="Aqua, Glycerin, Ceramide NP, Panthenol",
        )
        db.add(demo_prod)
        db.flush()
        db.add(ProductBarcode(product_id=demo_prod.id, barcode_value="8994162001671", barcode_type="EAN-13"))
        db.add(
            ProductRegistration(
                product_id=demo_prod.id,
                authority="BPOM",
                registration_number="NA11210100167",
                registered_name=demo_prod.name,
                registered_brand=demo_prod.brand,
                verification_status="demo",
                source_name="DEMO Seed Fixture (Unverified Official Live Query)",
            )
        )
        for order_idx, (raw_name, ing_id) in enumerate(
            [("Aqua", None), ("Glycerin", "glycerin"), ("Ceramide NP", "ceramide_np"), ("Panthenol", "panthenol")],
            start=1,
        ):
            db.add(
                ProductIngredient(
                    product_id=demo_prod.id,
                    ingredient_id=ing_id,
                    ingredient_order=order_idx,
                    raw_ocr_text=raw_name,
                    normalized_inci_name=raw_name.upper(),
                    ocr_confidence=1.0,
                    matching_confidence=1.0 if ing_id else 0.9,
                    verification_status="Verified",
                )
            )

        extra_prods = [
            (
                "somethinc-niacinamide-5-demo",
                "5% Niacinamide + Moisture Sabi Beet Serum",
                "SOMETHINC",
                "Serum",
                "Rp 89.000 - Rp 119.000",
                "5.5 - 6.2",
                [("Aqua", None), ("Niacinamide", "niacinamide"), ("Glycerin", "glycerin"), ("Zinc PCA", "zinc_pca"), ("Centella Asiatica Extract", "centella_asiatica_extract"), ("Phenoxyethanol", "phenoxyethanol")],
            ),
            (
                "cosrx-bha-blackhead-demo",
                "BHA Blackhead Power Liquid",
                "COSRX",
                "Exfoliant",
                "Rp 185.000 - Rp 240.000",
                "3.8 - 4.3",
                [("Aqua", None), ("Salicylic Acid", "salicylic_acid"), ("Niacinamide", "niacinamide"), ("Panthenol", "panthenol"), ("Sodium Hyaluronate", "sodium_hyaluronate")],
            ),
        ]
        for slug, pname, pbrand, pcat, pprice, pph, pings in extra_prods:
            ep = Product(
                slug=slug,
                name=pname,
                brand=pbrand,
                category=pcat,
                record_status="DEMO",
                price_range_idr=pprice,
                estimated_ph_window=pph,
                raw_inci_text=", ".join(x[0] for x in pings),
            )
            db.add(ep)
            db.flush()
            for oidx, (rname, iid) in enumerate(pings, start=1):
                db.add(
                    ProductIngredient(
                        product_id=ep.id,
                        ingredient_id=iid,
                        ingredient_order=oidx,
                        raw_ocr_text=rname,
                        normalized_inci_name=rname.upper(),
                        ocr_confidence=1.0,
                        matching_confidence=1.0 if iid else 0.9,
                        verification_status="Verified",
                    )
                )

    if db.query(User).count() == 0:
        demo_admin = User(
            email="admin@skinwise.ai",
            password_hash=hash_password("SkinWiseAdmin!2026"),
            full_name="SkinWise Reference Admin",
            role="ADMIN",
        )
        db.add(demo_admin)
        db.flush()
        db.add(UserProfile(user_id=demo_admin.id, skin_type="Combination"))

    db.commit()

    # Idempotently ingest curated multi-brand reference catalog & enrich links
    catalog_path = os.path.join(os.path.dirname(__file__), "data", "catalog_dataset.json")
    if os.path.exists(catalog_path):
        from app.services.catalog.ingestion_pipeline import (
            CatalogIngestionService,
            enrich_unlinked_product_ingredients,
        )

        with open(catalog_path, "r", encoding="utf-8") as fh:
            catalog_items = json.load(fh)
        CatalogIngestionService(db).ingest_items(
            catalog_items,
            source_name="Curated Reference Catalog v1",
            source_type="json",
            update_existing=False,
        )
        CatalogIngestionService(db).ingest_items(
            EXPANSION_PRODUCTS,
            source_name="Curated Lumo's Lab Catalog v2",
            source_type="curated_expansion",
            update_existing=False,
        )
        enrich_unlinked_product_ingredients(db)
