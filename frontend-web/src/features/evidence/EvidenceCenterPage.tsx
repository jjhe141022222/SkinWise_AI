import React, { useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchInput } from '@/components/ui/SearchInput';
import { FilterBar } from '@/components/ui/FilterBar';
import { EvidenceBadge } from '@/components/ui/EvidenceBadge';
import { DEMO_EVIDENCE_REFERENCES } from '@/mocks/evidence';

export const EvidenceCenterPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [classification, setClassification] = useState('all');

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DEMO_EVIDENCE_REFERENCES.filter((ref) => {
      const matchCls = classification === 'all' || ref.classification === classification;
      const matchQ =
        !q ||
        ref.title.toLowerCase().includes(q) ||
        ref.authorOrInstitution.toLowerCase().includes(q);
      return matchCls && matchQ;
    });
  }, [search, classification]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Scientific Evidence Center"
        description="Traceable regulatory registries (EU CosIng, CIR) and peer-reviewed dermatology literature supporting SkinWise AI monographs."
        badge="VERIFIED CITATIONS"
        breadcrumbs={[{ label: 'Intelligence & Vault' }, { label: 'Scientific Evidence Center' }]}
      />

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
            <a
              href={ref.sourceUrlOrDoi}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline"
            >
              <span>{ref.sourceUrlOrDoi}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </article>
        ))}
      </div>
    </div>
  );
};
