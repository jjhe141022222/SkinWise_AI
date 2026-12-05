import React, { useState } from 'react';
import { Lock, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { useAppState } from '@/store/useAppState';
import { useLumiGuide } from '@/components/lumi/useLumiGuide';
import { LUMI_FEATURE_GUIDES } from '@/data/lumiFeatureGuides';
import type { SkinProfile } from '@/types';

export const SettingsPage: React.FC = () => {
  const { profile, updateProfile, themePreference, setThemePreference, pushToast } = useAppState();
  const {
    exploredRoutes,
    soundEnabled,
    showLumiGreeting,
    showDecorations,
    reduceAnimations,
    toggleSound,
    toggleLumiGreeting,
    toggleDecorations,
    toggleReduceAnimations,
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
            className="rounded-clinical bg-[#A85F7C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#D58AA6]"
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
                className="h-4 w-4 accent-[#A85F7C]"
              />
            </label>
            <label className="flex items-center justify-between rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/60 px-3 py-2">
              <span className="text-[var(--sw-text-secondary)]">Ornaments</span>
              <input
                type="checkbox"
                checked={showDecorations}
                onChange={toggleDecorations}
                className="h-4 w-4 accent-[#A85F7C]"
              />
            </label>
            <label className="flex items-center justify-between rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/60 px-3 py-2">
              <span className="text-[var(--sw-text-secondary)]">Reduced Motion</span>
              <input
                type="checkbox"
                checked={reduceAnimations}
                onChange={toggleReduceAnimations}
                className="h-4 w-4 accent-[#A85F7C]"
              />
            </label>
            <label className="flex items-center justify-between rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/60 px-3 py-2">
              <span className="text-[var(--sw-text-secondary)]">Sound (Default OFF)</span>
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={toggleSound}
                className="h-4 w-4 accent-[#A85F7C]"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={openSplash}
              className="inline-flex items-center gap-1.5 rounded-clinical border border-[#A85F7C] bg-[#79445F] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#A85F7C]"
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
              className="inline-flex items-center gap-1.5 rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--sw-text-secondary)] hover:border-[var(--sw-border-accent)] hover:text-white"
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
