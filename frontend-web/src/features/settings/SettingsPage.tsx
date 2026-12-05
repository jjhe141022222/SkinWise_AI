import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { useAppState } from '@/store/useAppState';
import type { SkinProfile } from '@/types';

export const SettingsPage: React.FC = () => {
  const { profile, updateProfile, theme, toggleTheme, pushToast } = useAppState();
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
            className="rounded-clinical bg-forest px-4 py-2 text-xs font-semibold text-white hover:bg-forest-deep"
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

          <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
            <span>Interface Theme ({theme === 'light' ? 'Clinical Ivory' : 'Dark Mode'})</span>
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-clinical border border-border bg-surface px-3 py-1.5 font-semibold hover:bg-beige/60"
            >
              Switch to {theme === 'light' ? 'Dark' : 'Light'}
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
