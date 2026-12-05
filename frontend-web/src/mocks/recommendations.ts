import type { RecommendationItem } from '@/types';
import { DEMO_PRODUCTS } from './products';

export const DEMO_RECOMMENDATIONS: RecommendationItem[] = [
  {
    id: 'rec-1',
    product: DEMO_PRODUCTS[0],
    compatibilityScore: 91,
    weightBreakdown: {
      profileCompatibility: 28,
      concernCompatibility: 23,
      formulaSuitability: 18,
      sensitivityConsiderations: 13,
      routineCompatibility: 9,
    },
    reasons: [
      'Contains Ceramide NP/EOP/AP + Panthenol + Centella Asiatica aligned with Impaired Barrier concern.',
      'Fragrance-free formulation avoids reported Synthetic Fragrance sensitivity.',
      'Balanced Humectant (42%) / Emollient (48%) gel matrix suits Combination skin.',
    ],
    potentialConcerns: ['Exact ceramide percentage is undisclosed on INCI packaging.'],
    supportingIngredients: ['Ceramide NP', 'Panthenol', 'Centella Asiatica Extract'],
    evidenceQuality: 'Strong Clinical Evidence',
    missingInformation: ['Actual final % concentration of ceramide complex', 'Live BPOM server verification (DEMO fixture)'],
    isDemo: true,
  },
  {
    id: 'rec-2',
    product: DEMO_PRODUCTS[2],
    compatibilityScore: 86,
    weightBreakdown: {
      profileCompatibility: 26,
      concernCompatibility: 22,
      formulaSuitability: 17,
      sensitivityConsiderations: 13,
      routineCompatibility: 8,
    },
    reasons: [
      'Niacinamide + Zinc PCA addresses T-zone oiliness and post-acne PIH appearance.',
      'Physiological pH window (5.5–6.2) minimizes stinging risk vs. low-pH acids.',
    ],
    potentialConcerns: ['Zero occlusive content — should be sealed with a moisturizer on dry cheeks.'],
    supportingIngredients: ['Niacinamide', 'Zinc PCA', 'Allantoin'],
    evidenceQuality: 'Strong Clinical Evidence',
    missingInformation: ['Live BPOM server verification (DEMO fixture)'],
    isDemo: true,
  },
  {
    id: 'rec-3',
    product: DEMO_PRODUCTS[1],
    compatibilityScore: 79,
    weightBreakdown: {
      profileCompatibility: 23,
      concernCompatibility: 20,
      formulaSuitability: 15,
      sensitivityConsiderations: 14,
      routineCompatibility: 7,
    },
    reasons: [
      'Panthenol + Madecassoside + Zinc Gluconate strongly supports calming reactive cheeks.',
    ],
    potentialConcerns: ['20% occlusive / Shea Butter richness may feel heavy across oily T-zone in humid weather.'],
    supportingIngredients: ['Panthenol', 'Madecassoside', 'Zinc Gluconate'],
    evidenceQuality: 'Moderate Clinical Evidence',
    missingInformation: ['Exact madecassoside % undisclosed'],
    isDemo: true,
  },
];
