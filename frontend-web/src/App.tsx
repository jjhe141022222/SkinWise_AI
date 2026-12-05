import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppStateProvider } from '@/store/AppStateContext';
import { AppShell } from '@/components/layout/AppShell';
import { OverviewPage } from '@/features/overview/OverviewPage';
import { CatalogPage } from '@/features/catalog/CatalogPage';
import { SkinAssessmentPage } from '@/features/skin-assessment/SkinAssessmentPage';
import { SkinAnalysisPage } from '@/features/skin-analysis/SkinAnalysisPage';
import { UniversalScannerPage } from '@/features/scanner/UniversalScannerPage';
import { BpomVerificationPage } from '@/features/bpom/BpomVerificationPage';
import { IngredientIntelligencePage } from '@/features/ingredients/IngredientIntelligencePage';
import { FormulaAnalysisPage } from '@/features/formula-analysis/FormulaAnalysisPage';
import { ProductComparisonPage } from '@/features/comparison/ProductComparisonPage';
import { RecommendationsPage } from '@/features/recommendations/RecommendationsPage';
import { RoutineBuilderPage } from '@/features/routine-builder/RoutineBuilderPage';
import { AssistantPage } from '@/features/assistant/AssistantPage';
import { CollectionPage } from '@/features/collection/CollectionPage';
import { SkinProgressPage } from '@/features/progress/SkinProgressPage';
import { EvidenceCenterPage } from '@/features/evidence/EvidenceCenterPage';
import { SettingsPage } from '@/features/settings/SettingsPage';

export const App: React.FC = () => {
  return (
    <AppStateProvider>
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<Navigate to="/overview" replace />} />
            <Route path="/overview" element={<OverviewPage />} />
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/skin-assessment" element={<SkinAssessmentPage />} />
            <Route path="/skin-analysis" element={<SkinAnalysisPage />} />
            <Route path="/scanner" element={<UniversalScannerPage />} />
            <Route path="/bpom" element={<BpomVerificationPage />} />
            <Route path="/ingredients" element={<IngredientIntelligencePage />} />
            <Route path="/formula-analysis" element={<FormulaAnalysisPage />} />
            <Route path="/comparison" element={<ProductComparisonPage />} />
            <Route path="/recommendations" element={<RecommendationsPage />} />
            <Route path="/routine-builder" element={<RoutineBuilderPage />} />
            <Route path="/assistant" element={<AssistantPage />} />
            <Route path="/collection" element={<CollectionPage />} />
            <Route path="/progress" element={<SkinProgressPage />} />
            <Route path="/evidence" element={<EvidenceCenterPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/overview" replace />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </AppStateProvider>
  );
};

export default App;
