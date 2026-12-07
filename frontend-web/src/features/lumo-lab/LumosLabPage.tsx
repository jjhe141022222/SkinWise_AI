import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FlaskConical,
  GitCompare,
  HelpCircle,
  Microscope,
  PackageSearch,
  RefreshCw,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Tabs, type TabOption } from '@/components/ui/Tabs';
import { PrimaryButton, SecondaryButton, StatusBadge } from '@/components/ui/Buttons';
import { LumoMascot } from '@/components/brand/LumoMascot';
import { LumiSpeechBubble } from '@/components/brand/LumiSpeechBubble';
import { useAppState } from '@/store/useAppState';
import { ingredientService, type IngredientIntelligenceDto } from '@/services/ingredient-service';
import { productService } from '@/services/product-service';
import { playSparkleChime, playSuccessChime } from '@/services/sound-effects';
import {
  LUMO_MYTH_BUSTERS,
  LUMO_QUIZ_QUESTIONS,
  catalogDtoToProductRecord,
  compareProductsGrounded,
  evaluateRoutineReadOnly,
} from './lumoLabHelpers';
import type { ProductRecord } from '@/types';

type LabTabId =
  | 'detective'
  | 'investigator'
  | 'comparator'
  | 'quiz'
  | 'evaluator'
  | 'myths';

const LAB_TABS: TabOption[] = [
  { id: 'detective', label: 'Ingredient Detective', icon: <Microscope className="h-3.5 w-3.5" /> },
  { id: 'investigator', label: 'Product Investigator', icon: <PackageSearch className="h-3.5 w-3.5" /> },
  { id: 'comparator', label: 'Product Comparator', icon: <GitCompare className="h-3.5 w-3.5" /> },
  { id: 'quiz', label: 'Skincare Quiz', icon: <HelpCircle className="h-3.5 w-3.5" /> },
  { id: 'evaluator', label: 'Routine Evaluator', icon: <ClipboardCheck className="h-3.5 w-3.5" /> },
  { id: 'myths', label: 'Myth Buster', icon: <BookOpen className="h-3.5 w-3.5" /> },
];

const DETECTIVE_CATEGORIES = [
  'All',
  'Hydrating',
  'Brightening',
  'Acne Treatment',
  'Exfoliating',
  'Anti-Aging',
  'Antioxidant',
  'Barrier Repair',
  'Soothing',
  'UV Filter',
];

