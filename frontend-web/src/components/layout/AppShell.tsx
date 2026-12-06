import React, { Suspense, lazy, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { ToastContainer } from '@/components/ui/ToastContainer';
import { LumiGuideProvider } from '@/components/lumi/LumiGuideContext';
import { LumiTourModal } from '@/components/lumi/LumiTourModal';
import { LumiWelcomeModal } from '@/components/lumi/LumiWelcomeModal';
import { BrandIntroSplash } from '@/components/lumi/BrandIntroSplash';
import { LumiFeatureWelcomeBanner } from '@/components/lumi/LumiFeatureWelcomeBanner';
import { LumiContextualHelp } from '@/components/lumi/LumiContextualHelp';
import { OceanBackground } from '@/components/brand/CuteOrnaments';

const Ocean3DScene = lazy(() =>
  import('@/components/brand/Ocean3DScene').then((m) => ({ default: m.Ocean3DScene })),
);

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isPublicPage = ['/', '/welcome', '/login', '/register', '/little-bubble-break'].includes(
    pathname,
  );
  const hideShellFeatureBanner =
    isPublicPage ||
    ['/skin-profile', '/skin-assessment', '/skin-analysis', '/progress'].includes(pathname);

  return (
    <LumiGuideProvider>
      <div className="relative flex min-h-screen overflow-x-clip bg-transparent text-ink">
        {/* Lazy-loaded Interactive 3D Ocean Jelly Background with static fallback */}
        <Suspense fallback={<OceanBackground />}>
          <Ocean3DScene />
        </Suspense>

        <Sidebar
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />
        <div className="relative z-10 flex min-w-0 flex-1 flex-col">
          <Topbar onOpenMobileMenu={() => setMobileOpen(true)} />
          <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {!hideShellFeatureBanner && <LumiFeatureWelcomeBanner />}
            <div key={pathname} className="sw-page-enter">
              {children}
            </div>
          </main>
          <footer className="border-t border-border bg-surface/75 px-6 py-3 text-xs text-ink-muted backdrop-blur-md">
            <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-1 sm:flex-row">
              <span>SkinWise AI — Evidence-Based Skincare Intelligence Platform</span>
              <span>Non-diagnostic cosmetic analysis · Demo Notice: Use test accounts only; data is user-isolated &amp; deletable.</span>
            </div>
          </footer>
        </div>
        {!isPublicPage && <LumiContextualHelp />}
        {!isPublicPage && <BrandIntroSplash />}
        {!isPublicPage && <LumiWelcomeModal />}
        <LumiTourModal />
        <ToastContainer />
      </div>
    </LumiGuideProvider>
  );
};
