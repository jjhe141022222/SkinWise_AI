import React, { useEffect, useMemo, useState } from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchInput } from '@/components/ui/SearchInput';
import { FilterBar } from '@/components/ui/FilterBar';
import { IngredientCard } from '@/components/ui/IngredientCard';
import { Modal } from '@/components/ui/Modal';
import { EvidenceBadge } from '@/components/ui/EvidenceBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { DEMO_INGREDIENTS } from '@/mocks/ingredients';
import {
  ingredientService,
  type IngredientIntelligenceDto,
  type IngredientTokenAnalysisDto,
} from '@/services/ingredient-service';
import type { EvidenceClassification, IngredientMonograph } from '@/types';

const normalizeEvidenceLevel = (raw: string): EvidenceClassification => {
  const lower = raw.toLowerCase();
  if (lower.includes('strong')) return 'Strong Clinical Evidence';
  if (lower.includes('moderate')) return 'Moderate Clinical Evidence';
  if (lower.includes('emerging') || lower.includes('limited')) return 'Limited Clinical Evidence';
  if (lower.includes('preclinical')) return 'Preclinical Evidence';
  if (lower.includes('regulatory') || lower.includes('cosmetic')) return 'Regulatory Consensus';
  return 'Insufficient Evidence';
};

const mapCategoryToHeoRole = (
  categories: string[],
  primaryCategory: string
): IngredientMonograph['heoRole'] => {
  const candidates = [...categories, primaryCategory].map((c) => c.toLowerCase());
  for (const c of candidates) {
    if (c.includes('humectant')) return 'Humectant';
    if (c.includes('emollient')) return 'Emollient';
    if (c.includes('occlusive')) return 'Occlusive';
    if (c.includes('surfactant') || c.includes('cleansing')) return 'Surfactant';
    if (c.includes('preservative')) return 'Preservative';
    if (c.includes('solvent')) return 'Solvent';
    if (
      c.includes('active') ||
      c.includes('exfoliant') ||
      c.includes('antioxidant') ||
      c.includes('soothing') ||
      c.includes('conditioning') ||
      c.includes('brightening') ||
      c.includes('uv')
    ) {
      return 'Active';
    }
  }
  return 'Other';
};

const toMonograph = (dto: IngredientIntelligenceDto): IngredientMonograph => ({
  ingredientId: dto.ingredient_id,
  inciName: dto.inci_name,
  commonName: dto.common_name,
  category: dto.ingredient_category,
  heoRole: mapCategoryToHeoRole(dto.categories || [], dto.ingredient_category),
  cosmeticFunction: dto.cosmetic_function
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  benefits: dto.benefits,
  mechanismOfAction: dto.mechanism_of_action,
  potentialConcerns: dto.potential_concerns,
  concentrationInformation: dto.concentration_information || 'Unavailable in monograph',
  phInformation: dto.ph_information || 'Unavailable in monograph',
  solubilityInformation: dto.solubility_information || 'Unavailable in monograph',
  evidenceLevel: normalizeEvidenceLevel(dto.evidence_level),
  regulatoryVsClinicalNote:
    dto.provenance?.knowledge_quality || 'Cosmetic formulation & literature-referenced monograph.',
  dataSource: dto.data_source,
  lastVerifiedAt: dto.last_verified_at ? dto.last_verified_at.slice(0, 10) : 'Verified',
  referenceIds: (dto.evidence_references || []).map((r) => r.id),
});

