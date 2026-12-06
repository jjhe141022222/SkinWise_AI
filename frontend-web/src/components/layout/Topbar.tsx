import React, { useEffect, useState } from 'react';
import { LogOut, Menu, Monitor, Moon, Music, Sparkles, Sun, UserCheck, Volume2, VolumeX } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { authService } from '@/services/auth-service';
import { useAppState } from '@/store/useAppState';
import { NAV_LABELS, UI_COPY } from '@/i18n/translations';
import { useLumiGuide } from '@/components/lumi/useLumiGuide';
import { Modal } from '@/components/ui/Modal';
import { NAV_ITEMS } from './navigation';

export const Topbar: React.FC<{ onOpenMobileMenu: () => void }> = ({ onOpenMobileMenu }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const {
    profile,
    theme,
    themePreference,
    toggleTheme,
    language,
    setLanguage,
    authUser,
    authInitializing,
    loginSession,
    registerAndLoginSession,
    logoutSession,
    pushToast,
  } = useAppState();
  const isLight = theme === 'light';
  const copy = UI_COPY[language];
  const navLabels = NAV_LABELS[language];
  const { openTour, soundEnabled, toggleSound, musicEnabled, toggleMusic, musicError, clearMusicError } = useLumiGuide();

  React.useEffect(() => {
    if (musicError) {
      pushToast(`Audio notice: ${musicError}`, 'warning');
      clearMusicError();
    }
  }, [musicError, clearMusicError, pushToast]);
  const activeNav =
    NAV_ITEMS.find((i) => i.matchPaths.some((p) => pathname.startsWith(p))) || NAV_ITEMS[0];

  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  useEffect(() => {
    const onOpenAuth = (event: Event) => {
      const detail = (event as CustomEvent<{ mode?: 'login' | 'register' | 'forgot' }>).detail;
      setAuthMode(detail?.mode || 'login');
      setAuthError(null);
      setResetNotice(null);
      setAuthOpen(true);
    };
    window.addEventListener('skinwise:open-auth', onOpenAuth);
    return () => window.removeEventListener('skinwise:open-auth', onOpenAuth);
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError(null);
    setResetNotice(null);
    try {
      if (authMode === 'forgot') {
        const res = await authService.requestPasswordReset(email.trim());
        setResetNotice(res.message);
        return;
      }
      const me =
        authMode === 'register'
          ? await registerAndLoginSession(email.trim(), password, fullName.trim())
          : await loginSession(email.trim(), password);
      setAuthOpen(false);
      setPassword('');
      pushToast(`Signed in as ${me.email}`, 'success');
      if (['/', '/welcome', '/login', '/register', '/little-bubble-break'].includes(pathname)) {
        navigate('/overview');
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await logoutSession();
    pushToast('Signed out.', 'info');
    navigate('/');
  };

  return (
    <>
      <header
        className={`sticky top-2 z-30 mx-2 mt-2 flex h-16 items-center justify-between gap-3 rounded-full border px-4 backdrop-blur-xl transition-colors sm:mx-4 sm:px-6 ${
          isLight
            ? 'border-[#A5A9F5]/45 bg-gradient-to-r from-white/92 via-[#DDF5FF]/88 to-[#E8EEFF]/92 text-[#17234F] shadow-[0_10px_30px_rgba(83,105,217,0.14),inset_0_1px_0_rgba(255,255,255,0.95)]'
            : 'border-[#63D6CE]/45 bg-gradient-to-r from-[#17234F]/92 via-[#202A65]/92 to-[#303E91]/90 text-white shadow-[0_10px_30px_rgba(23,35,79,0.40),inset_0_1px_0_rgba(221,245,255,0.15)]'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className={`rounded-md border p-1.5 lg:hidden ${
              isLight
                ? 'border-[#8D96F5]/40 bg-[#EAF7FF] text-[#17234F] hover:bg-[#5369D9] hover:text-white'
                : 'border-[#63D6CE]/40 bg-[#303E91]/80 text-white hover:bg-[#5369D9]'
            }`}
          >
            <Menu className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <div className={`truncate text-sm font-semibold ${isLight ? 'text-[#17234F]' : 'text-white'}`}>
              {navLabels[activeNav.id] || activeNav.label}
            </div>
            <div className={`hidden truncate text-[11px] sm:block ${isLight ? 'text-[#52618E]' : 'text-[#DDF5FF]'}`}>
              {copy.tagline}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openTour(0)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold shadow-xs transition-all active:scale-[0.97] ${
              isLight
                ? 'border-[#8D96F5]/45 bg-[#E9EAFF] text-[#3B4FC4] hover:border-[#5369D9] hover:bg-gradient-to-r hover:from-[#5369D9] hover:to-[#48CFC7] hover:text-white'
                : 'border-[#63D6CE]/70 bg-[#303E91]/90 text-[#BFF7E6] hover:border-[#63D6CE] hover:bg-gradient-to-r hover:from-[#5369D9] hover:to-[#35BDB5] hover:text-white'
            }`}
          >
            <Sparkles className={`h-3.5 w-3.5 ${isLight ? 'text-[#5369D9]' : 'text-[#63D6CE]'}`} />
            <span className="hidden sm:inline">{copy.exploreWithLumi}</span>
            <span className="sm:hidden">Lumi</span>
          </button>

          <span
            className={`hidden items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold lg:inline-flex ${
              isLight
                ? 'border-[#48CFC7]/45 bg-[#EAF7FF] text-[#17234F]'
                : 'border-[#A5A9F5]/40 bg-[#17234F]/80 text-[#F2FCFF]'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${isLight ? 'bg-[#27B9B0]' : 'bg-[#63D6CE]'}`} />
            {authUser ? `Signed in · ${authUser.email}` : `Guest Preview · ${profile.skinType}`}
          </span>

          {authInitializing ? (
            <span className="inline-flex items-center gap-1.5 rounded-clinical border border-[#A5A9F5]/40 px-2.5 py-1.5 text-[11px] font-medium opacity-80">
              Memulihkan sesi...
            </span>
          ) : authUser ? (
            <button
              type="button"
              onClick={handleLogout}
              className={`inline-flex items-center gap-1.5 rounded-clinical border px-2.5 py-1.5 text-xs font-semibold ${
                isLight
                  ? 'border-[#8D96F5]/40 bg-[#F8FBFF] text-[#17234F] hover:bg-[#5369D9] hover:text-white'
                  : 'border-[#63D6CE]/50 bg-[#303E91]/80 text-white hover:bg-[#5369D9]'
              }`}
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{copy.signOut}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-clinical border border-[#63D6CE]/70 bg-gradient-to-r from-[#5369D9] to-[#35BDB5] px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:brightness-110 active:scale-[0.97]"
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>{copy.signIn}</span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleMusic}
            aria-pressed={musicEnabled}
            aria-label={musicEnabled ? 'Pause Ocean Jelly ambient music' : 'Play Ocean Jelly ambient music'}
            title={musicEnabled ? 'Ambient Music: ON (Click to Pause)' : 'Ambient Music: OFF (Click to Play)'}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium transition-all active:scale-[0.97] ${
              isLight
                ? musicEnabled
                  ? 'border-[#27B9B0] bg-[#EAF7FF] text-[#157A75] shadow-xs'
                  : 'border-[#8D96F5]/35 bg-[#FFFFFF] text-[#35416B] hover:border-[#5369D9] hover:text-[#17234F]'
                : musicEnabled
                  ? 'border-[#63D6CE] bg-[#303E91] text-[#BFF7E6] shadow-xs'
                  : 'border-[#A5A9F5]/45 bg-[#17234F]/85 text-[#CBE8F5] hover:border-[#63D6CE] hover:text-white'
            }`}
          >
            <Music
              className={`h-3.5 w-3.5 ${
                isLight
                  ? musicEnabled
                    ? 'text-[#27B9B0]'
                    : 'text-[#8D96F5]'
                  : musicEnabled
                    ? 'text-[#63D6CE]'
                    : 'text-[#D8B4F8]'
              }`}
            />
            <span className="hidden xl:inline">{musicEnabled ? 'Music On' : 'Music'}</span>
          </button>

          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute Ocean Jelly sound effects' : 'Enable Ocean Jelly sound effects'}
            title={soundEnabled ? 'Sound Effects: ON (Click to Mute)' : 'Sound Effects: OFF (Click to Enable)'}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium transition-colors active:scale-[0.97] ${
              isLight
                ? 'border-[#8D96F5]/35 bg-[#FFFFFF] text-[#35416B] hover:border-[#5369D9] hover:text-[#17234F]'
                : 'border-[#A5A9F5]/45 bg-[#17234F]/85 text-[#CBE8F5] hover:border-[#63D6CE] hover:text-white'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className={`h-3.5 w-3.5 ${isLight ? 'text-[#27B9B0]' : 'text-[#63D6CE]'}`} />
            ) : (
              <VolumeX className={`h-3.5 w-3.5 ${isLight ? 'text-[#8D96F5]' : 'text-[#A5A9F5]'}`} />
            )}
            <span className="hidden xl:inline">{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>

          <button
            type="button"
            onClick={() => setLanguage(language === 'id' ? 'en' : 'id')}
            aria-label={`Language: ${language === 'id' ? 'Bahasa Indonesia' : 'English'}. Click to switch`}
            title={language === 'id' ? 'Switch to English 🇬🇧' : 'Ganti ke Bahasa Indonesia 🇮🇩'}
            className={`inline-flex items-center gap-1 rounded-clinical border px-2 py-1.5 text-[11px] font-bold transition-colors active:scale-[0.97] ${
              isLight
                ? 'border-[#8D96F5]/35 bg-[#FFFFFF] text-[#17234F] hover:border-[#5369D9]'
                : 'border-[#A5A9F5]/45 bg-[#17234F]/85 text-[#F2FCFF] hover:border-[#63D6CE]'
            }`}
          >
            <span>{language === 'id' ? '🇮🇩 ID' : '🇬🇧 EN'}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Theme: ${themePreference}. Click to switch`}
            title={`Theme: ${themePreference === 'system' ? 'System Default' : themePreference === 'dark' ? 'Dark Mode' : 'Light Mode'}`}
            className={`inline-flex items-center gap-1.5 rounded-clinical border px-2.5 py-1.5 text-xs font-medium transition-colors active:scale-[0.97] ${
              isLight
                ? 'border-[#8D96F5]/35 bg-[#FFFFFF] text-[#35416B] hover:border-[#5369D9] hover:text-[#17234F]'
                : 'border-[#A5A9F5]/45 bg-[#17234F]/85 text-[#CBE8F5] hover:border-[#63D6CE] hover:text-white'
            }`}
          >
            {themePreference === 'light' ? (
              <Sun className={`h-3.5 w-3.5 ${isLight ? 'text-[#5369D9]' : ''}`} />
            ) : themePreference === 'dark' ? (
              <Moon className="h-3.5 w-3.5" />
            ) : (
              <Monitor className="h-3.5 w-3.5" />
            )}
            <span className="hidden xl:inline capitalize">{themePreference}</span>
          </button>
        </div>
      </header>

      <Modal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        title={
          authMode === 'login'
            ? 'Sign In to SkinWise AI'
            : authMode === 'register'
              ? 'Create SkinWise AI Account'
              : 'Reset Password'
        }
        subtitle="Authenticate to save your Skin Profile, facial analyses, routines, and progress."
      >
        <form onSubmit={handleAuthSubmit} className="space-y-3 text-xs">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setAuthError(null);
                setResetNotice(null);
              }}
              className={`flex-1 rounded-clinical py-1.5 font-semibold ${
                authMode === 'login' ? 'bg-[#5369D9] text-white' : 'border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] text-[var(--sw-text-primary)]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setAuthError(null);
                setResetNotice(null);
              }}
              className={`flex-1 rounded-clinical py-1.5 font-semibold ${
                authMode === 'register' ? 'bg-[#5369D9] text-white' : 'border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] text-[var(--sw-text-primary)]'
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

          {authMode !== 'forgot' && (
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
          )}

          {authMode === 'login' && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('forgot');
                  setAuthError(null);
                  setResetNotice(null);
                }}
                className="text-[11px] font-semibold text-[#5369D9] hover:underline dark:text-[#63D6CE]"
              >
                Forgot Password?
              </button>
            </div>
          )}

          {resetNotice && (
            <div className="rounded-clinical border border-[#63D6CE] bg-[var(--sw-surface-elevated)] p-2.5 text-[var(--sw-text-primary)]">
              {resetNotice}
            </div>
          )}

          {authError && (
            <div className="rounded-clinical border border-[#5369D9] bg-[var(--sw-surface-elevated)] p-2.5 text-[var(--sw-text-primary)]">
              {authError}
            </div>
          )}

          <button
            type="submit"
            disabled={authBusy}
            className="w-full rounded-clinical border border-[#5369D9] bg-[#5369D9] py-2 font-semibold text-white hover:bg-[#5369D9] disabled:bg-[var(--sw-surface)] disabled:text-[var(--sw-text-muted)]"
          >
            {authBusy
              ? 'Authenticating...'
              : authMode === 'login'
                ? 'Sign In'
                : authMode === 'register'
                  ? 'Create Account & Sign In'
                  : 'Send Password Reset Request'}
          </button>
        </form>
      </Modal>
    </>
  );
};