export const LumosLabPage: React.FC = () => {
  const { products, routines } = useAppState();
  const [activeTab, setActiveTab] = useState<LabTabId>('detective');

  // Shared live catalog products (merged cleanly with local/scanned state)
  const [liveProducts, setLiveProducts] = useState<ProductRecord[]>([]);
  useEffect(() => {
    let active = true;
    productService
      .list({ limit: 100 })
      .then((items) => {
        if (active && items.length > 0) {
          setLiveProducts(items.map(catalogDtoToProductRecord));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const availableProducts = useMemo(() => {
    const seen = new Set<string>();
    const combined: ProductRecord[] = [];
    for (const p of [...products, ...liveProducts]) {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        combined.push(p);
      }
    }
    return combined;
  }, [products, liveProducts]);

  // A. Ingredient Detective state (with category filter + live autocomplete)
  const [query, setQuery] = useState('Niacinamide');
  const [ingCategory, setIngCategory] = useState<string>('All');
  const [ingLoading, setIngLoading] = useState(false);
  const [ingError, setIngError] = useState<string | null>(null);
  const [ingResults, setIngResults] = useState<IngredientIntelligenceDto[]>([]);
  const [selectedIng, setSelectedIng] = useState<IngredientIntelligenceDto | null>(null);
  const [productFilter, setProductFilter] = useState('');

  const filteredProducts = useMemo(() => {
    const q = productFilter.trim().toLowerCase();
    if (!q) return availableProducts;
    return availableProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.inciList.some((i: string) => i.toLowerCase().includes(q)),
    );
  }, [availableProducts, productFilter]);

  const runIngredientSearch = useCallback(async (term: string, catOverride?: string) => {
    const q = term.trim();
    const activeCat = catOverride ?? ingCategory;
    if (!q && activeCat === 'All') return;
    setIngLoading(true);
    setIngError(null);
    try {
      const res = await ingredientService.searchIntelligence({
        q: q || undefined,
        category: activeCat === 'All' ? undefined : activeCat,
        limit: 20,
      });
      setIngResults(res.items);
      setSelectedIng(res.items[0] ?? null);
    } catch (err) {
      setIngError(
        err instanceof Error
          ? err.message
          : 'Could not reach Ingredient Intelligence database right now.',
      );
      setIngResults([]);
      setSelectedIng(null);
    } finally {
      setIngLoading(false);
    }
  }, [ingCategory]);

  useEffect(() => {
    void runIngredientSearch('Niacinamide');
  }, [runIngredientSearch]);

  // B. Product Investigator state
  const [investigatedId, setInvestigatedId] = useState<string>(availableProducts[0]?.id ?? '');
  const investigatedProduct =
    availableProducts.find((p) => p.id === investigatedId) ?? availableProducts[0];

  // C. Product Comparator state
  const [compareIdA, setCompareIdA] = useState<string>(availableProducts[0]?.id ?? '');
  const [compareIdB, setCompareIdB] = useState<string>(
    availableProducts[1]?.id ?? availableProducts[0]?.id ?? '',
  );
  const productA = availableProducts.find((p) => p.id === compareIdA) ?? availableProducts[0];
  const productB =
    availableProducts.find((p) => p.id === compareIdB) ??
    availableProducts[1] ??
    availableProducts[0];
  const comparison = useMemo(() => {
    if (!productA || !productB) return null;
    return compareProductsGrounded(productA, productB);
  }, [productA, productB]);

  // D. Skincare Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const currentQuestion = LUMO_QUIZ_QUESTIONS[quizIndex];

  const handleAnswer = (optIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optIdx);
    if (optIdx === currentQuestion.correctIndex) {
      setQuizScore((s) => s + 1);
      playSparkleChime();
    }
  };

  const handleNextQuestion = () => {
    if (quizIndex + 1 < LUMO_QUIZ_QUESTIONS.length) {
      setQuizIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setQuizDone(true);
      playSuccessChime();
    }
  };

  const handleResetQuiz = () => {
    setQuizIndex(0);
    setSelectedOption(null);
    setQuizScore(0);
    setQuizDone(false);
  };

  // E. Routine Evaluator (read-only)
  const routineFindings = useMemo(() => evaluateRoutineReadOnly(routines), [routines]);

  const lumoMood =
    ingLoading
      ? 'thinking'
      : ingError
        ? 'warning'
        : quizDone
          ? 'celebrating'
          : activeTab === 'detective' || activeTab === 'comparator'
            ? 'explaining'
            : 'welcome';

  const lumoBannerLine =
    activeTab === 'detective'
      ? 'Pick an ingredient and I will break down its cosmetic function, mechanism, and irritation notes from the verified monograph database.'
      : activeTab === 'investigator'
        ? 'Select any scanned or catalog product to inspect its listed ingredients and verification status without guesswork.'
        : activeTab === 'comparator'
          ? 'Compare two products side-by-side to see overlapping ingredients, unique actives, and category differences.'
          : activeTab === 'quiz'
            ? 'Test your skincare IQ with 5 quick questions — I will explain the science behind each answer.'
            : activeTab === 'evaluator'
              ? 'Here is a read-only review of your current AM/PM routine ordering. Nothing is altered automatically.'
              : 'Let us separate established dermatological consensus from skincare myths and marketing hype.';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lumo's Lab"
        description="Skincare intelligence workbench with Lumo: ingredient decoding, product investigation, side-by-side comparison, routine review, and myth busting."
        badge="SKINCARE INTELLIGENCE BUDDY"
        breadcrumbs={[{ label: 'Core Intelligence' }, { label: "Lumo's Lab" }]}
      />

      {/* Lumo Host Header */}
      <div className="clinical-card flex flex-col items-center gap-4 p-5 sm:flex-row">
        <LumoMascot size="inline" mood={lumoMood} className="shrink-0" />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone="midnight">
              <FlaskConical className="h-3 w-3" />
              Lumo · Intelligence Lab
            </StatusBadge>
            <StatusBadge tone="powder">Grounded in Verified Data</StatusBadge>
          </div>
          <LumiSpeechBubble tailSide="left" className="bg-[var(--sw-surface-elevated)]/95">
            <p className="text-xs font-medium text-[var(--sw-text-primary)]">{lumoBannerLine}</p>
          </LumiSpeechBubble>
        </div>
      </div>

      {/* Lab Module Tabs */}
      <Tabs
        tabs={LAB_TABS}
        activeTab={activeTab}
        onChange={(id) => setActiveTab(id as LabTabId)}
      />

      {/* A. INGREDIENT DETECTIVE */}
      {activeTab === 'detective' && (
        <div className="space-y-4">
          <div className="clinical-card p-5 space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runIngredientSearch(query);
              }}
              className="flex flex-wrap gap-2"
            >
              <div className="relative min-w-[220px] flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sw-text-muted)]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search ingredient (e.g., Niacinamide, Salicylic Acid, Ceramide)..."
                  className="w-full rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)] py-2 pl-9 pr-3 text-xs text-[var(--sw-text-primary)] focus:border-[#5369D9] focus:outline-none"
                />
              </div>
              <PrimaryButton type="submit" disabled={ingLoading}>
                <span>{ingLoading ? 'Investigating...' : 'Analyze Ingredient'}</span>
              </PrimaryButton>
            </form>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-[var(--sw-text-muted)]">Categories:</span>
              {DETECTIVE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setIngCategory(cat);
                    void runIngredientSearch(query, cat);
                  }}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    ingCategory === cat
                      ? 'border-[#5369D9] bg-[#5369D9] text-white'
                      : 'border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] text-[var(--sw-text-secondary)] hover:border-[#63D6CE] hover:text-[var(--sw-text-primary)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {ingError && (
              <div className="flex items-center gap-2 rounded-clinical border border-[#FFACD5]/50 bg-[#FFACD5]/10 p-3 text-xs text-[var(--sw-text-primary)]">
                <AlertCircle className="h-4 w-4 shrink-0 text-[#5369D9]" />
                <span>{ingError}</span>
              </div>
            )}

            {!ingLoading && !ingError && ingResults.length === 0 && (
              <p className="text-xs text-[var(--sw-text-secondary)]">
                No matching ingredient monograph was found for &ldquo;{query}&rdquo;. Try another INCI or common name.
              </p>
            )}

            {ingResults.length > 1 && (
              <div className="flex flex-wrap gap-1.5">
                {ingResults.map((item) => (
                  <button
                    key={item.ingredient_id}
                    type="button"
                    onClick={() => setSelectedIng(item)}
                    className={`rounded-clinical border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      selectedIng?.ingredient_id === item.ingredient_id
                        ? 'border-[#5369D9] bg-[#5369D9] text-white'
                        : 'border-[var(--sw-border)] bg-[var(--sw-surface)] text-[var(--sw-text-secondary)]'
                    }`}
                  >
                    {item.common_name || item.inci_name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {selectedIng && (
            <div className="clinical-card p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--sw-border)] pb-3">
                <div>
                  <div className="text-base font-extrabold text-[var(--sw-text-primary)]">
                    {selectedIng.common_name} <span className="text-xs font-medium text-[var(--sw-text-muted)]">({selectedIng.inci_name})</span>
                  </div>
                  <div className="mt-1 text-xs font-semibold text-[var(--sw-text-accent)]">
                    Category: {selectedIng.ingredient_category} · Function: {selectedIng.cosmetic_function}
                  </div>
                  {selectedIng.recognized_synonyms && selectedIng.recognized_synonyms.length > 0 && (
                    <div className="mt-1 text-[11px] text-[var(--sw-text-muted)]">
                      Synonyms: {selectedIng.recognized_synonyms.join(', ')}
                    </div>
                  )}
                </div>
                <StatusBadge tone="powder">Evidence: {selectedIng.evidence_level}</StatusBadge>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-3.5 text-xs space-y-1">
                  <div className="font-bold text-[var(--sw-text-primary)]">Lumo&apos;s Summary &amp; Benefits</div>
                  <p className="leading-relaxed text-[var(--sw-text-secondary)]">{selectedIng.benefits}</p>
                  {selectedIng.mechanism_of_action && (
                    <p className="pt-1 text-[11px] text-[var(--sw-text-muted)]">
                      How it works: {selectedIng.mechanism_of_action}
                    </p>
                  )}
                </div>

                <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-3.5 text-xs space-y-1">
                  <div className="font-bold text-[var(--sw-text-primary)]">Irritation &amp; Practical Notes</div>
                  <p className="leading-relaxed text-[var(--sw-text-secondary)]">
                    {selectedIng.potential_concerns || 'No specific irritation flags recorded in monograph.'}
                  </p>
                  <p className="pt-1 text-[11px] text-[var(--sw-text-muted)]">
                    Source: {selectedIng.data_source}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* B. PRODUCT INVESTIGATOR */}
      {activeTab === 'investigator' && (
        <div className="clinical-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="text"
              value={productFilter}
              onChange={(e) => setProductFilter(e.target.value)}
              placeholder={`Filter ${availableProducts.length} products by name, brand, category, or INCI...`}
              className="min-w-[240px] flex-1 rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)] px-3 py-2 text-xs text-[var(--sw-text-primary)]"
            />
            <select
              value={investigatedProduct?.id ?? ''}
              onChange={(e) => setInvestigatedId(e.target.value)}
              aria-label="Select product to investigate"
              className="min-w-[240px] rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)] px-3 py-2 text-xs text-[var(--sw-text-primary)]"
            >
              {filteredProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.brand} — {p.name}
                </option>
              ))}
            </select>
          </div>

          {investigatedProduct ? (
            <div className="space-y-4 border-t border-[var(--sw-border)] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-base font-extrabold text-[var(--sw-text-primary)]">
                    {investigatedProduct.name}
                  </div>
                  <div className="text-xs text-[var(--sw-text-secondary)]">
                    {investigatedProduct.brand} · {investigatedProduct.category} · {investigatedProduct.priceRangeIdr}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <StatusBadge tone="powder">{investigatedProduct.estimatedPhWindow}</StatusBadge>
                  <StatusBadge tone="midnight">{investigatedProduct.bpomStatus}</StatusBadge>
                </div>
              </div>

              <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-4 text-xs space-y-2">
                <div className="font-bold text-[var(--sw-text-primary)]">
                  Lumo&apos;s Product Breakdown ({investigatedProduct.inciList.length} listed ingredients)
                </div>
                {investigatedProduct.keyActives.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {investigatedProduct.keyActives.map((act) => (
                      <span
                        key={act}
                        className="rounded-full border border-[#63D6CE]/50 bg-[#63D6CE]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--sw-text-primary)]"
                      >
                        Key Active: {act}
                      </span>
                    ))}
                  </div>
                )}
                {investigatedProduct.inciList.length > 0 ? (
                  <p className="leading-relaxed text-[var(--sw-text-secondary)]">
                    Full listed INCI: {investigatedProduct.inciList.join(', ')}.
                  </p>
                ) : (
                  <p className="text-[var(--sw-text-muted)]">
                    No full ingredient list is recorded for this item yet. Scan the ingredient label in Product Scanner to populate it.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <p className="text-xs text-[var(--sw-text-secondary)]">No products available to inspect.</p>
          )}
        </div>
      )}

      {/* C. PRODUCT COMPARATOR */}
      {activeTab === 'comparator' && (
        <div className="clinical-card p-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[var(--sw-text-secondary)]">
                Product A
              </label>
              <select
                value={productA?.id ?? ''}
                onChange={(e) => setCompareIdA(e.target.value)}
                aria-label="Select Product A"
                className="w-full rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)] px-3 py-2 text-xs text-[var(--sw-text-primary)]"
              >
                {availableProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.brand} — {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[var(--sw-text-secondary)]">
                Product B
              </label>
              <select
                value={productB?.id ?? ''}
                onChange={(e) => setCompareIdB(e.target.value)}
                aria-label="Select Product B"
                className="w-full rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)] px-3 py-2 text-xs text-[var(--sw-text-primary)]"
              >
                {availableProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.brand} — {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {productA && productB && comparison && (
            <div className="space-y-4 border-t border-[var(--sw-border)] pt-4">
              <div className="rounded-clinical border border-[#5369D9]/35 bg-[var(--sw-surface-elevated)] p-3.5 text-xs space-y-1">
                <div className="font-bold text-[var(--sw-text-primary)]">Lumo&apos;s Comparison Takeaways</div>
                {comparison.notes.map((n, i) => (
                  <p key={i} className="text-[var(--sw-text-secondary)]">
                    • {n}
                  </p>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-3 text-xs">
                <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/50 p-3.5">
                  <div className="font-bold text-[#27B9B0]">
                    Shared Ingredients ({comparison.sharedIngredients.length})
                  </div>
                  <p className="mt-1.5 leading-relaxed text-[var(--sw-text-secondary)]">
                    {comparison.sharedIngredients.length > 0
                      ? comparison.sharedIngredients.join(', ')
                      : 'None'}
                  </p>
                </div>
                <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/50 p-3.5">
                  <div className="font-bold text-[#5369D9]">
                    Only in {productA.name} ({comparison.onlyInA.length})
                  </div>
                  <p className="mt-1.5 leading-relaxed text-[var(--sw-text-secondary)]">
                    {comparison.onlyInA.length > 0 ? comparison.onlyInA.join(', ') : 'None'}
                  </p>
                </div>
                <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/50 p-3.5">
                  <div className="font-bold text-[var(--sw-text-lavender)]">
                    Only in {productB.name} ({comparison.onlyInB.length})
                  </div>
                  <p className="mt-1.5 leading-relaxed text-[var(--sw-text-secondary)]">
                    {comparison.onlyInB.length > 0 ? comparison.onlyInB.join(', ') : 'None'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* D. SKINCARE QUIZ */}
      {activeTab === 'quiz' && (
        <div className="clinical-card p-5 space-y-4">
          {quizDone ? (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <LumoMascot size="md" mood="celebrating" />
              <div className="text-lg font-extrabold text-[var(--sw-text-primary)]">
                Quiz Complete: {quizScore} / {LUMO_QUIZ_QUESTIONS.length}
              </div>
              <p className="max-w-md text-xs text-[var(--sw-text-secondary)]">
                Nice work! Understanding why each step and active is used helps you avoid unnecessary irritation and build a consistent routine.
              </p>
              <SecondaryButton type="button" onClick={handleResetQuiz}>
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Retake Quiz</span>
              </SecondaryButton>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <StatusBadge tone="powder">{currentQuestion.topic}</StatusBadge>
                <span className="font-mono font-bold text-[var(--sw-text-muted)]">
                  Question {quizIndex + 1} / {LUMO_QUIZ_QUESTIONS.length}
                </span>
              </div>

              <h3 className="text-sm font-bold text-[var(--sw-text-primary)]">
                {currentQuestion.question}
              </h3>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {currentQuestion.options.map((opt, idx) => {
                  const isPicked = selectedOption === idx;
                  const isCorrect = idx === currentQuestion.correctIndex;
                  let cls =
                    'border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] text-[var(--sw-text-primary)] hover:border-[#5369D9]';
                  if (selectedOption !== null) {
                    if (isCorrect) {
                      cls = 'border-[#27B9B0] bg-[#27B9B0]/15 text-[var(--sw-text-primary)]';
                    } else if (isPicked) {
                      cls = 'border-[#FFB6A1] bg-[#FFB6A1]/15 text-[var(--sw-text-primary)]';
                    }
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleAnswer(idx)}
                      className={`rounded-clinical border p-3 text-left text-xs font-semibold transition-all ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-clinical border border-[#63D6CE]/40 bg-[var(--sw-surface-elevated)] p-3.5 text-xs">
                  <p className="flex-1 leading-relaxed text-[var(--sw-text-secondary)]">
                    <span className="font-bold text-[var(--sw-text-primary)]">Lumo: </span>
                    {currentQuestion.explanation}
                  </p>
                  <PrimaryButton type="button" onClick={handleNextQuestion}>
                    <span>
                      {quizIndex + 1 < LUMO_QUIZ_QUESTIONS.length ? 'Next Question' : 'See Score'}
                    </span>
                  </PrimaryButton>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* E. ROUTINE EVALUATOR (READ-ONLY) */}
      {activeTab === 'evaluator' && (
        <div className="clinical-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-sm font-bold text-[var(--sw-text-primary)]">
                Read-Only Routine Review ({routines.length} configured steps)
              </div>
              <p className="text-xs text-[var(--sw-text-secondary)]">
                Lumo evaluates your AM/PM layering order without modifying your saved routine.
              </p>
            </div>
            <StatusBadge tone="midnight">Read-Only Analysis</StatusBadge>
          </div>

          <div className="space-y-2.5">
            {routineFindings.map((finding, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-3.5 text-xs"
              >
                {finding.severity === 'good' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#27B9B0]" />
                ) : (
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#5369D9]" />
                )}
                <div>
                  <span className="font-bold text-[var(--sw-text-primary)]">{finding.period}: </span>
                  <span className="text-[var(--sw-text-secondary)]">{finding.message}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* F. SKINCARE MYTH BUSTER */}
      {activeTab === 'myths' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {LUMO_MYTH_BUSTERS.map((item) => (
            <div key={item.id} className="clinical-card p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusBadge tone={item.verdict === 'Debunked' ? 'powder' : 'lavender'}>
                  {item.verdict}
                </StatusBadge>
                <span className="text-[10px] font-semibold text-[var(--sw-text-muted)]">
                  {item.evidenceStatus}
                </span>
              </div>
              <div className="text-sm font-bold text-[var(--sw-text-primary)]">{item.myth}</div>
              <p className="text-xs leading-relaxed text-[var(--sw-text-secondary)]">
                <span className="font-semibold text-[var(--sw-text-accent)]">Lumo: </span>
                {item.lumoTake}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
