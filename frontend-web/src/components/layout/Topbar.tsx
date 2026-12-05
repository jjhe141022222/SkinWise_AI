import React, { useState } from 'react';
import { LogOut, Menu, Moon, Sun, UserCheck } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAppState } from '@/store/useAppState';
import { Modal } from '@/components/ui/Modal';
import { authService, type AuthUserDto } from '@/services/auth-service';
import { NAV_ITEMS } from './navigation';

export const Topbar: React.FC<{ onOpenMobileMenu: () => void }> = ({ onOpenMobileMenu }) => {
  const { pathname } = useLocation();
  const { profile, theme, toggleTheme, pushToast } = useAppState();
  const activeNav = NAV_ITEMS.find((i) => pathname.startsWith(i.path)) || NAV_ITEMS[0];

  const [authUser, setAuthUser] = useState<AuthUserDto | null>(null);
  const [refreshToken, setRefreshToken] = useState<string>('');
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError(null);
    try {
      if (authMode === 'register') {
        await authService.register(email.trim(), password, fullName.trim());
      }
      const tokens = await authService.login(email.trim(), password);
      setRefreshToken(tokens.refresh_token);
      const me = await authService.me();
      setAuthUser(me);
      setAuthOpen(false);
      setPassword('');
      pushToast(`Signed in as ${me.email}`, 'success');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    if (refreshToken) {
      await authService.logout(refreshToken).catch(() => {});
    }
    setRefreshToken('');
    setAuthUser(null);
    pushToast('Signed out.', 'info');
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-surface/95 px-4 backdrop-blur-sm sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="rounded-md border border-border p-1.5 text-ink hover:bg-beige/60 lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-ink">{activeNav.label}</div>
            <div className="hidden truncate text-[11px] text-ink-muted sm:block">
              Understand Your Skincare Before You Apply.
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-md border border-sage/30 bg-beige/70 px-2.5 py-1 text-[11px] font-semibold text-forest md:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-forest" />
            {authUser ? `SIGNED IN · ${authUser.email}` : `DEMO FALLBACK · ${profile.skinType}`}
          </span>

          {authUser ? (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-clinical border border-border bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-beige/60"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-clinical bg-forest px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest-deep"
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="rounded-clinical border border-border bg-surface p-2 text-ink-muted hover:bg-beige/60 hover:text-ink"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </div>
      </header>

      <Modal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        title={authMode === 'login' ? 'Sign In to SkinWise AI' : 'Create SkinWise AI Account'}
        subtitle="Authenticate to save your Skin Profile, facial analyses, routines, and progress."
      >
        <form onSubmit={handleAuthSubmit} className="space-y-3 text-xs">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setAuthMode('login')}
              className={`flex-1 rounded-clinical py-1.5 font-semibold ${
                authMode === 'login' ? 'bg-forest text-white' : 'border border-border bg-surface text-ink'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('register')}
              className={`flex-1 rounded-clinical py-1.5 font-semibold ${
                authMode === 'register' ? 'bg-forest text-white' : 'border border-border bg-surface text-ink'
              }`}
            >
              Register
            </button>
          </div>

          {authMode === 'register' && (
            <label className="block space-y-1">
              <span className="font-semibold text-ink">Full Name</span>
              <input
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-clinical border border-border bg-surface px-3 py-2 text-ink"
              />
            </label>
          )}

          <label className="block space-y-1">
            <span className="font-semibold text-ink">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-clinical border border-border bg-surface px-3 py-2 text-ink"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-semibold text-ink">Password</span>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-clinical border border-border bg-surface px-3 py-2 text-ink"
            />
          </label>

          {authError && (
            <div className="rounded-clinical border border-rose-200 bg-rose-50 p-2.5 text-rose-900">
              {authError}
            </div>
          )}

          <button
            type="submit"
            disabled={authBusy}
            className="w-full rounded-clinical bg-forest py-2 font-semibold text-white hover:bg-forest-deep disabled:opacity-50"
          >
            {authBusy ? 'Authenticating...' : authMode === 'login' ? 'Sign In' : 'Create Account & Sign In'}
          </button>
        </form>
      </Modal>
    </>
  );
};
