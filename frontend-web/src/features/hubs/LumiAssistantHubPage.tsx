import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bot, Compass, Sparkles } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Tabs } from '@/components/ui/Tabs';
import { AssistantPage } from '@/features/assistant/AssistantPage';
import { LumiBeautyQuestMap } from '@/components/lumi/LumiBeautyQuestMap';
import { useLumiGuide } from '@/components/lumi/useLumiGuide';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Buttons';

export type LumiAssistantTab = 'chat' | 'quest' | 'guide';

export const LumiAssistantHubPage: React.FC<{ defaultTab?: LumiAssistantTab }> = ({
  defaultTab = 'chat',
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { openTour, openWelcome } = useLumiGuide();
  const paramTab = searchParams.get('tab') as LumiAssistantTab | null;
  const [activeTab, setActiveTab] = useState<LumiAssistantTab>(paramTab || defaultTab);

  useEffect(() => {
    if (paramTab && ['chat', 'quest', 'guide'].includes(paramTab)) {
      setActiveTab(paramTab);
    } else {
      setActiveTab(defaultTab);
    }
  }, [paramTab, defaultTab]);

  const handleTabChange = (id: string) => {
    const next = id as LumiAssistantTab;
    setActiveTab(next);
    setSearchParams({ tab: next }, { replace: true });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lumi AI Assistant"
        description="Your centralized skincare companion: chat with context-aware AI, explore Lumi's 6-mission Beauty Quest, and replay interactive feature guides."
        badge="06 · CORE FEATURE"
        breadcrumbs={[{ label: 'Core Features' }, { label: 'Lumi AI Assistant' }]}
      />

      <Tabs
        activeTab={activeTab}
        onChange={handleTabChange}
        tabs={[
          { id: 'chat', label: 'AI Skincare Chat', icon: <Bot className="h-3.5 w-3.5" /> },
          { id: 'quest', label: "Lumi's Beauty Quest", icon: <Compass className="h-3.5 w-3.5" /> },
          { id: 'guide', label: 'Feature Guide & Help', icon: <Sparkles className="h-3.5 w-3.5" /> },
        ]}
      />

      {activeTab === 'chat' && (
        <div className="hub-embedded">
          <AssistantPage />
        </div>
      )}

      {activeTab === 'quest' && <LumiBeautyQuestMap />}

      {activeTab === 'guide' && (
        <div className="clinical-card p-6 space-y-4">
          <h2 className="text-base font-bold text-[var(--sw-text-primary)]">Interactive Onboarding &amp; Navigation Help</h2>
          <p className="max-w-2xl text-xs leading-relaxed text-[var(--sw-text-secondary)]">
            Gunakan Tur 6 Fitur Utama untuk mengenal setiap bagian SkinWise AI dalam bahasa
            Indonesia yang ramah, atau putar ulang sambutan awal Lumi kapan saja.
          </p>
          <div className="flex flex-wrap gap-3">
            <PrimaryButton type="button" onClick={() => openTour(0)}>
              <Sparkles className="h-4 w-4" />
              <span>Open 6-Feature Guided Tour</span>
            </PrimaryButton>
            <SecondaryButton type="button" onClick={openWelcome}>
              <span>Replay Welcome Greeting</span>
            </SecondaryButton>
          </div>
        </div>
      )}
    </div>
  );
};
