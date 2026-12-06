import type { CatalogProductDto } from '@/services/product-service';
import type { ProductRecord, RoutineStep, VerificationState } from '@/types';

const VALID_CATEGORIES = new Set<ProductRecord['category']>([
  'Cleanser',
  'Toner',
  'Serum',
  'Moisturizer',
  'Sunscreen',
  'Mask',
  'Exfoliant',
]);

export function catalogDtoToProductRecord(dto: CatalogProductDto): ProductRecord {
  const cat = VALID_CATEGORIES.has(dto.category as ProductRecord['category'])
    ? (dto.category as ProductRecord['category'])
    : 'Serum';
  const inciList =
    dto.ingredients?.length > 0
      ? dto.ingredients
          .map((item) => item.normalized_inci_name || item.raw_ocr_text)
          .filter(Boolean)
      : (dto.raw_inci_text || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
  return {
    id: dto.id,
    name: dto.name,
    brand: dto.brand,
    category: cat,
    priceRangeIdr: dto.price_range_idr || 'Catalog item',
    bpomNumber: dto.bpom_registration_number || undefined,
    bpomStatus: (dto.verification_state as VerificationState) || 'pending',
    inciList,
    keyActives: inciList.slice(0, 4),
    heoBalance: { humectant: 34, emollient: 33, occlusive: 33 },
    estimatedPhWindow: dto.estimated_ph_window || 'Not specified',
    potentialConcerns: [],
    isDemo: false,
  };
}

export interface ProductComparisonSummary {
  sharedIngredients: string[];
  onlyInA: string[];
  onlyInB: string[];
  sameCategory: boolean;
  notes: string[];
}

export function compareProductsGrounded(
  productA: ProductRecord,
  productB: ProductRecord,
): ProductComparisonSummary {
  const ingA = productA.inciList.map((i) => i.trim()).filter(Boolean);
  const ingB = productB.inciList.map((i) => i.trim()).filter(Boolean);

  const mapA = new Map(ingA.map((name) => [name.toLowerCase(), name]));
  const mapB = new Map(ingB.map((name) => [name.toLowerCase(), name]));

  const sharedIngredients: string[] = [];
  const onlyInA: string[] = [];
  const onlyInB: string[] = [];

  for (const [key, label] of mapA.entries()) {
    if (mapB.has(key)) {
      sharedIngredients.push(label);
    } else {
      onlyInA.push(label);
    }
  }
  for (const [key, label] of mapB.entries()) {
    if (!mapA.has(key)) {
      onlyInB.push(label);
    }
  }

  const sameCategory = productA.category.toLowerCase() === productB.category.toLowerCase();
  const notes: string[] = [];

  if (sharedIngredients.length > 0) {
    notes.push(
      `Both formulas share ${sharedIngredients.length} listed ingredient(s): ${sharedIngredients.slice(0, 4).join(', ')}${sharedIngredients.length > 4 ? '…' : ''}.`,
    );
  } else {
    notes.push('No overlapping listed ingredients were found between the two product records.');
  }

  if (!sameCategory) {
    notes.push(
      `Different product roles: ${productA.name} is categorized as ${productA.category}, whereas ${productB.name} is ${productB.category}.`,
    );
  }

  if (productA.bpomStatus !== productB.bpomStatus) {
    notes.push(
      `Verification contrast: ${productA.name} (${productA.bpomStatus}) vs ${productB.name} (${productB.bpomStatus}).`,
    );
  }

  return {
    sharedIngredients,
    onlyInA,
    onlyInB,
    sameCategory,
    notes,
  };
}

export interface RoutineEvaluationFinding {
  period: 'AM' | 'PM';
  severity: 'good' | 'caution';
  message: string;
}

const STEP_PRIORITY: Array<{ match: RegExp; rank: number; label: string }> = [
  { match: /cleanser|wash/i, rank: 1, label: 'Cleanser' },
  { match: /toner|mist|essence/i, rank: 2, label: 'Toner / Essence' },
  { match: /serum|treatment|exfoliant|retinol|bha|aha/i, rank: 3, label: 'Treatment / Serum' },
  { match: /moisturizer|cream|gel|lotion/i, rank: 4, label: 'Moisturizer' },
  { match: /sunscreen|spf|uv/i, rank: 5, label: 'Sunscreen' },
];

function getStepRank(step: RoutineStep): number {
  const haystack = `${step.category} ${step.productName}`;
  const found = STEP_PRIORITY.find((p) => p.match.test(haystack));
  return found ? found.rank : 3;
}

export function evaluateRoutineReadOnly(steps: RoutineStep[]): RoutineEvaluationFinding[] {
  const findings: RoutineEvaluationFinding[] = [];

  for (const period of ['AM', 'PM'] as const) {
    const periodSteps = steps
      .filter((s) => s.period === period)
      .slice()
      .sort((a, b) => a.stepOrder - b.stepOrder);

    if (periodSteps.length === 0) {
      findings.push({
        period,
        severity: 'caution',
        message: `No ${period} routine steps are currently listed. Add at least a gentle cleanser and ${period === 'AM' ? 'moisturizer/SPF' : 'moisturizer'}.`,
      });
      continue;
    }

    let prevRank = 0;
    let outOfOrder = false;
    for (const s of periodSteps) {
      const rank = getStepRank(s);
      if (rank < prevRank) {
        outOfOrder = true;
      }
      prevRank = Math.max(prevRank, rank);
    }

    if (outOfOrder) {
      findings.push({
        period,
        severity: 'caution',
        message: `${period} ordering note: lighter steps (cleanser, toner, serum) generally go before thicker creams${period === 'AM' ? ' and sunscreen last' : ''}.`,
      });
    } else {
      findings.push({
        period,
        severity: 'good',
        message: `${period} step sequence (${periodSteps.length} steps) follows a clean thinnest-to-thickest order.`,
      });
    }

    const hasSpf = periodSteps.some((s) => /sunscreen|spf/i.test(`${s.category} ${s.productName}`));
    if (period === 'AM' && !hasSpf) {
      findings.push({
        period: 'AM',
        severity: 'caution',
        message: 'Morning SPF check: no sunscreen step is detected in your AM routine.',
      });
    }
    if (period === 'PM' && hasSpf) {
      findings.push({
        period: 'PM',
        severity: 'caution',
        message: 'Evening SPF note: sunscreen is designed for daytime UV protection and is usually omitted at night.',
      });
    }
  }

  return findings;
}

export interface QuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const LUMO_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    topic: 'Routine Ordering',
    question: 'In a standard morning routine, which step should always go last before makeup?',
    options: ['Hydrating Serum', 'Sunscreen (SPF)', 'Gentle Cleanser', 'Exfoliating Toner'],
    correctIndex: 1,
    explanation:
      'Sunscreen needs to form an even protective film on top of your skincare, so it goes after moisturizer as the final skincare step.',
  },
  {
    id: 'q2',
    topic: 'Active Ingredients',
    question: 'Which ingredient is best known for oil-soluble pore-clearing action (BHA)?',
    options: ['Glycerin', 'Salicylic Acid', 'Squalane', 'Panthenol'],
    correctIndex: 1,
    explanation:
      'Salicylic Acid is a beta-hydroxy acid (BHA) that is oil-soluble, helping it clear congested pores and excess sebum.',
  },
  {
    id: 'q3',
    topic: 'Barrier Support',
    question: 'Which ingredient group helps replenish the skin barrier’s natural lipid mortar?',
    options: ['Ceramides', 'Fragrance', 'Denatured Alcohol', 'Physical Scrubs'],
    correctIndex: 0,
    explanation:
      'Ceramides are lipids naturally present in the stratum corneum that support moisture retention and barrier resilience.',
  },
  {
    id: 'q4',
    topic: 'Exfoliant Safety',
    question: 'When introducing a new retinoid or strong acid exfoliant, what is the safest approach?',
    options: [
      'Apply both morning and night immediately',
      'Start slowly (1–3 nights/week) and monitor tolerance',
      'Skip moisturizer to boost absorption',
      'Layer three different exfoliants at once',
    ],
    correctIndex: 1,
    explanation:
      'Gradual introduction with adequate hydration reduces irritation risk while letting your skin adapt.',
  },
  {
    id: 'q5',
    topic: 'Multi-Function Actives',
    question: 'Niacinamide (Vitamin B3) at moderate cosmetic levels (2–5%) commonly helps with:',
    options: [
      'Instant sunburn repair without SPF',
      'Supporting barrier function, oil balance, and uneven tone',
      'Replacing daily cleanser completely',
      'Permanently shrinking pore anatomy',
    ],
    correctIndex: 1,
    explanation:
      'Clinical cosmetic evidence supports 2–5% niacinamide for barrier support, sebum regulation, and tone evenness.',
  },
];

