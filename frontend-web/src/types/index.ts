export type EvidenceClassification =
  | 'Strong Clinical Evidence'
  | 'Moderate Clinical Evidence'
  | 'Limited Clinical Evidence'
  | 'Preclinical Evidence'
  | 'Regulatory Consensus'
  | 'Insufficient Evidence';

export type VerificationState =
  | 'verified'
  | 'not_found'
  | 'mismatch'
  | 'unavailable'
  | 'pending'
  | 'demo';

export type ScannerWorkflowState =
  | 'ready'
  | 'image_uploaded'
  | 'processing'
  | 'completed'
  | 'low_confidence'
  | 'unknown_product'
  | 'error';

export type InteractionClass =
  | 'supported_synergy'
  | 'context_dependent'
  | 'combined_irritation_risk'
  | 'established_incompatibility'
  | 'insufficient_evidence';

export interface ScientificReference {
  id: string;
  title: string;
  authorOrInstitution: string;
  publicationDate: string;
  sourceUrlOrDoi: string;
  classification: EvidenceClassification;
  lastReviewedAt: string;
  relatedIngredientIds?: string[];
}

export interface IngredientMonograph {
  ingredientId: string;
  inciName: string;
  commonName: string;
  category: string;
  cosmeticFunction: string[];
  heoRole: 'Humectant' | 'Emollient' | 'Occlusive' | 'Active' | 'Solvent' | 'Surfactant' | 'Preservative' | 'Other';
  benefits: string;
  mechanismOfAction: string;
  potentialConcerns: string;
  concentrationInformation: string;
  phInformation: string;
  solubilityInformation: string;
  evidenceLevel: EvidenceClassification;
  regulatoryVsClinicalNote: string;
  dataSource: string;
  lastVerifiedAt: string;
  referenceIds: string[];
}

export interface ProductRecord {
  id: string;
  name: string;
  brand: string;
  category: 'Cleanser' | 'Toner' | 'Serum' | 'Moisturizer' | 'Sunscreen' | 'Mask' | 'Exfoliant';
  priceRangeIdr: string;
  bpomNumber?: string;
  barcode?: string;
  bpomStatus: VerificationState;
  inciList: string[];
  keyActives: string[];
  heoBalance: { humectant: number; emollient: number; occlusive: number };
  estimatedPhWindow: string;
  potentialConcerns: string[];
  isDemo: boolean;
  isUnknownProduct?: boolean;
}

export interface ExtractedOcrToken {
  id: string;
  originalText: string;
  normalizedInci: string;
  ocrConfidence: number;
  matchingConfidence: number;
  verificationStatus: 'Verified' | 'Needs Review' | 'Unknown INCI';
}

export interface SkinProfile {
  displayName: string;
  skinType: 'Oily' | 'Dry' | 'Combination' | 'Sensitive' | 'Normal';
  oiliness: 'Low' | 'Balanced' | 'High';
  drynessTightness: 'None' | 'Mild' | 'Frequent';
  sensitivityLevel: 'Low' | 'Moderate' | 'High';
  acneHistory: string;
  rednessHistory: string;
  concerns: string[];
  reactionHistory: string[];
  isDemo: boolean;
}

export interface SkinAssessmentRecord {
  id: string;
  date: string;
  viewsCaptured: Array<'front' | 'left' | 'right'>;
  visualObservations: string[];
  selfReportedConcerns: string[];
  confidenceLabel: string;
  limitations: string[];
  isDemo: boolean;
}

export interface RecommendationItem {
  id: string;
  product: ProductRecord;
  compatibilityScore: number;
  weightBreakdown: {
    profileCompatibility: number;
    concernCompatibility: number;
    formulaSuitability: number;
    sensitivityConsiderations: number;
    routineCompatibility: number;
  };
  reasons: string[];
  potentialConcerns: string[];
  supportingIngredients: string[];
  evidenceQuality: EvidenceClassification;
  missingInformation: string[];
  isDemo: boolean;
}

export interface RoutineStep {
  id: string;
  period: 'AM' | 'PM';
  stepOrder: number;
  category: string;
  productId: string;
  productName: string;
  brand: string;
  frequency: 'Daily' | '3x Weekly' | '2x Weekly' | 'As Needed';
  keyActives: string[];
  warningNote?: string;
  isDemo: boolean;
}

export interface CollectionItem {
  id: string;
  productId: string;
  name: string;
  brand: string;
  category: ProductRecord['category'];
  inciSummary: string;
  purchaseDate: string;
  expiryDate: string;
  paoMonths: number;
  verificationState: VerificationState;
  archived: boolean;
  isDemo: boolean;
}

export interface ProgressEntry {
  id: string;
  date: string;
  angle: 'Front' | 'Left' | 'Right';
  selfReportedChanges: string;
  visualNote: string;
  barrierComfortScore: number;
  rednessSelfScore: number;
  isDemo: boolean;
}
