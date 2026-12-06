import React, { useState } from 'react';
import { Lock, Music, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { useAppState } from '@/store/useAppState';
import { useLumiGuide } from '@/components/lumi/useLumiGuide';
import { LUMI_FEATURE_GUIDES } from '@/data/lumiFeatureGuides';
import type { SkinProfile } from '@/types';

export const SettingsPage: React.FC = () => {
  const { profile, updateProfile, themePreference, setThemePreference, language, setLanguage, pushToast } = useAppState();
  const {
    exploredRoutes,
    soundEnabled,
    musicEnabled,
    musicVolume,
    sfxVolume,
    showLumiGreeting,
    showDecorations,
    reduceAnimations,
    preferredCompanion,
    toggleSound,
    toggleMusic,
    setMusicVolume,
    setSfxVolume,
    toggleLumiGreeting,
    toggleDecorations,
    toggleReduceAnimations,
    setPreferredCompanion,
    openSplash,
    openTour,
    resetQuest,
  } = useLumiGuide();
  const [skinType, setSkinType] = useState<SkinProfile['skinType']>(profile.skinType);
  const [sensitivityLevel, setSensitivityLevel] = useState<SkinProfile['sensitivityLevel']>(
    profile.sensitivityLevel
  );
  const [cameraAutoStop, setCameraAutoStop] = useState(true);
  const [privateImageOnly, setPrivateImageOnly] = useState(true);
  const [expiryReminders, setExpiryReminders] = useState(true);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ skinType, sensitivityLevel });
    pushToast('Skin preferences updated for current session.', 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & Privacy Controls"
        description="Configure skin profile preferences, camera & facial image privacy, appearance theme, and server-side integration status."
        breadcrumbs={[{ label: 'Intelligence & Vault' }, { label: 'Settings' }]}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form onSubmit={handleSaveProfile} className="clinical-card p-5 space-y-4">
          <h2 className="text-sm font-bold text-ink">User Skin Profile Preferences (DEMO)</h2>
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-ink">Primary Skin Type</span>
            <select
              value={skinType}
              onChange={(e) => setSkinType(e.target.value as SkinProfile['skinType'])}
              className="w-full rounded-clinical border border-border bg-surface px-3 py-2 text-sm"
            >
              <option value="Oily">Oily</option>
              <option value="Dry">Dry</option>
              <option value="Combination">Combination</option>
              <option value="Sensitive">Sensitive</option>
              <option value="Normal">Normal</option>
            </select>
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-ink">Sensitivity Level</span>
            <select
              value={sensitivityLevel}
              onChange={(e) =>
                setSensitivityLevel(e.target.value as SkinProfile['sensitivityLevel'])
              }
              className="w-full rounded-clinical border border-border bg-surface px-3 py-2 text-sm"
            >
              <option value="Low">Low</option>
              <option value="Moderate">Moderate</option>
              <option value="High">High</option>
            </select>
          </label>
          <button
            type="submit"
            className="rounded-clinical bg-[#5369D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#35BDB5]"
          >
            Save Skin Preferences
          </button>
        </form>

        <section className="clinical-card p-5 space-y-4">
          <h2 className="text-sm font-bold text-ink">Privacy, Camera &amp; Appearance</h2>
          <label className="flex items-center justify-between text-xs">
            <span>Auto-stop camera stream when leaving scanner</span>
            <input
              type="checkbox"
              checked={cameraAutoStop}
              onChange={(e) => setCameraAutoStop(e.target.checked)}
              className="h-4 w-4 accent-forest"
            />
          </label>
          <label className="flex items-center justify-between text-xs">
            <span>Keep facial assessment images private (non-public)</span>
            <input
              type="checkbox"
              checked={privateImageOnly}
              onChange={(e) => setPrivateImageOnly(e.target.checked)}
              className="h-4 w-4 accent-forest"
            />
          </label>
          <label className="flex items-center justify-between text-xs">
            <span>PAO &amp; expiry reminder alerts</span>
            <input
              type="checkbox"
              checked={expiryReminders}
              onChange={(e) => setExpiryReminders(e.target.checked)}
              className="h-4 w-4 accent-forest"
            />
          </label>

          <div className="space-y-2 border-t border-border pt-3 text-xs">
            <div className="font-semibold text-ink">Appearance Theme</div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'dark', label: 'Dark Mode' },
                  { id: 'light', label: 'Light Mode' },
                  { id: 'system', label: 'System Default' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={themePreference === opt.id}
                  onClick={() => setThemePreference(opt.id)}
                  className={`px-3 py-1.5 text-xs font-semibold ${
                    themePreference === opt.id ? 'sw-option-pill-active' : 'sw-option-pill'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="clinical-card p-5 space-y-4 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-ink">
              <Sparkles className="h-4 w-4 text-[var(--sw-text-accent)]" />
              <span>Lumi&apos;s Beauty Quest &amp; Onboarding</span>
            </div>
            <span className="rounded-full border border-[var(--sw-border-accent)] bg-[var(--sw-surface-elevated)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--sw-text-accent)]">
              {LUMI_FEATURE_GUIDES.filter((g) => g.matchPaths.some((p) => exploredRoutes.includes(p))).length} / {LUMI_FEATURE_GUIDES.length} Missions Explored
            </span>
          </div>

          <p className="text-xs text-ink-muted">
            Putar ulang sambutan Lumi, jelajahi panduan 15 fitur, atau atur efek suara lembut (nonaktif
            secara default). Progres tur disimpan sebagai preferensi UI lokal tanpa kredensial.
          </p>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            <label className="flex items-center justify-between rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/60 px-3 py-2">
              <span className="text-[var(--sw-text-secondary)]">Lumi Greeting</span>
              <input
                type="checkbox"
                checked={showLumiGreeting}
                onChange={toggleLumiGreeting}
                className="h-4 w-4 accent-[#5369D9]"
              />
            </label>
            <label className="flex items-center justify-between rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/60 px-3 py-2">
              <span className="text-[var(--sw-text-secondary)]">Ornaments</span>
              <input
                type="checkbox"
                checked={showDecorations}
                onChange={toggleDecorations}
                className="h-4 w-4 accent-[#5369D9]"
              />
            </label>
            <label className="flex items-center justify-between rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/60 px-3 py-2">
              <span className="text-[var(--sw-text-secondary)]">Reduced Motion</span>
              <input
                type="checkbox"
                checked={reduceAnimations}
                onChange={toggleReduceAnimations}
                className="h-4 w-4 accent-[#5369D9]"
              />
            </label>
            <label className="flex items-center justify-between rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/60 px-3 py-2">
              <span className="text-[var(--sw-text-secondary)]">SFX (Default OFF)</span>
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={toggleSound}
                className="h-4 w-4 accent-[#5369D9]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
            <div className="flex flex-col gap-2 rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/60 p-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--sw-text-primary)]">
                  <Music className="h-3.5 w-3.5 text-[#63D6CE]" />
                  <span>Fantasy Soundtrack ({musicEnabled ? 'ON' : 'OFF'})</span>
                </span>
                <button
                  type="button"
                  onClick={toggleMusic}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    musicEnabled ? 'bg-[#5369D9] text-white' : 'border border-[var(--sw-border)] text-[var(--sw-text-muted)]'
                  }`}
                >
                  {musicEnabled ? 'Pause' : 'Play'}
                </button>
              </div>
              <label className="flex items-center gap-2 text-[var(--sw-text-secondary)]">
                <span className="w-20 shrink-0">Music Vol</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(musicVolume * 100)}
                  onChange={(e) => setMusicVolume(Number(e.target.value) / 100)}
                  aria-label="Music volume"
                  className="w-full accent-[#63D6CE]"
                />
                <span className="w-8 text-right font-mono">{Math.round(musicVolume * 100)}%</span>
              </label>
            </div>

            <div className="flex flex-col gap-2 rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/60 p-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--sw-text-primary)]">
                  <Volume2 className="h-3.5 w-3.5 text-[#D8B4F8]" />
                  <span>Sound Effects ({soundEnabled ? 'ON' : 'OFF'})</span>
                </span>
              </div>
              <label className="flex items-center gap-2 text-[var(--sw-text-secondary)]">
                <span className="w-20 shrink-0">SFX Vol</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(sfxVolume * 100)}
                  onChange={(e) => setSfxVolume(Number(e.target.value) / 100)}
                  aria-label="Sound effects volume"
                  className="w-full accent-[#5369D9]"
                />
                <span className="w-8 text-right font-mono">{Math.round(sfxVolume * 100)}%</span>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/60 p-3 text-xs">
            <div>
              <div className="font-semibold text-[var(--sw-text-primary)]">Preferred AI Companion</div>
              <div className="text-[11px] text-[var(--sw-text-secondary)]">
                Choose Lumi (warm &amp; encouraging) or Lumo (calm &amp; practical). Both still appear together in key moments.
              </div>
            </div>
            <div className="inline-flex rounded-full border border-[var(--sw-border-accent)] bg-[var(--sw-surface)] p-0.5">
              {(['lumi', 'lumo'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setPreferredCompanion(c)}
                  className={`rounded-full px-3.5 py-1 text-xs font-bold capitalize transition-colors ${
                    preferredCompanion === c
                      ? 'bg-[#5369D9] text-white'
                      : 'text-[var(--sw-text-secondary)] hover:text-[var(--sw-text-primary)]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/60 p-3 text-xs">
            <div>
              <div className="font-semibold text-[var(--sw-text-primary)]">
                {language === 'id' ? 'Bahasa Aplikasi' : 'Application Language'}
              </div>
              <div className="text-[11px] text-[var(--sw-text-secondary)]">
                {language === 'id'
                  ? 'Ubah bahasa antarmuka dan hasil pemindaian kapan saja.'
                  : 'Switch interface and scan result language anytime (INCI names stay original).'}
              </div>
            </div>
            <div className="inline-flex rounded-full border border-[var(--sw-border-accent)] bg-[var(--sw-surface)] p-0.5">
              <button
                type="button"
                onClick={() => setLanguage('id')}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                  language === 'id'
                    ? 'bg-[#5369D9] text-white'
                    : 'text-[var(--sw-text-secondary)] hover:text-[var(--sw-text-primary)]'
                }`}
              >
                🇮🇩 Indonesia
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                  language === 'en'
                    ? 'bg-[#5369D9] text-white'
                    : 'text-[var(--sw-text-secondary)] hover:text-[var(--sw-text-primary)]'
                }`}
              >
                🇬🇧 English
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={openSplash}
              className="inline-flex items-center gap-1.5 rounded-clinical border border-[#5369D9] bg-[#5369D9] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#5369D9]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Replay Brand Intro &amp; Lumi</span>
            </button>
            <button
              type="button"
              onClick={() => openTour(0)}
              className="inline-flex items-center gap-1.5 rounded-clinical border border-[var(--sw-border-accent)] bg-[var(--sw-surface-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--sw-text-primary)] hover:bg-[var(--sw-surface-active)]"
            >
              <span>Open 6-Feature Guide</span>
            </button>
            <button
              type="button"
              onClick={toggleSound}
              className="inline-flex items-center gap-1.5 rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--sw-text-secondary)] hover:border-[var(--sw-border-accent)] hover:text-[var(--sw-text-primary)]"
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[var(--sw-text-accent)]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[var(--sw-text-muted)]" />
              )}
              <span>Quest Sound: {soundEnabled ? 'ON' : 'OFF'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                resetQuest();
                pushToast("Lumi's Beauty Quest progress reset.", 'info');
              }}
              className="inline-flex items-center gap-1.5 rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/70 px-3.5 py-2 text-xs font-semibold text-[var(--sw-text-muted)] hover:border-[var(--sw-border-accent)] hover:text-[var(--sw-text-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Quest</span>
            </button>
          </div>
        </section>

        <section className="clinical-card p-5 space-y-2 lg:col-span-2">
          <div className="flex items-center gap-2 text-sm font-bold text-ink">
            <Lock className="h-4 w-4 text-forest" />
            <span>Security &amp; Backend Integration Status</span>
          </div>
          <p className="text-xs text-ink-muted">
            Per SkinWise AI security policy, API keys and LLM credentials are never stored in browser
            localStorage or frontend bundles. Server-side authentication, FastAPI endpoints, and
            encrypted secrets management connect in Phase 2.
          </p>
        </section>
      </div>
    </div>
  );
};
