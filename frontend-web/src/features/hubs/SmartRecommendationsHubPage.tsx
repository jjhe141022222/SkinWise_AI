import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Award, GitCompare, Search } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Tabs } from '@/components/ui/Tabs';
import { LumoIntelligenceCard } from '@/components/lumi/LumoIntelligenceCard';
import { RecommendationsPage } from '@/features/recommendations/RecommendationsPage';
import { CatalogPage } from '@/features/catalog/CatalogPage';
import { ProductComparisonPage } from '@/features/comparison/ProductComparisonPage';

export type SmartRecommendationsTab = 'recommendations' | 'catalog' | 'comparison';

export const SmartRecommendationsHubPage: React.FC<{ defaultTab?: SmartRecommendationsTab }> = ({
  defaultTab = 'recommendations',
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramTab = searchParams.get('tab') as SmartRecommendationsTab | null;
  const [activeTab, setActiveTab] = useState<SmartRecommendationsTab>(paramTab || defaultTab);

  useEffect(() => {
    if (paramTab && ['recommendations', 'catalog', 'comparison'].includes(paramTab)) {
      setActiveTab(paramTab);
    } else {
      setActiveTab(defaultTab);
    }
  }, [paramTab, defaultTab]);

  const handleTabChange = (id: string) => {
    const next = id as SmartRecommendationsTab;
    setActiveTab(next);
    setSearchParams({ tab: next }, { replace: true });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Smart Recommendations"
        description="Discover personalized recommendations from the live catalog, browse products by category, and compare formulations side by side."
        badge="04 · CORE FEATURE"
        breadcrumbs={[{ label: 'Core Features' }, { label: 'Smart Recommendations' }]}
      />

      <Tabs
        activeTab={activeTab}
        onChange={handleTabChange}
        tabs={[
          { id: 'recommendations', label: 'AI Recommendations', icon: <Award className="h-3.5 w-3.5" /> },
          { id: 'catalog', label: 'Product Catalog', icon: <Search className="h-3.5 w-3.5" /> },
          { id: 'comparison', label: 'Product Comparison', icon: <GitCompare className="h-3.5 w-3.5" /> },
        ]}
      />

      <LumoIntelligenceCard
        contextTitle="Recommendation Analyst"
        insight="Recommendations are ranked using your Skin Profile, target concerns, and catalog verification completeness. Compare any two formulas in Lumo's Lab."
        suggestedQuestions={[
          'Why do gentle hydrating cleansers score well for barrier repair?',
          'How should I compare two moisturizers?',
        ]}
      />

      <div className="hub-embedded">
        {activeTab === 'recommendations' && <RecommendationsPage />}
        {activeTab === 'catalog' && <CatalogPage />}
        {activeTab === 'comparison' && <ProductComparisonPage />}
      </div>
    </div>
  );
};
