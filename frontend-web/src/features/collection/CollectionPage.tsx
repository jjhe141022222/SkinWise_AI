import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Archive, Calendar, Plus, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchInput } from '@/components/ui/SearchInput';
import { FilterBar } from '@/components/ui/FilterBar';
import { VerificationStatus } from '@/components/ui/VerificationStatus';
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { PrimaryButton } from '@/components/ui/Buttons';
import { useAppState } from '@/store/useAppState';
import { hasInMemoryAccessToken } from '@/services/api-client';
import { collectionService } from '@/services/collection-service';
import type { CollectionItem, ProductRecord } from '@/types';

export const CollectionPage: React.FC = () => {
  const { collection, toggleArchiveCollection, removeFromCollection, addToCollection, pushToast } =
    useAppState();
  const [search, setSearch] = useState('');
  const [showArchived, setShowArchived] = useState('active');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const [liveItems, setLiveItems] = useState<CollectionItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [newCategory, setNewCategory] = useState('Serum');
  const [newExpiry, setNewExpiry] = useState('');
  const [newPao, setNewPao] = useState('12');
  const [saving, setSaving] = useState(false);

  const isAuthenticated = hasInMemoryAccessToken();

  const loadLiveCollection = useCallback(async () => {
    if (!hasInMemoryAccessToken()) {
      setLiveItems(null);
      setErrorMsg(null);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const rows = await collectionService.list();
      setLiveItems(
        rows.map((r) => ({
          id: r.id,
          productId: r.product_id || r.id,
          name: r.custom_name,
          brand: r.custom_brand || 'Personal Entry',
          category: (r.category as ProductRecord['category']) || 'Serum',
          purchaseDate: r.purchase_date || '—',
          expiryDate: r.expiry_date || 'Not set',
          paoMonths: r.pao_months ?? 12,
          inciSummary: r.product_id ? `Linked Catalog ID: ${r.product_id}` : 'Custom formulation entry',
          verificationState: 'pending',
          archived: r.is_archived,
          isDemo: false,
        }))
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load your collection.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLiveCollection();
  }, [loadLiveCollection]);

  const activeSource = isAuthenticated && liveItems !== null ? liveItems : collection;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeSource.filter((item) => {
      const matchArch = showArchived === 'archived' ? item.archived : !item.archived;
      const matchQ =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.inciSummary.toLowerCase().includes(q);
      return matchArch && matchQ;
    });
  }, [activeSource, search, showArchived]);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setSaving(true);
    try {
      if (hasInMemoryAccessToken()) {
        await collectionService.create({
          custom_name: newName.trim(),
          custom_brand: newBrand.trim() || null,
          category: newCategory,
          expiry_date: newExpiry || null,
          pao_months: Number(newPao) || 12,
        });
        await loadLiveCollection();
        pushToast('Product saved to your account vault.', 'success');
      } else {
        addToCollection({
          id: `col-${Date.now()}`,
          productId: `guest-${Date.now()}`,
          name: newName.trim(),
          brand: newBrand.trim() || 'Demo Entry',
          category: (newCategory as ProductRecord['category']) || 'Serum',
          purchaseDate: new Date().toISOString().slice(0, 10),
          expiryDate: newExpiry || 'Not set',
          paoMonths: Number(newPao) || 12,
          inciSummary: 'Guest session entry (not persisted to database)',
          verificationState: 'demo',
          archived: false,
          isDemo: true,
        });
        pushToast('Added to Guest Preview vault (Sign In to persist).', 'info');
      }
      setNewName('');
      setNewBrand('');
      setNewExpiry('');
      setShowAddForm(false);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Could not add item.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleArchive = async (item: CollectionItem) => {
    if (hasInMemoryAccessToken() && liveItems !== null) {
      try {
        await collectionService.toggleArchive(item.id);
        await loadLiveCollection();
        pushToast(item.archived ? 'Restored to active vault.' : 'Moved to archived.', 'info');
      } catch (err) {
        pushToast(err instanceof Error ? err.message : 'Update failed.', 'error');
      }
    } else {
      toggleArchiveCollection(item.id);
      pushToast(item.archived ? 'Restored to active vault.' : 'Moved to archived.', 'info');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    if (hasInMemoryAccessToken() && liveItems !== null) {
      try {
        await collectionService.remove(deleteTargetId);
        await loadLiveCollection();
        pushToast('Product removed from your vault.', 'info');
      } catch (err) {
        pushToast(err instanceof Error ? err.message : 'Delete failed.', 'error');
      }
    } else {
      removeFromCollection(deleteTargetId);
      pushToast('Product removed from Guest Preview.', 'info');
    }
    setDeleteTargetId(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Skincare Collection"
        description="Personal product vault tracking categories, purchase & expiry dates, PAO windows, and verification states."
        badge={isAuthenticated ? 'LIVE VAULT' : 'GUEST PREVIEW'}
        breadcrumbs={[{ label: 'Intelligence & Vault' }, { label: 'My Collection' }]}
        actions={
          <PrimaryButton type="button" onClick={() => setShowAddForm((v) => !v)}>
            <Plus className="h-3.5 w-3.5" />
            <span>{showAddForm ? 'Close Form' : 'Add Product'}</span>
          </PrimaryButton>
        }
      />

      {!isAuthenticated && (
        <div className="rounded-clinical border border-[var(--sw-border-accent)] bg-[var(--sw-surface-elevated)] px-4 py-3 text-xs text-[var(--sw-text-primary)]">
          <strong>Guest Preview:</strong> Sign in from the top bar to save and sync your personal
          skincare collection with the backend database.
        </div>
      )}

      {showAddForm && (
        <form onSubmit={handleAddProduct} className="clinical-card p-5 space-y-3 text-xs">
          <div className="font-bold text-[var(--sw-text-primary)]">Add Product to Collection</div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <input
              type="text"
              required
              placeholder="Product name *"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="rounded-clinical border border-border bg-surface px-3 py-2"
            />
            <input
              type="text"
              placeholder="Brand"
              value={newBrand}
              onChange={(e) => setNewBrand(e.target.value)}
              className="rounded-clinical border border-border bg-surface px-3 py-2"
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="rounded-clinical border border-border bg-surface px-3 py-2"
            >
              <option value="Cleanser">Cleanser</option>
              <option value="Toner">Toner</option>
              <option value="Serum">Serum</option>
              <option value="Moisturizer">Moisturizer</option>
              <option value="Sunscreen">Sunscreen</option>
            </select>
            <input
              type="date"
              value={newExpiry}
              onChange={(e) => setNewExpiry(e.target.value)}
              aria-label="Expiry date"
              className="rounded-clinical border border-border bg-surface px-3 py-2"
            />
            <input
              type="number"
              min={1}
              max={60}
              value={newPao}
              onChange={(e) => setNewPao(e.target.value)}
              placeholder="PAO (months)"
              aria-label="PAO months"
              className="rounded-clinical border border-border bg-surface px-3 py-2"
            />
          </div>
          <PrimaryButton type="submit" disabled={saving}>
            <span>{saving ? 'Saving...' : 'Save Product'}</span>
          </PrimaryButton>
        </form>
      )}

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

      {loading ? (
        <LoadingState label="Loading your personal skincare vault..." />
      ) : errorMsg ? (
        <ErrorState message={errorMsg} onRetry={loadLiveCollection} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No Products in This View"
          description="Add a product above or scan formulations to track expiry dates and PAO windows."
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
                  onClick={() => handleToggleArchive(item)}
                  className="inline-flex items-center gap-1 font-semibold text-forest hover:underline"
                >
                  <Archive className="h-3.5 w-3.5" />
                  <span>{item.archived ? 'Restore' : 'Archive'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTargetId(item.id)}
                  className="inline-flex items-center gap-1 font-semibold text-[var(--sw-text-accent)] hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(deleteTargetId)}
        title="Remove Product from Collection"
        message={
          isAuthenticated
            ? 'Permanently delete this product from your account vault?'
            : 'Remove this product from your Guest Preview session?'
        }
        confirmLabel="Remove"
        danger
        onCancel={() => setDeleteTargetId(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};
