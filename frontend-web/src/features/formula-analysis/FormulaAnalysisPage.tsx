import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, FlaskConical, Network, ScanLine, Sparkles } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Tabs } from '@/components/ui/Tabs';
import { DataTable } from '@/components/ui/DataTable';
import { EvidenceBadge } from '@/components/ui/EvidenceBadge';
import { useAppState } from '@/store/useAppState';
import { formulaService, type FormulaAnalysisDto } from '@/services/formula-service';

export const FormulaAnalysisPage: React.FC = () => {
  const navigate = useNavigate();
  const { products, activeFormulaProduct, setActiveFormulaProductId, addToCollection, pushToast } =
    useAppState();
  const [modeTab, setModeTab] = useState('analysis');
  const [reportTab, setReportTab] = useState('heo');
  const [captureProtocolOpen, setCaptureProtocolOpen] = useState(false);

  const [rawInciInput, setRawInciInput] = useState(activeFormulaProduct.inciList.join(', '));
  const [liveAnalysis, setLiveAnalysis] = useState<FormulaAnalysisDto | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  useEffect(() => {
    setRawInciInput(activeFormulaProduct.inciList.join(', '));
    setLiveAnalysis(null);
    setAnalysisError(null);
  }, [activeFormulaProduct]);

  const handleRunLiveAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawInciInput.trim()) return;
    setAnalyzing(true);
    setAnalysisError(null);
    try {
      const result = await formulaService.analyze({
        raw_inci_text: rawInciInput.trim(),
        product_name: `${activeFormulaProduct.brand} — ${activeFormulaProduct.name}`,
        source_type: 'manual',
        use_skin_profile: true,
      });
      setLiveAnalysis(result);
      pushToast('Formula analysis completed via backend engine.', 'success');
    } catch (err) {
      setAnalysisError(
        err instanceof Error
          ? err.message
          : 'Unable to run live formula analysis. Please ensure you are signed in.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const inciRows = liveAnalysis
    ? liveAnalysis.breakdown.map((item) => ({
        order: item.sequence,
        name: item.normalized_inci,
        original: item.original_text,
        isActive: item.matched,
        role: `${item.categories.join(', ')} (${item.verification_status})`,
      }))
    : activeFormulaProduct.inciList.map((name, idx) => ({
        order: idx + 1,
        name,
        original: name,
        isActive: activeFormulaProduct.keyActives.includes(name),
        role: activeFormulaProduct.keyActives.includes(name)
          ? 'Key Active / Functional'
          : 'Base / Vehicle / Stabilizer',
      }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Formulation Analysis Engine"
        description="Holistic INCI evaluation combining live backend parsing, monograph matching, controlled interaction rules, and Skin Profile personalization."
        badge={liveAnalysis ? 'LIVE ENGINE · PROFILE-AWARE' : 'READY FOR LIVE ANALYSIS'}
        breadcrumbs={[{ label: 'Workspace' }, { label: 'Formula Analysis' }]}
        actions={
          <>
            <button
              type="button"
              onClick={() => setCaptureProtocolOpen((o) => !o)}
              className="rounded-clinical border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-beige/60"
            >
              {captureProtocolOpen ? 'Hide Capture Protocol' : 'Capture Protocol'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/scanner')}
              className="inline-flex items-center gap-2 rounded-clinical bg-[#5369D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#35BDB5]"
            >
              <ScanLine className="h-4 w-4" />
              <span>Scan Packaging Label</span>
            </button>
          </>
        }
      />

      {captureProtocolOpen && (
        <div className="clinical-card p-4 text-xs text-ink-muted">
          <strong className="text-ink">Packaging Capture Protocol:</strong> Frame only the
          INGREDIENTS / KOMPOSISI block in even light; use segmented capture (Part 1–3) for curved
          bottles and verify low-confidence tokens before running analysis.
        </div>
      )}

      <div className="clinical-card p-4 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs">
            <span className="font-semibold text-ink">Verified Catalog Preset: </span>
            <span className="text-ink-muted">Select a reference formulation or paste any INCI list below</span>
          </div>
          <select
            value={activeFormulaProduct.id}
            onChange={(e) => setActiveFormulaProductId(e.target.value)}
            className="rounded-clinical border border-border bg-surface px-3 py-2 text-xs font-semibold text-ink"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.brand} — {p.name} ({p.inciList.length} INCI)
              </option>
            ))}
          </select>
        </div>

        <form onSubmit={handleRunLiveAnalysis} className="space-y-2 border-t border-border pt-3">
          <label className="block text-xs font-semibold text-ink">
            INCI Ingredient List (Comma or Newline Separated)
          </label>
          <textarea
            rows={3}
            value={rawInciInput}
            onChange={(e) => setRawInciInput(e.target.value)}
            placeholder="Paste full INCI list e.g. Aqua, Niacinamide, Glycerin, Salicylic Acid, Parfum..."
            className="w-full rounded-clinical border border-border bg-surface p-2.5 font-mono text-xs text-ink"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-ink-muted">
              Preserves INCI order, hyphens (e.g. 1,2-Hexanediol), and flags unknown tokens honestly.
            </span>
            <button
              type="submit"
              disabled={analyzing || !rawInciInput.trim()}
              className="inline-flex items-center gap-1.5 rounded-clinical bg-[#5369D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#35BDB5] disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{analyzing ? 'Analyzing Formula...' : 'Run Live Formula Analysis'}</span>
            </button>
          </div>
        </form>

        {analysisError && (
          <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-3 text-xs text-[var(--sw-text-primary)]">
            <strong>Notice:</strong> {analysisError}
          </div>
        )}
      </div>

      <Tabs
        activeTab={modeTab}
        onChange={setModeTab}
        tabs={[
          { id: 'analysis', label: 'Formula Report & HEO', icon: <FlaskConical className="h-3.5 w-3.5" /> },
          { id: 'synergy', label: 'Synergy & Interaction Network', icon: <Network className="h-3.5 w-3.5" /> },
          { id: 'benchmark', label: 'OCR Benchmark (Preserved)' },
        ]}
      />

      {modeTab === 'analysis' && (
        <div className="space-y-5">
          {liveAnalysis && (
            <div className="clinical-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-forest">
                    Live Backend Analysis Result
                  </div>
                  <div className="mt-0.5 text-xs text-ink-muted">
                    Matched {liveAnalysis.recognized_count} of {liveAnalysis.total_ingredients} INCI tokens
                    {liveAnalysis.unknown_ingredients.length > 0 &&
                      ` · ${liveAnalysis.unknown_ingredients.length} unknown`}
                  </div>
                </div>
                {liveAnalysis.skin_profile_id ? (
                  <span className="rounded bg-[var(--sw-surface-elevated)] px-2.5 py-1 text-xs font-semibold text-[var(--sw-text-accent)]">
                    Personalized to Your Skin Profile
                  </span>
                ) : (
                  <span className="rounded bg-beige px-2.5 py-1 text-xs font-medium text-ink-muted">
                    General Analysis (No Skin Profile)
                  </span>
                )}
              </div>

              {liveAnalysis.formula_findings.length > 0 && (
                <div className="rounded-clinical border border-border bg-beige/40 p-3 text-xs">
                  <div className="font-bold text-ink">Formula-Level Findings</div>
                  <ul className="mt-1 space-y-1 text-ink-muted">
                    {liveAnalysis.formula_findings.map((f) => (
                      <li key={f}>• {f}</li>
                    ))}
                  </ul>
                </div>
              )}

              {liveAnalysis.personalized_notes.length > 0 && (
                <div className="rounded-clinical border border-forest/25 bg-mint-subtle/50 p-3 text-xs">
                  <div className="font-bold text-forest">Personalized Skin Profile Notes</div>
                  <ul className="mt-1 space-y-1 text-ink">
                    {liveAnalysis.personalized_notes.map((note) => (
                      <li key={note}>• {note}</li>
                    ))}
                  </ul>
                </div>
              )}

              {liveAnalysis.unknown_ingredients.length > 0 && (
                <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-3 text-xs text-[var(--sw-text-primary)]">
                  <div className="flex items-center gap-1.5 font-bold">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>Unknown / Unverified Tokens ({liveAnalysis.unknown_ingredients.length})</span>
                  </div>
                  <p className="mt-1">
                    {liveAnalysis.unknown_ingredients.join(', ')} — not found in the verified monograph database.
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="clinical-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-sage">
                  {activeFormulaProduct.brand} · {activeFormulaProduct.category}
                </div>
                <h2 className="mt-1 text-lg font-bold text-ink">{activeFormulaProduct.name}</h2>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                  <span className="font-mono">Est. pH: {activeFormulaProduct.estimatedPhWindow}</span>
                  <span>·</span>
                  <span>{inciRows.length} INCI Ingredients</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  addToCollection({
                    id: `col-${activeFormulaProduct.id}`,
                    productId: activeFormulaProduct.id,
                    name: activeFormulaProduct.name,
                    brand: activeFormulaProduct.brand,
                    category: activeFormulaProduct.category,
                    inciSummary: activeFormulaProduct.keyActives.join(', '),
                    purchaseDate: new Date().toISOString().slice(0, 10),
                    expiryDate: '2028-01-01',
                    paoMonths: 12,
                    verificationState: activeFormulaProduct.bpomStatus,
                    archived: false,
                    isDemo: !liveAnalysis,
                  });
                  pushToast(`Saved "${activeFormulaProduct.name}" to My Collection.`, 'success');
                }}
                className="rounded-clinical bg-[#5369D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#35BDB5]"
              >
                Save to My Collection
              </button>
            </div>

            <div className="mt-5">
              <Tabs
                activeTab={reportTab}
                onChange={setReportTab}
                tabs={[
                  { id: 'heo', label: 'Category Distribution & Overview' },
                  { id: 'inci', label: `Full INCI Breakdown (${inciRows.length})` },
                  { id: 'evidence', label: 'Evidence & Limitations' },
                ]}
              />
            </div>

            {reportTab === 'heo' && (
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-clinical border border-border bg-beige/40 p-4">
                  <div className="text-xs font-bold text-ink">
                    {liveAnalysis ? 'Live Functional Category Counts' : 'HEO Matrix Balance (Reference)'}
                  </div>
                  {liveAnalysis ? (
                    <div className="mt-3 space-y-1.5 text-xs">
                      {Object.entries(liveAnalysis.category_distribution).map(([cat, count]) => (
                        <div key={cat} className="flex justify-between">
                          <span className="text-ink-muted">{cat}</span>
                          <span className="font-mono font-semibold text-ink">{count}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-3 space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span>Humectant</span>
                        <span className="font-mono font-semibold">{activeFormulaProduct.heoBalance.humectant}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Emollient</span>
                        <span className="font-mono font-semibold">{activeFormulaProduct.heoBalance.emollient}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Occlusive</span>
                        <span className="font-mono font-semibold">{activeFormulaProduct.heoBalance.occlusive}%</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="rounded-clinical border border-border bg-surface p-4 md:col-span-2">
                  <div className="text-xs font-bold text-ink">Key Active Ingredients</div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {activeFormulaProduct.keyActives.map((act) => (
                      <span
                        key={act}
                        className="rounded border border-sage/30 bg-[var(--sw-surface-elevated)] px-2.5 py-1 text-xs font-semibold text-[var(--sw-text-accent)]"
                      >
                        {act}
                      </span>
                    ))}
                  </div>
                  <p className="mt-3 text-xs text-ink-muted">
                    INCI listing order reflects descending concentration only above 1%, and exact
                    active percentages cannot be deduced from order alone.
                  </p>
                </div>
              </div>
            )}

            {reportTab === 'inci' && (
              <div className="mt-4">
                <DataTable
                  rowKey={(r) => `${r.order}-${r.name}`}
                  data={inciRows}
                  columns={[
                    { key: 'order', header: '#', render: (r) => <span className="font-mono text-xs">{r.order}</span> },
                    { key: 'name', header: 'INCI Name', render: (r) => <span className="font-semibold text-ink">{r.name}</span> },
                    { key: 'role', header: 'Classification', render: (r) => <span className="text-xs text-ink-muted">{r.role}</span> },
                  ]}
                />
              </div>
            )}

            {reportTab === 'evidence' && (
              <div className="mt-4 space-y-3 text-xs">
                <EvidenceBadge level="Strong Clinical Evidence" />
                <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-3.5 text-ink-muted">
                  <strong className="text-ink">Potential Concerns &amp; Limitations:</strong>{' '}
                  {liveAnalysis?.limitations?.join(' ') || activeFormulaProduct.potentialConcerns.join('; ')}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {modeTab === 'synergy' && (
        <div className="clinical-card p-5 space-y-4">
          <h3 className="text-sm font-bold text-ink">
            {liveAnalysis
              ? `Detected Formula Interactions (${liveAnalysis.interactions.length})`
              : 'Controlled Ingredient Interaction Rules (Run Live Analysis Above)'}
          </h3>
          {liveAnalysis && liveAnalysis.interactions.length === 0 ? (
            <p className="text-xs text-ink-muted">
              No notable synergies or interaction cautions triggered for this ingredient combination.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {(liveAnalysis
                ? liveAnalysis.interactions.map((ix) => ({
                    pair: ix.ingredients.join(' + ') || ix.summary,
                    cls: ix.classification.replace(/_/g, ' '),
                    note: `${ix.summary} ${ix.detail}`,
                  }))
                : [
                    {
                      pair: 'Ceramide NP + Niacinamide',
                      cls: 'synergy · info',
                      note: 'Complementary barrier-support pairing.',
                    },
                    {
                      pair: 'Salicylic Acid + Retinol',
                      cls: 'caution · moderate',
                      note: 'Alternate nights if dryness or stinging occurs.',
                    },
                  ]
              ).map((item) => (
                <div key={`${item.pair}-${item.cls}`} className="rounded-clinical border border-border bg-beige/30 p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-ink">{item.pair}</strong>
                    <span className="rounded bg-[var(--sw-surface-elevated)] px-2 py-0.5 font-semibold text-[var(--sw-text-accent)]">
                      {item.cls}
                    </span>
                  </div>
                  <p className="mt-1.5 text-ink-muted">{item.note}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {modeTab === 'benchmark' && (
        <div className="clinical-card p-5 space-y-3 text-xs">
          <h3 className="text-sm font-bold text-ink">OCR Pipeline Accuracy Benchmark (Preserved Reference)</h3>
          <p className="text-ink-muted">
            Phase 3 OpenCV + PaddleOCR/EasyOCR INCI extraction connects directly into this Formula
            Analysis Engine for end-to-end label-to-monograph verification.
          </p>
        </div>
      )}
    </div>
  );
};
