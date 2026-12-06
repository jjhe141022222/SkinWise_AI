import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookOpen, FlaskConical, Microscope } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Tabs } from '@/components/ui/Tabs';
import { LumoIntelligenceCard } from '@/components/lumi/LumoIntelligenceCard';
import { IngredientIntelligencePage } from '@/features/ingredients/IngredientIntelligencePage';
import { FormulaAnalysisPage } from '@/features/formula-analysis/FormulaAnalysisPage';
import { EvidenceCenterPage } from '@/features/evidence/EvidenceCenterPage';

export type IngredientHubTab = 'explorer' | 'formula' | 'evidence';

export const IngredientIntelligenceHubPage: React.FC<{ defaultTab?: IngredientHubTab }> = ({
  defaultTab = 'explorer',
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramTab = searchParams.get('tab') as IngredientHubTab | null;
  const [activeTab, setActiveTab] = useState<IngredientHubTab>(paramTab || defaultTab);

  useEffect(() => {
    if (paramTab && ['explorer', 'formula', 'evidence'].includes(paramTab)) {
      setActiveTab(paramTab);
    } else {
      setActiveTab(defaultTab);
    }
  }, [paramTab, defaultTab]);

  const handleTabChange = (id: string) => {
    const next = id as IngredientHubTab;
    setActiveTab(next);
    setSearchParams({ tab: next }, { replace: true });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ingredient Intelligence"
        description="Explore verified ingredient monographs, analyze full INCI formula compatibility, and inspect scientific evidence summaries."
        badge="03 · CORE FEATURE"
        breadcrumbs={[{ label: 'Core Features' }, { label: 'Ingredient Intelligence' }]}
      />

      <Tabs
        activeTab={activeTab}
        onChange={handleTabChange}
        tabs={[
          { id: 'explorer', label: 'Ingredient Explorer', icon: <Microscope className="h-3.5 w-3.5" /> },
          { id: 'formula', label: 'Formula & Compatibility', icon: <FlaskConical className="h-3.5 w-3.5" /> },
          { id: 'evidence', label: 'Scientific Evidence Center', icon: <BookOpen className="h-3.5 w-3.5" /> },
        ]}
      />

      <LumoIntelligenceCard
        contextTitle="Ingredient Interpreter"
        insight="Curious what an active actually does or whether it suits sensitive skin? Use Ingredient Detective in Lumo's Lab or ask a quick question."
        suggestedQuestions={[
          'What is the difference between AHA and BHA?',
          'How does Niacinamide support the skin barrier?',
        ]}
      />

      <div className="hub-embedded">
        {activeTab === 'explorer' && <IngredientIntelligencePage />}
        {activeTab === 'formula' && <FormulaAnalysisPage />}
        {activeTab === 'evidence' && <EvidenceCenterPage />}
      </div>
    </div>
  );
};
