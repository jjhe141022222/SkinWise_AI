import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppStateProvider } from '@/store/AppStateContext';
import { AppShell } from '@/components/layout/AppShell';
import { LoadingState } from '@/components/ui/LoadingState';
import { readStoredLanguage } from '@/i18n/translations';

const OverviewPage = lazy(() =>
  import('@/features/overview/OverviewPage').then((m) => ({ default: m.OverviewPage })),
);
const SettingsPage = lazy(() =>
  import('@/features/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);
const SkinProfileHubPage = lazy(() =>
  import('@/features/hubs/SkinProfileHubPage').then((m) => ({ default: m.SkinProfileHubPage })),
);
const ProductScannerHubPage = lazy(() =>
  import('@/features/hubs/ProductScannerHubPage').then((m) => ({ default: m.ProductScannerHubPage })),
);
const IngredientIntelligenceHubPage = lazy(() =>
  import('@/features/hubs/IngredientIntelligenceHubPage').then((m) => ({
    default: m.IngredientIntelligenceHubPage,
  })),
);
const SmartRecommendationsHubPage = lazy(() =>
  import('@/features/hubs/SmartRecommendationsHubPage').then((m) => ({
    default: m.SmartRecommendationsHubPage,
  })),
);
const SkincareRoutineHubPage = lazy(() =>
  import('@/features/hubs/SkincareRoutineHubPage').then((m) => ({
    default: m.SkincareRoutineHubPage,
  })),
);
const LumiAssistantHubPage = lazy(() =>
  import('@/features/hubs/LumiAssistantHubPage').then((m) => ({ default: m.LumiAssistantHubPage })),
);
const LumosLabPage = lazy(() =>
  import('@/features/lumo-lab/LumosLabPage').then((m) => ({ default: m.LumosLabPage })),
);

export const App: React.FC = () => {
  return (
    <AppStateProvider>
      <BrowserRouter>
        <AppShell>
          <Suspense
            fallback={
              <LoadingState
                label={
                  readStoredLanguage() === 'id'
                    ? 'Memuat halaman SkinWise AI...'
                    : 'Loading SkinWise AI...'
                }
              />
            }
          >
            <Routes>
              <Route path="/" element={<Navigate to="/overview" replace />} />
              <Route path="/overview" element={<OverviewPage />} />

              {/* Consolidated 6 Core Feature Hubs */}
              <Route path="/skin-profile" element={<SkinProfileHubPage defaultTab="assessment" />} />
              <Route path="/product-scanner" element={<ProductScannerHubPage defaultTab="scanner" />} />
              <Route path="/ingredient-intelligence" element={<IngredientIntelligenceHubPage defaultTab="explorer" />} />
              <Route path="/smart-recommendations" element={<SmartRecommendationsHubPage defaultTab="recommendations" />} />
              <Route path="/skincare-routine" element={<SkincareRoutineHubPage />} />
              <Route path="/lumi-assistant" element={<LumiAssistantHubPage defaultTab="chat" />} />
              <Route path="/lumo-lab" element={<LumosLabPage />} />

              {/* Legacy Route Compatibility (preserves all bookmarks & internal links) */}
              <Route path="/skin-assessment" element={<SkinProfileHubPage defaultTab="assessment" />} />
              <Route path="/skin-analysis" element={<SkinProfileHubPage defaultTab="analysis" />} />
              <Route path="/progress" element={<SkinProfileHubPage defaultTab="progress" />} />

              <Route path="/scanner" element={<ProductScannerHubPage defaultTab="scanner" />} />
              <Route path="/bpom" element={<ProductScannerHubPage defaultTab="bpom" />} />
              <Route path="/collection" element={<ProductScannerHubPage defaultTab="collection" />} />

              <Route path="/ingredients" element={<IngredientIntelligenceHubPage defaultTab="explorer" />} />
              <Route path="/formula-analysis" element={<IngredientIntelligenceHubPage defaultTab="formula" />} />
              <Route path="/evidence" element={<IngredientIntelligenceHubPage defaultTab="evidence" />} />

              <Route path="/recommendations" element={<SmartRecommendationsHubPage defaultTab="recommendations" />} />
              <Route path="/catalog" element={<SmartRecommendationsHubPage defaultTab="catalog" />} />
              <Route path="/comparison" element={<SmartRecommendationsHubPage defaultTab="comparison" />} />

              <Route path="/routine-builder" element={<SkincareRoutineHubPage />} />
              <Route path="/assistant" element={<LumiAssistantHubPage defaultTab="chat" />} />

              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/overview" replace />} />
            </Routes>
          </Suspense>
        </AppShell>
      </BrowserRouter>
    </AppStateProvider>
  );
};

export default App;
