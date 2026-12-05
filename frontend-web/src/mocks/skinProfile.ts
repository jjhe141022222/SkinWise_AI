import type { CollectionItem, ProgressEntry, SkinAssessmentRecord, SkinProfile } from '@/types';

export const DEMO_SKIN_PROFILE: SkinProfile = {
  displayName: 'Clinical Demo Profile (Indonesia)',
  skinType: 'Combination',
  oiliness: 'Balanced',
  drynessTightness: 'Mild',
  sensitivityLevel: 'Moderate',
  acneHistory: 'Occasional T-zone comedones & post-blemish marks',
  rednessHistory: 'Mild cheek erythema after strong exfoliants',
  concerns: ['Impaired Barrier', 'PIH / Post-Acne Marks', 'Visible Pores'],
  reactionHistory: ['Synthetic Fragrance', 'High-Strength L-Ascorbic Acid (<pH 3.5)'],
  isDemo: true,
};

export const DEMO_ASSESSMENTS: SkinAssessmentRecord[] = [
  {
    id: 'assess-demo-02',
    date: '2026-12-01',
    viewsCaptured: ['front', 'left', 'right'],
    visualObservations: [
      'Mild central cheek redness appearance (optical LAB a* elevation)',
      'Visible T-zone surface shine under ambient daylight',
      'Localized post-inflammatory hyperpigmentation spots on right cheek',
    ],
    selfReportedConcerns: ['Post-cleansing tightness', 'Occasional stinging with acids'],
    confidenceLabel: 'DEMO Fixture — Optical Quality Gate Passed (3 Views)',
    limitations: [
      '2D RGB camera cannot measure hydration capacitance (Corneometer), sebum secretion (Sebumeter), or TEWL barrier integrity.',
      'Non-diagnostic cosmetic assessment; consult a dermatologist for persistent inflammation.',
    ],
    isDemo: true,
  },
  {
    id: 'assess-demo-01',
    date: '2026-11-17',
    viewsCaptured: ['front'],
    visualObservations: [
      'Moderate surface dryness texture near nasolabial folds',
      'Visible enlarged pores on medial cheek region',
    ],
    selfReportedConcerns: ['Barrier tightness', 'Dry patches'],
    confidenceLabel: 'DEMO Fixture — Single Front View Baseline',
    limitations: [
      'Single-angle capture limits lateral cheek pigmentation comparison.',
    ],
    isDemo: true,
  },
];

export const DEMO_COLLECTION: CollectionItem[] = [
  {
    id: 'col-1',
    productId: 'skintific_5x_ceramide',
    name: '5X Ceramide Barrier Repair Moisture Gel',
    brand: 'SKINTIFIC',
    category: 'Moisturizer',
    inciSummary: 'Ceramide NP/EOP/AP, Centella Asiatica, Panthenol, Sodium Hyaluronate',
    purchaseDate: '2026-09-15',
    expiryDate: '2028-09-15',
    paoMonths: 12,
    verificationState: 'demo',
    archived: false,
    isDemo: true,
  },
  {
    id: 'col-2',
    productId: 'somethinc_niacinamide_5',
    name: '5% Niacinamide + Moisture Sabi Beet Serum',
    brand: 'SOMETHINC',
    category: 'Serum',
    inciSummary: 'Niacinamide, Zinc PCA, Beta Vulgaris Extract, Allantoin',
    purchaseDate: '2026-10-02',
    expiryDate: '2027-04-01',
    paoMonths: 6,
    verificationState: 'demo',
    archived: false,
    isDemo: true,
  },
  {
    id: 'col-3',
    productId: 'skin_aqua_uv_moisture',
    name: 'UV Moisture Milk SPF 50+ PA+++',
    brand: 'Skin Aqua',
    category: 'Sunscreen',
    inciSummary: 'Zinc Oxide, Ethylhexyl Methoxycinnamate, Sodium Hyaluronate, Panthenol',
    purchaseDate: '2026-08-20',
    expiryDate: '2027-01-10',
    paoMonths: 12,
    verificationState: 'demo',
    archived: false,
    isDemo: true,
  },
];

export const DEMO_PROGRESS_ENTRIES: ProgressEntry[] = [
  {
    id: 'prog-1',
    date: '2026-11-10',
    angle: 'Front',
    selfReportedChanges: 'Started barrier-first routine; slight tightness after cleansing.',
    visualNote: 'DEMO baseline reference image — lighting consistent.',
    barrierComfortScore: 62,
    rednessSelfScore: 54,
    isDemo: true,
  },
  {
    id: 'prog-2',
    date: '2026-11-24',
    angle: 'Front',
    selfReportedChanges: 'Reduced post-wash tightness; fewer new T-zone comedones.',
    visualNote: 'DEMO follow-up — ambient daylight variance noted.',
    barrierComfortScore: 76,
    rednessSelfScore: 38,
    isDemo: true,
  },
  {
    id: 'prog-3',
    date: '2026-12-01',
    angle: 'Front',
    selfReportedChanges: 'Cheek stinging subsided; skin feels calmer during midday.',
    visualNote: 'DEMO follow-up — non-diagnostic visual record.',
    barrierComfortScore: 84,
    rednessSelfScore: 29,
    isDemo: true,
  },
];
