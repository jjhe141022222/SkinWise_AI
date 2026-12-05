import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchInput } from '@/components/ui/SearchInput';
import { FilterBar } from '@/components/ui/FilterBar';
import { EvidenceBadge } from '@/components/ui/EvidenceBadge';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { evidenceService } from '@/services/evidence-service';
import { DEMO_EVIDENCE_REFERENCES } from '@/mocks/evidence';
import type { EvidenceClassification } from '@/types';

interface EvidenceViewItem {
  id: string;
  title: string;
  authorOrInstitution: string;
  publicationDate: string;
  sourceUrlOrDoi: string;
  classification: EvidenceClassification;
  lastReviewedAt: string;
}

const normalizeEvidenceTier = (raw: string): EvidenceClassification => {
  const valid: EvidenceClassification[] = [
    'Strong Clinical Evidence',
    'Moderate Clinical Evidence',
    'Limited Clinical Evidence',
    'Preclinical Evidence',
    'Regulatory Consensus',
    'Insufficient Evidence',
  ];
  return (valid.find((v) => v.toLowerCase() === raw.toLowerCase()) ||
    'Moderate Clinical Evidence') as EvidenceClassification;
};

export const EvidenceCenterPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [classification, setClassification] = useState('all');
  const [records, setRecords] = useState<EvidenceViewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingDemoFallback, setUsingDemoFallback] = useState(false);

  const loadEvidence = useCallback(async (query?: string) => {
    setLoading(true);
    try {
      const rows = await evidenceService.list({ q: query || undefined, limit: 100 });
      setRecords(
        rows.map((r) => ({
          id: r.id,
          title: r.source_title,
          authorOrInstitution: r.author_or_institution,
          publicationDate: r.publication_date || 'N/A',
          sourceUrlOrDoi: r.source_url || (r.doi ? `https://doi.org/${r.doi}` : 'Database citation'),
          classification: normalizeEvidenceTier(r.evidence_category),
          lastReviewedAt: r.last_reviewed_at,
        }))
      );
      setUsingDemoFallback(false);
    } catch {
      setRecords(DEMO_EVIDENCE_REFERENCES);
      setUsingDemoFallback(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvidence();
  }, [loadEvidence]);

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((ref) => {
      const matchCls = classification === 'all' || ref.classification === classification;
      const matchQ =
        !q ||
        ref.title.toLowerCase().includes(q) ||
        ref.authorOrInstitution.toLowerCase().includes(q);
      return matchCls && matchQ;
    });
  }, [records, search, classification]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Scientific Evidence Center"
        description="Traceable regulatory registries (EU CosIng, CIR) and peer-reviewed dermatology literature supporting SkinWise AI monographs."
        badge={usingDemoFallback ? 'DEMO FALLBACK' : 'LIVE EVIDENCE DB'}
        breadcrumbs={[{ label: 'Intelligence & Vault' }, { label: 'Scientific Evidence Center' }]}
      />

      {usingDemoFallback && (
        <div className="rounded-clinical border border-[var(--sw-border-accent)] bg-[var(--sw-surface-elevated)] px-4 py-3 text-xs text-[var(--sw-text-primary)]">
          <strong>Offline Fallback:</strong> Live evidence API could not be reached; displaying
          curated local reference fixtures.
        </div>
      )}

      <div className="clinical-card p-4 space-y-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search source title, journal, or institution..."
        />
        <FilterBar
          selected={classification}
          onSelect={setClassification}
          options={[
            { value: 'all', label: 'All Evidence Tiers' },
            { value: 'Strong Clinical Evidence', label: 'Strong Clinical' },
            { value: 'Moderate Clinical Evidence', label: 'Moderate Clinical' },
            { value: 'Regulatory Consensus', label: 'Regulatory Consensus' },
          ]}
        />
      </div>

      {loading ? (
        <LoadingState label="Loading scientific evidence references..." />
      ) : items.length === 0 ? (
        <EmptyState
          title="No Matching Citations"
          description="Try clearing the search filter or selecting 'All Evidence Tiers'."
        />
      ) : (
        <div className="space-y-3">
          {items.map((ref) => (
            <article key={ref.id} className="clinical-card p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <EvidenceBadge level={ref.classification} />
                <span className="font-mono text-[11px] text-ink-muted">
                  Published: {ref.publicationDate} · Reviewed: {ref.lastReviewedAt}
                </span>
              </div>
              <h2 className="text-sm font-bold text-ink">{ref.title}</h2>
              <div className="text-xs text-ink-muted">{ref.authorOrInstitution}</div>
              {ref.sourceUrlOrDoi.startsWith('http') ? (
                <a
                  href={ref.sourceUrlOrDoi}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline"
                >
                  <span>{ref.sourceUrlOrDoi}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                <span className="text-xs text-ink-muted">{ref.sourceUrlOrDoi}</span>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
