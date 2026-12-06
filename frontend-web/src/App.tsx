import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppStateProvider } from '@/store/AppStateContext';
import { AppShell } from '@/components/layout/AppShell';
import { LoadingState } from '@/components/ui/LoadingState';
import { readStoredLanguage } from '@/i18n/translations';
import { useAppState } from '@/store/useAppState';

const PublicWelcomePage = lazy(() =>
  import('@/features/welcome/PublicWelcomePage').then((m) => ({ default: m.PublicWelcomePage })),
);
const NotFoundPage = lazy(() =>
  import('@/features/welcome/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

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
const LittleBubbleBreak = lazy(() =>
  import('@/components/lumi/LittleBubbleBreak').then((m) => ({ default: m.LittleBubbleBreak })),
);

const ProtectedRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { authUser, authInitializing, language } = useAppState();
  if (authInitializing) {
    return (
      <LoadingState
        label={
          language === 'id' ? 'Memulihkan sesi SkinWise AI...' : 'Restoring SkinWise AI session...'
        }
      />
    );
  }
  if (!authUser) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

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
              {/* Public Onboarding & Mini-Game Routes (no login required) */}
              <Route path="/" element={<PublicWelcomePage />} />
              <Route path="/welcome" element={<PublicWelcomePage />} />
              <Route path="/login" element={<PublicWelcomePage initialAuthMode="login" />} />
              <Route path="/register" element={<PublicWelcomePage initialAuthMode="register" />} />
              <Route path="/little-bubble-break" element={<LittleBubbleBreak condition="PLAY_BREAK" />} />

              {/* Protected Application Routes */}
              <Route path="/overview" element={<ProtectedRoute><OverviewPage /></ProtectedRoute>} />

              {/* Consolidated 6 Core Feature Hubs */}
              <Route path="/skin-profile" element={<ProtectedRoute><SkinProfileHubPage defaultTab="assessment" /></ProtectedRoute>} />
              <Route path="/product-scanner" element={<ProtectedRoute><ProductScannerHubPage defaultTab="scanner" /></ProtectedRoute>} />
              <Route path="/ingredient-intelligence" element={<ProtectedRoute><IngredientIntelligenceHubPage defaultTab="explorer" /></ProtectedRoute>} />
              <Route path="/smart-recommendations" element={<ProtectedRoute><SmartRecommendationsHubPage defaultTab="recommendations" /></ProtectedRoute>} />
              <Route path="/skincare-routine" element={<ProtectedRoute><SkincareRoutineHubPage /></ProtectedRoute>} />
              <Route path="/lumi-assistant" element={<ProtectedRoute><LumiAssistantHubPage defaultTab="chat" /></ProtectedRoute>} />
              <Route path="/lumo-lab" element={<ProtectedRoute><LumosLabPage /></ProtectedRoute>} />

              {/* Legacy Route Compatibility (preserves all bookmarks & internal links) */}
              <Route path="/skin-assessment" element={<ProtectedRoute><SkinProfileHubPage defaultTab="assessment" /></ProtectedRoute>} />
              <Route path="/skin-analysis" element={<ProtectedRoute><SkinProfileHubPage defaultTab="analysis" /></ProtectedRoute>} />
              <Route path="/progress" element={<ProtectedRoute><SkinProfileHubPage defaultTab="progress" /></ProtectedRoute>} />

              <Route path="/scanner" element={<ProtectedRoute><ProductScannerHubPage defaultTab="scanner" /></ProtectedRoute>} />
              <Route path="/bpom" element={<ProtectedRoute><ProductScannerHubPage defaultTab="bpom" /></ProtectedRoute>} />
              <Route path="/collection" element={<ProtectedRoute><ProductScannerHubPage defaultTab="collection" /></ProtectedRoute>} />

              <Route path="/ingredients" element={<ProtectedRoute><IngredientIntelligenceHubPage defaultTab="explorer" /></ProtectedRoute>} />
              <Route path="/formula-analysis" element={<ProtectedRoute><IngredientIntelligenceHubPage defaultTab="formula" /></ProtectedRoute>} />
              <Route path="/evidence" element={<ProtectedRoute><IngredientIntelligenceHubPage defaultTab="evidence" /></ProtectedRoute>} />

              <Route path="/recommendations" element={<ProtectedRoute><SmartRecommendationsHubPage defaultTab="recommendations" /></ProtectedRoute>} />
              <Route path="/catalog" element={<ProtectedRoute><SmartRecommendationsHubPage defaultTab="catalog" /></ProtectedRoute>} />
              <Route path="/comparison" element={<ProtectedRoute><SmartRecommendationsHubPage defaultTab="comparison" /></ProtectedRoute>} />

              <Route path="/routine-builder" element={<ProtectedRoute><SkincareRoutineHubPage /></ProtectedRoute>} />
              <Route path="/assistant" element={<ProtectedRoute><LumiAssistantHubPage defaultTab="chat" /></ProtectedRoute>} />

              <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </AppShell>
      </BrowserRouter>
    </AppStateProvider>
  );
};

export default App;
