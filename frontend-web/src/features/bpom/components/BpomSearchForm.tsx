import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import type { BpomCategory } from '@/services/bpom-service';

export const BpomSearchForm: React.FC<{
  onSubmit: (payload: {
    registration_number?: string;
    product_name?: string;
    brand?: string;
    manufacturer?: string;
    category_code: BpomCategory;
  }) => void;
  loading?: boolean;
  initialValues?: {
    registration_number?: string;
    product_name?: string;
    brand?: string;
  };
}> = ({ onSubmit, loading, initialValues }) => {
  const [category, setCategory] = useState<BpomCategory>('KO');
  const [regNo, setRegNo] = useState(initialValues?.registration_number || '');
  const [productName, setProductName] = useState(initialValues?.product_name || '');
  const [brand, setBrand] = useState(initialValues?.brand || '');
  const [manufacturer, setManufacturer] = useState('');

  React.useEffect(() => {
    if (initialValues?.registration_number) setRegNo(initialValues.registration_number);
    if (initialValues?.product_name) setProductName(initialValues.product_name);
    if (initialValues?.brand) setBrand(initialValues.brand);
  }, [initialValues?.registration_number, initialValues?.product_name, initialValues?.brand]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      registration_number: regNo.trim() || undefined,
      product_name: productName.trim() || undefined,
      brand: brand.trim() || undefined,
      manufacturer: manufacturer.trim() || undefined,
      category_code: category,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="clinical-card p-5 space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-xs">
          <span className="font-semibold text-ink">Category</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as BpomCategory)}
            className="w-full rounded-clinical border border-border bg-surface px-3 py-2 text-xs font-medium"
          >
            <option value="KO">KO — Kosmetika (Priority)</option>
            <option value="OB">OB — Obat</option>
            <option value="OT">OT — Obat Tradisional</option>
            <option value="JA">JA — Jamu</option>
            <option value="HT">HT — Obat Herbal Terstandar</option>
            <option value="FF">FF — Fitofarmaka</option>
            <option value="SK">SK — Suplemen Kesehatan</option>
            <option value="PO">PO — Pangan Olahan</option>
            <option value="OK">OK — Obat Kuasi</option>
          </select>
        </label>

        <label className="space-y-1 text-xs">
          <span className="font-semibold text-ink">Registration Number / NIE</span>
          <input
            type="text"
            value={regNo}
            onChange={(e) => setRegNo(e.target.value)}
            placeholder="e.g. NA18200107871"
            className="w-full rounded-clinical border border-border bg-surface px-3 py-2 font-mono text-xs"
          />
        </label>

        <label className="space-y-1 text-xs">
          <span className="font-semibold text-ink">Product Name</span>
          <input
            type="text"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            placeholder="Search by product name..."
            className="w-full rounded-clinical border border-border bg-surface px-3 py-2 text-xs"
          />
        </label>

        <label className="space-y-1 text-xs">
          <span className="font-semibold text-ink">Brand / Manufacturer</span>
          <input
            type="text"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="Brand name (optional)"
            className="w-full rounded-clinical border border-border bg-surface px-3 py-2 text-xs"
          />
        </label>
      </div>

      <label className="block space-y-1 text-xs">
        <span className="font-semibold text-ink">Registrant / Manufacturer (Optional)</span>
        <input
          type="text"
          value={manufacturer}
          onChange={(e) => setManufacturer(e.target.value)}
          placeholder="PT / CV registrant name..."
          className="w-full rounded-clinical border border-border bg-surface px-3 py-2 text-xs"
        />
      </label>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-clinical bg-[#5369D9] px-5 py-2 text-xs font-semibold text-white hover:bg-[#35BDB5] disabled:opacity-50"
      >
        <ShieldCheck className="h-4 w-4" />
        <span>{loading ? 'Verifying...' : 'Verify BPOM Registration'}</span>
      </button>
    </form>
  );
};
