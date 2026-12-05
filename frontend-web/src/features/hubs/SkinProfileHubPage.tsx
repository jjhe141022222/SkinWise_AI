import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Activity, Camera, ScanFace } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Tabs } from '@/components/ui/Tabs';
import { LumiFeatureWelcomeBanner } from '@/components/lumi/LumiFeatureWelcomeBanner';
import { SkinAssessmentPage } from '@/features/skin-assessment/SkinAssessmentPage';
import { SkinAnalysisPage } from '@/features/skin-analysis/SkinAnalysisPage';
import { SkinProgressPage } from '@/features/progress/SkinProgressPage';
import type { SkinProfileTab } from './skinProfileGuidance';

export type { SkinProfileTab };

export const SkinProfileHubPage: React.FC<{ defaultTab?: SkinProfileTab }> = ({
  defaultTab = 'assessment',
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramTab = searchParams.get('tab') as SkinProfileTab | null;
  const [activeTab, setActiveTab] = useState<SkinProfileTab>(paramTab || defaultTab);

  useEffect(() => {
    if (paramTab && ['assessment', 'analysis', 'progress'].includes(paramTab)) {
      setActiveTab(paramTab);
    } else {
      setActiveTab(defaultTab);
    }
  }, [paramTab, defaultTab]);

  const handleTabChange = (id: string) => {
    const next = id as SkinProfileTab;
    setActiveTab(next);
    setSearchParams({ tab: next }, { replace: true });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skin Profile"
        description="Understand and monitor your skin through structured assessments, visual facial analysis (non-diagnostic), and longitudinal progress logs."
        badge="01 · CORE FEATURE"
        breadcrumbs={[{ label: 'Core Features' }, { label: 'Skin Profile' }]}
      />

      <LumiFeatureWelcomeBanner alwaysShow />

      <Tabs
        activeTab={activeTab}
        onChange={handleTabChange}
        tabs={[
          { id: 'assessment', label: 'Skin Assessment', icon: <ScanFace className="h-3.5 w-3.5" /> },
          { id: 'analysis', label: 'Facial Skin Analysis', icon: <Camera className="h-3.5 w-3.5" /> },
          { id: 'progress', label: 'Skin Progress & Journal', icon: <Activity className="h-3.5 w-3.5" /> },
        ]}
      />

      <div className="hub-embedded">
        {activeTab === 'assessment' && <SkinAssessmentPage />}
        {activeTab === 'analysis' && <SkinAnalysisPage />}
        {activeTab === 'progress' && <SkinProgressPage />}
      </div>
    </div>
  );
};
