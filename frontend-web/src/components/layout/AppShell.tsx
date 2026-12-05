import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { ToastContainer } from '@/components/ui/ToastContainer';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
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
          {children}
        </main>
        <footer className="border-t border-border bg-surface/60 px-6 py-3 text-xs text-ink-muted">
          <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-1 sm:flex-row">
            <span>SkinWise AI — Evidence-Based Skincare Intelligence Platform</span>
            <span>Non-diagnostic cosmetic & formulation analysis. Phase 1 UI Foundation.</span>
          </div>
        </footer>
      </div>
      <ToastContainer />
    </div>
  );
};
