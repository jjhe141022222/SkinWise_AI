import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Package, ScanLine, ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Tabs } from '@/components/ui/Tabs';
import { LumoIntelligenceCard } from '@/components/lumi/LumoIntelligenceCard';
import { UniversalScannerPage } from '@/features/scanner/UniversalScannerPage';
import { BpomVerificationPage } from '@/features/bpom/BpomVerificationPage';
import { CollectionPage } from '@/features/collection/CollectionPage';

export type ProductScannerTab = 'scanner' | 'bpom' | 'collection';

export const ProductScannerHubPage: React.FC<{ defaultTab?: ProductScannerTab }> = ({
  defaultTab = 'scanner',
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramTab = searchParams.get('tab') as ProductScannerTab | null;
  const [activeTab, setActiveTab] = useState<ProductScannerTab>(paramTab || defaultTab);

  useEffect(() => {
    if (paramTab && ['scanner', 'bpom', 'collection'].includes(paramTab)) {
      setActiveTab(paramTab);
    } else {
      setActiveTab(defaultTab);
    }
  }, [paramTab, defaultTab]);

  const handleTabChange = (id: string) => {
    const next = id as ProductScannerTab;
    setActiveTab(next);
    setSearchParams({ tab: next }, { replace: true });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Scanner"
        description="Scan ingredient labels and barcodes, check available BPOM registration data, and track your personal collection & PAO expiry dates."
        badge="02 · CORE FEATURE"
        breadcrumbs={[{ label: 'Core Features' }, { label: 'Product Scanner' }]}
      />

      <Tabs
        activeTab={activeTab}
        onChange={handleTabChange}
        tabs={[
          { id: 'scanner', label: 'Label & Barcode Scanner', icon: <ScanLine className="h-3.5 w-3.5" /> },
          { id: 'bpom', label: 'BPOM Verification', icon: <ShieldCheck className="h-3.5 w-3.5" /> },
          { id: 'collection', label: 'My Collection & Expiry', icon: <Package className="h-3.5 w-3.5" /> },
        ]}
      />

      <LumoIntelligenceCard
        contextTitle="Product Scan Decoder"
        insight="Scan an ingredient label or barcode above, and I can help interpret key actives, verification status, or compare two products side-by-side."
        suggestedQuestions={[
          'How do I read the first 5 ingredients on a label?',
          'What does BPOM verification status mean?',
        ]}
      />

      <div className="hub-embedded">
        {activeTab === 'scanner' && <UniversalScannerPage />}
        {activeTab === 'bpom' && <BpomVerificationPage />}
        {activeTab === 'collection' && <CollectionPage />}
      </div>
    </div>
  );
};
