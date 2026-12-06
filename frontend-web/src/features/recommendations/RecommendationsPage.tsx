import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { FilterBar } from '@/components/ui/FilterBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAppState } from '@/store/useAppState';
import { apiRequest } from '@/services/api-client';
import {
  recommendationService,
  type RecommendationRunDto,
} from '@/services/recommendation-service';

interface LiveSkinProfileDto {
  primary_skin_type: string;
  main_concerns: string[];
  ingredient_cautions: string[];
}

export const RecommendationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { setActiveFormulaProductId, authUser, authInitializing, language } = useAppState();
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [maxPrice, setMaxPrice] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [excludeRoutineDupes, setExcludeRoutineDupes] = useState(false);

  const [liveProfile, setLiveProfile] = useState<LiveSkinProfileDto | null>(null);
  const [run, setRun] = useState<RecommendationRunDto | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadRecommendations = useCallback(async () => {
    if (authInitializing) return;
    if (!authUser) {
      setLiveProfile(null);
      setRun(null);
      setErrorMsg(
        language === 'id'
          ? 'Silakan masuk (Sign In) dan lengkapi Profil Kulit untuk menghasilkan rekomendasi personal.'
          : 'Sign in and complete your Skin Assessment to generate personalized recommendations.'
      );
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const [profRes, recRes] = await Promise.all([
        apiRequest<{ profile: LiveSkinProfileDto | null }>('/skin-profile').catch(() => ({ profile: null })),
        recommendationService.generate({
          category: categoryFilter === 'all' ? undefined : categoryFilter,
          max_price: maxPrice ? Number(maxPrice) : undefined,
          verified_only: verifiedOnly,
          exclude_active_routine_duplicates: excludeRoutineDupes,
          max_limit: 15,
        }),
      ]);
      setLiveProfile(profRes.profile);
      setRun(recRes);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : language === 'id'
            ? 'Silakan masuk dan lengkapi Profil Kulit untuk rekomendasi personal.'
            : 'Sign in and complete your Skin Assessment to generate personalized recommendations.'
      );
      setRun(null);
    } finally {
      setLoading(false);
    }
  }, [authUser, authInitializing, categoryFilter, maxPrice, verifiedOnly, excludeRoutineDupes, language]);

  useEffect(() => {
    loadRecommendations();
  }, [loadRecommendations]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Explainable AI Recommendations"
        description="Deterministic 6-dimension suitability ranking across the expanded Indonesian & international skincare catalog, grounded in your live Phase 5 Skin Profile."
        badge={run ? `LIVE ENGINE · ${run.algorithm_version.toUpperCase()}` : 'PERSONALIZED RANKING'}
        breadcrumbs={[{ label: 'Workspace' }, { label: 'AI Recommendations' }]}
        actions={
          <button
            type="button"
            onClick={loadRecommendations}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-clinical bg-[#5369D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#35BDB5] disabled:opacity-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{loading ? 'Generating...' : 'Refresh Ranking'}</span>
          </button>
        }
      />

      <div className="clinical-card p-4 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs">
            <strong className="text-ink">Live Skin Profile:</strong>{' '}
            {liveProfile ? (
              <span className="text-ink-muted">
                {liveProfile.primary_skin_type} · Concerns:{' '}
                {liveProfile.main_concerns.join(', ') || 'None specified'}
              </span>
            ) : (
              <span className="text-ink-muted">
                No completed Skin Profile loaded (sign in or complete Skin Assessment)
              </span>
            )}
          </div>
          <FilterBar
            selected={categoryFilter}
            onSelect={setCategoryFilter}
            options={[
              { value: 'all', label: 'All Categories' },
              { value: 'facial cleanser', label: 'Cleanser' },
              { value: 'toner', label: 'Toner' },
              { value: 'serum', label: 'Serum' },
              { value: 'moisturizer', label: 'Moisturizer' },
              { value: 'sunscreen', label: 'Sunscreen' },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t border-border pt-3 text-xs">
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max Budget (IDR)"
            className="rounded-clinical border border-border bg-surface px-3 py-1.5 text-ink"
          />
          <label className="inline-flex items-center gap-1.5 text-ink">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
            />
            <span>Verified / BPOM Verified only</span>
          </label>
          <label className="inline-flex items-center gap-1.5 text-ink">
            <input
              type="checkbox"
              checked={excludeRoutineDupes}
              onChange={(e) => setExcludeRoutineDupes(e.target.checked)}
            />
            <span>Exclude products already in active routine</span>
          </label>
        </div>
      </div>

      {run?.catalog_coverage && (
        <div className="rounded-clinical border border-border bg-beige/40 px-4 py-2.5 text-xs text-ink-muted">
          Catalog coverage: <strong>{run.catalog_coverage.total_eligible_candidates}</strong> eligible
          candidates across <strong>{run.catalog_coverage.brands_represented}</strong> brands and{' '}
          <strong>{run.catalog_coverage.categories_represented}</strong> categories.
        </div>
      )}

      {errorMsg && (
        <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-4 text-xs text-[var(--sw-text-primary)] space-y-2">
          <div>
            <strong>Authentication / Backend Required:</strong> {errorMsg}
          </div>
          <button
            type="button"
            onClick={() => navigate('/skin-assessment')}
            className="rounded-clinical bg-[#5369D9] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#35BDB5]"
          >
            Go to Skin Assessment
          </button>
        </div>
      )}

      {run?.status === 'insufficient_profile' && (
        <div className="clinical-card p-5 space-y-3 text-xs">
          <div className="font-bold text-ink">Skin Profile Required</div>
          <p className="text-ink-muted">
            {run.missing_profile_or_data_note ||
              'Complete the Phase 5 Skin Assessment before generating personalized recommendations.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('/skin-assessment')}
            className="rounded-clinical bg-[#5369D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#35BDB5]"
          >
            Complete Skin Assessment
          </button>
        </div>
      )}

      {loading ? (
        <div className="clinical-card p-6 text-center text-xs text-ink-muted">
          Computing deterministic compatibility scores...
        </div>
      ) : run && run.results.length === 0 && run.status === 'completed' ? (
        <EmptyState
          title="No Eligible Products Found"
          description="No catalog products matched the selected category/budget/verification filters."
        />
      ) : (
        <div className="space-y-4">
          {(run?.results || []).map((rec) => (
            <article key={rec.product_id} className="clinical-card p-5 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-forest">#{rec.rank}</span>
                    <span className="text-xs font-bold uppercase tracking-wider text-sage">
                      {rec.brand} · {rec.category}
                    </span>
                    <span className="rounded bg-beige px-2 py-0.5 text-[11px] font-semibold text-ink-muted">
                      {rec.verification_state || rec.record_status}
                    </span>
                  </div>
                  <h2 className="mt-1 text-base font-bold text-ink">{rec.product_name}</h2>
                  <div className="mt-0.5 font-mono text-xs text-ink-muted">
                    {rec.price_range_idr || 'Price unavailable'}
                    {rec.size_volume ? ` · ${rec.size_volume}` : ''} · Verified ingredients:{' '}
                    {rec.ingredient_coverage.verified_count}/{rec.ingredient_coverage.total_tokens}
                  </div>
                </div>

                <div className="rounded-clinical border border-forest/25 bg-mint-subtle px-4 py-2 text-center">
                  <div className="font-mono text-2xl font-bold text-forest">
                    {rec.total_score}/{rec.max_score}
                  </div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-forest">
                    Suitability Score
                  </div>
                </div>
              </div>

              {rec.routine_overlap_note && (
                <div className="rounded-clinical border border-border bg-beige/40 px-3 py-2 text-xs text-ink">
                  <strong>Routine Context:</strong> {rec.routine_overlap_note}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 rounded-clinical border border-border bg-beige/30 p-3 text-[11px] sm:grid-cols-3 lg:grid-cols-6">
                {Object.entries(rec.score_breakdown).map(([dim, val]) => (
                  <div key={dim}>
                    <div className="text-ink-muted capitalize">{dim.replace(/_/g, ' ')}</div>
                    <div className="font-mono font-bold text-ink">
                      {val.score}/{val.max}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
                <div>
                  <div className="font-bold text-ink">Why Recommended</div>
                  <ul className="mt-1.5 space-y-1 text-ink-muted">
                    {rec.why_recommended.map((r) => (
                      <li key={r}>• {r}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="font-bold text-ink">Sensitivity &amp; Formulation Cautions</div>
                  {rec.cautions.length > 0 ? (
                    <ul className="mt-1.5 space-y-1 text-[var(--sw-text-primary)]">
                      {rec.cautions.map((c) => (
                        <li key={c} className="flex items-start gap-1">
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1.5 text-ink-muted">No major sensitivity flags triggered.</p>
                  )}
                </div>
              </div>

              {rec.alternatives && rec.alternatives.length > 0 && (
                <div className="rounded-clinical border border-border bg-surface p-3 text-xs">
                  <strong className="text-ink">Cross-Brand Alternatives: </strong>
                  <span className="text-ink-muted">
                    {rec.alternatives
                      .map((a) => `${a.brand} ${a.product_name} (${a.total_score}/100)`)
                      .join(' · ')}
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                <span className="text-[11px] text-ink-muted">{rec.disclaimer}</span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveFormulaProductId(rec.product_id);
                    navigate('/formula-analysis');
                  }}
                  className="font-semibold text-forest hover:underline"
                >
                  Inspect Full Formula →
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