export const IngredientIntelligencePage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [liveItems, setLiveItems] = useState<IngredientIntelligenceDto[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [backendError, setBackendError] = useState<string | null>(null);

  const [tokenInput, setTokenInput] = useState('');
  const [tokenResult, setTokenResult] = useState<IngredientTokenAnalysisDto | null>(null);
  const [tokenLoading, setTokenLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setBackendError(null);
      try {
        const res = await ingredientService.searchIntelligence({
          q: search.trim() || undefined,
          category: roleFilter === 'all' ? undefined : roleFilter,
          limit: 100,
        });
        if (active) setLiveItems(res.items);
      } catch (err) {
        if (active) {
          setBackendError(
            err instanceof Error
              ? err.message
              : 'Ingredient Intelligence API unavailable; showing local reference monographs.'
          );
          setLiveItems(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }, 180);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [search, roleFilter]);

  const displayedMonographs = useMemo(() => {
    if (liveItems) {
      return liveItems.map(toMonograph);
    }
    const q = search.trim().toLowerCase();
    return DEMO_INGREDIENTS.filter((ing) => {
      const matchRole =
        roleFilter === 'all' ||
        ing.heoRole.toLowerCase().includes(roleFilter) ||
        ing.category.toLowerCase().includes(roleFilter);
      const matchQ =
        !q ||
        ing.inciName.toLowerCase().includes(q) ||
        ing.commonName.toLowerCase().includes(q) ||
        ing.category.toLowerCase().includes(q);
      return matchRole && matchQ;
    });
  }, [liveItems, search, roleFilter]);

  const activeDto = liveItems?.find((i) => i.ingredient_id === selectedId) || null;
  const activeItem = displayedMonographs.find((i) => i.ingredientId === selectedId) || null;

  const handleCheckToken = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = tokenInput.trim();
    if (!cleaned) return;
    setTokenLoading(true);
    try {
      const res = await ingredientService.analyzeTokens([cleaned]);
      setTokenResult(res.items[0] || null);
    } catch {
      setTokenResult(null);
    } finally {
      setTokenLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ingredient Intelligence Database"
        description="Search standardized INCI monographs with physicochemical descriptors, mechanism of action, safety concerns, evidence citations, and synonym resolution."
        badge={liveItems ? 'LIVE API · EU COSING · CIR' : 'REFERENCE FALLBACK'}
        breadcrumbs={[{ label: 'Workspace' }, { label: 'Ingredient Intelligence' }]}
      />

      {backendError && (
        <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] px-4 py-2.5 text-xs text-[var(--sw-text-primary)]">
          <strong>Offline Fallback:</strong> {backendError}
        </div>
      )}

      <div className="clinical-card p-4 space-y-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search INCI name, synonym (e.g. Vitamin B3, BHA), common name, or category..."
        />
        <FilterBar
          selected={roleFilter}
          onSelect={setRoleFilter}
          options={[
            { value: 'all', label: 'All Categories' },
            { value: 'humectant', label: 'Humectant' },
            { value: 'emollient', label: 'Emollient' },
            { value: 'barrier', label: 'Barrier' },
            { value: 'exfoliant', label: 'Exfoliant' },
            { value: 'brightening', label: 'Brightening' },
            { value: 'soothing', label: 'Soothing' },
          ]}
        />

        <form onSubmit={handleCheckToken} className="flex flex-col gap-2 border-t border-border pt-3 sm:flex-row">
          <input
            type="text"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="Quick INCI Token Check (e.g. Vitamin B3, Aqua, or UnknownExtractX)..."
            className="flex-1 rounded-clinical border border-border bg-surface px-3 py-2 text-xs text-ink"
          />
          <button
            type="submit"
            disabled={tokenLoading || !tokenInput.trim()}
            className="rounded-clinical bg-[#5369D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#35BDB5] disabled:opacity-50"
          >
            {tokenLoading ? 'Checking...' : 'Identify INCI Token'}
          </button>
        </form>

        {tokenResult && (
          <div className="rounded-clinical border border-border bg-beige/40 p-3 text-xs space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono font-bold text-ink">
                {tokenResult.original_text} → {tokenResult.normalized_inci}
              </span>
              <span
                className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                  tokenResult.matched
                    ? 'bg-[var(--sw-surface-elevated)] text-[var(--sw-text-accent)]'
                    : 'bg-[var(--sw-surface-elevated)] text-[var(--sw-text-accent)]'
                }`}
              >
                {tokenResult.verification_status} ({tokenResult.match_method})
              </span>
            </div>
            <div className="text-ink-muted">
              Categories: {tokenResult.categories.join(', ')}
            </div>
            {!tokenResult.matched && (
              <div className="text-[var(--sw-text-primary)]">
                {tokenResult.knowledge_quality || 'Unavailable in verified monograph database.'}
              </div>
            )}
          </div>
        )}
      </div>

      {loading ? (
        <div className="clinical-card p-6 text-center text-xs text-ink-muted">
          Searching verified INCI monographs...
        </div>
      ) : displayedMonographs.length === 0 ? (
        <EmptyState
          title="No Matching Monographs"
          description="Try clearing the search query or switching the category filter."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {displayedMonographs.map((item) => (
            <IngredientCard key={item.ingredientId} ingredient={item} onInspect={setSelectedId} />
          ))}
        </div>
      )}

      <Modal
        open={Boolean(activeItem)}
        onClose={() => setSelectedId(null)}
        title={activeItem?.inciName || ''}
        subtitle={activeItem ? `${activeItem.commonName} · ${activeItem.category}` : ''}
      >
        {activeItem && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <EvidenceBadge level={activeItem.evidenceLevel} />
              <span className="font-mono text-ink-muted">
                Verified: {activeItem.lastVerifiedAt}
              </span>
            </div>

            {activeDto?.categories && activeDto.categories.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {activeDto.categories.map((cat) => (
                  <span
                    key={cat}
                    className="rounded border border-sage/30 bg-mint-subtle px-2 py-0.5 text-[11px] font-semibold text-forest"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 rounded-clinical border border-border bg-beige/40 p-3.5 sm:grid-cols-2">
              <div>
                <div className="font-semibold text-ink">Cosmetic Functions (Regulatory)</div>
                <div className="mt-0.5 text-ink-muted">{activeItem.cosmeticFunction.join(', ')}</div>
              </div>
              <div>
                <div className="font-semibold text-ink">Solubility &amp; pH Window</div>
                <div className="mt-0.5 text-ink-muted">
                  {activeItem.solubilityInformation} · {activeItem.phInformation}
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-ink">Mechanism of Action</h4>
              <p className="mt-1 text-ink-muted">{activeItem.mechanismOfAction}</p>
            </div>

            <div>
              <h4 className="font-bold text-ink">Reported Benefits &amp; Concentration</h4>
              <p className="mt-1 text-ink-muted">
                {activeItem.benefits} ({activeItem.concentrationInformation})
              </p>
            </div>

            <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-3 text-ink-muted">
              <strong className="text-ink">Potential Concerns:</strong> {activeItem.potentialConcerns}
            </div>

            {activeDto?.evidence_references && activeDto.evidence_references.length > 0 && (
              <div>
                <h4 className="font-bold text-ink">Scientific Evidence References</h4>
                <ul className="mt-1 space-y-1 text-ink-muted">
                  {activeDto.evidence_references.map((ref) => (
                    <li key={ref.id}>
                      • <strong>{ref.title}</strong> ({ref.evidence_category}
                      {ref.publication_date ? `, ${ref.publication_date}` : ''})
                      {ref.authors_or_institution ? ` — ${ref.authors_or_institution}` : ''}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="text-[11px] text-ink-muted">
              Provenance: {activeItem.dataSource}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
