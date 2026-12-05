import React, { useState } from 'react';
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

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const hideShellFeatureBanner = [
    '/skin-profile',
    '/skin-assessment',
    '/skin-analysis',
    '/progress',
  ].includes(pathname);

  return (
    <LumiGuideProvider>
      <div className="flex min-h-screen bg-canvas text-ink">
        <Sidebar
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar onOpenMobileMenu={() => setMobileOpen(true)} />
          <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {!hideShellFeatureBanner && <LumiFeatureWelcomeBanner />}
            {children}
          </main>
          <footer className="border-t border-border bg-surface/60 px-6 py-3 text-xs text-ink-muted">
            <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-1 sm:flex-row">
              <span>SkinWise AI — Evidence-Based Skincare Intelligence Platform</span>
              <span>Non-diagnostic cosmetic analysis · Demo Notice: Use test accounts only; data is user-isolated &amp; deletable.</span>
            </div>
          </footer>
        </div>
        <LumiContextualHelp />
        <BrandIntroSplash />
        <LumiWelcomeModal />
        <LumiTourModal />
        <ToastContainer />
      </div>
    </LumiGuideProvider>
  );
};
