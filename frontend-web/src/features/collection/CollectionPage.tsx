import React, { useMemo, useState } from 'react';
import { Archive, Calendar, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchInput } from '@/components/ui/SearchInput';
import { FilterBar } from '@/components/ui/FilterBar';
import { VerificationStatus } from '@/components/ui/VerificationStatus';
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAppState } from '@/store/useAppState';

export const CollectionPage: React.FC = () => {
  const { collection, toggleArchiveCollection, removeFromCollection, pushToast } = useAppState();
  const [search, setSearch] = useState('');
  const [showArchived, setShowArchived] = useState('active');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return collection.filter((item) => {
      const matchArch = showArchived === 'archived' ? item.archived : !item.archived;
      const matchQ =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.inciSummary.toLowerCase().includes(q);
      return matchArch && matchQ;
    });
  }, [collection, search, showArchived]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Skincare Collection"
        description="Personal product vault tracking categories, purchase & expiry dates, PAO windows, and verification states."
        badge="DEMO VAULT"
        breadcrumbs={[{ label: 'Intelligence & Vault' }, { label: 'My Collection' }]}
      />

      <div className="clinical-card p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search saved products, brands, or INCI..."
          className="sm:w-80"
        />
        <FilterBar
          selected={showArchived}
          onSelect={setShowArchived}
          options={[
            { value: 'active', label: 'Active Products' },
            { value: 'archived', label: 'Archived' },
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No Products in This View"
          description="Scan or save formulations from Formula Analysis to track expiry dates and PAO windows."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <article key={item.id} className="clinical-card flex flex-col justify-between p-4 space-y-3">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sage">
                    {item.brand} · {item.category}
                  </span>
                  <VerificationStatus state={item.verificationState} />
                </div>
                <h2 className="mt-2 text-sm font-bold text-ink">{item.name}</h2>
                <p className="mt-1 text-xs text-ink-muted">{item.inciSummary}</p>

                <div className="mt-3 grid grid-cols-2 gap-2 rounded-clinical border border-border bg-beige/30 p-2.5 text-[11px]">
                  <div>
                    <span className="text-ink-muted">Expiry Date</span>
                    <div className="mt-0.5 flex items-center gap-1 font-mono font-semibold text-ink">
                      <Calendar className="h-3 w-3 text-forest" />
                      <span>{item.expiryDate}</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-ink-muted">PAO Window</span>
                    <div className="mt-0.5 font-mono font-semibold text-ink">
                      {item.paoMonths} Months
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    toggleArchiveCollection(item.id);
                    pushToast(item.archived ? 'Restored product.' : 'Archived product.', 'info');
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-ink-muted hover:text-ink"
                >
                  <Archive className="h-3.5 w-3.5" />
                  <span>{item.archived ? 'Unarchive' : 'Archive'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTargetId(item.id)}
                  className="inline-flex items-center gap-1 font-semibold text-rose-700 hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(deleteTargetId)}
        title="Remove Saved Product"
        message="Remove this product from your collection vault? This action only affects local DEMO state in Phase 1."
        confirmLabel="Remove"
        danger
        onCancel={() => setDeleteTargetId(null)}
        onConfirm={() => {
          if (deleteTargetId) {
            removeFromCollection(deleteTargetId);
            pushToast('Product removed from collection.', 'info');
          }
          setDeleteTargetId(null);
        }}
      />
    </div>
  );
};