export interface SkincareMythItem {
  id: string;
  myth: string;
  verdict: 'Debunked' | 'Nuanced / Context-Dependent';
  evidenceStatus: 'Established Evidence' | 'Limited / Nuanced Evidence';
  lumoTake: string;
}

export const LUMO_MYTH_BUSTERS: SkincareMythItem[] = [
  {
    id: 'm1',
    myth: '“Oily skin does not need moisturizer.”',
    verdict: 'Debunked',
    evidenceStatus: 'Established Evidence',
    lumoTake:
      'Dehydrated oily skin can still suffer barrier disruption and rebound oiliness. A lightweight gel or non-comedogenic emulsion keeps hydration balanced without heaviness.',
  },
  {
    id: 'm2',
    myth: '“Higher active percentage always means better results.”',
    verdict: 'Debunked',
    evidenceStatus: 'Established Evidence',
    lumoTake:
      'Many actives plateau in benefit while irritation rises sharply. For example, 2–5% niacinamide is well-supported in studies, whereas 10%+ can irritate sensitive skin.',
  },
  {
    id: 'm3',
    myth: '“Natural or plant-derived ingredients cannot irritate skin.”',
    verdict: 'Debunked',
    evidenceStatus: 'Established Evidence',
    lumoTake:
      'Essential oils, citrus extracts, and botanicals can trigger contact sensitivity just like synthetic compounds. Formulation and patch testing matter more than “natural” labels.',
  },
  {
    id: 'm4',
    myth: '“Sunscreen is unnecessary on cloudy days or indoors near windows.”',
    verdict: 'Debunked',
    evidenceStatus: 'Established Evidence',
    lumoTake:
      'UVA rays penetrate clouds and standard window glass, contributing to cumulative photoaging and pigment darkening.',
  },
  {
    id: 'm5',
    myth: '“Niacinamide and Vitamin C can never be used in the same routine.”',
    verdict: 'Nuanced / Context-Dependent',
    evidenceStatus: 'Limited / Nuanced Evidence',
    lumoTake:
      'Modern stabilized formulations are generally compatible at room temperature; sensitivity usually comes from low-pH L-ascorbic acid stinging rather than ingredient inactivation.',
  },
];
