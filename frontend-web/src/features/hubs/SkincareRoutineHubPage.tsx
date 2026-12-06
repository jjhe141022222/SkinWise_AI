import React from 'react';
import { RoutineBuilderPage } from '@/features/routine-builder/RoutineBuilderPage';
import { LumoIntelligenceCard } from '@/components/lumi/LumoIntelligenceCard';

export const SkincareRoutineHubPage: React.FC = () => {
  return (
    <div className="space-y-4">
      <LumoIntelligenceCard
        contextTitle="Routine Ordering Insights"
        insight="Keep routines simple: cleanse, treat, moisturize, and finish AM with SPF. Run a read-only routine check anytime in Lumo's Lab."
        suggestedQuestions={[
          'Should I apply serum before or after moisturizer?',
          'Can I use BHA and retinol on the same night?',
        ]}
      />
      <RoutineBuilderPage />
    </div>
  );
};
