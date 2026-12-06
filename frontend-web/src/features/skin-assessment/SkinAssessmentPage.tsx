import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorState } from '@/components/ui/ErrorState';
import { useAppState } from '@/store/useAppState';
import {
  skinAssessmentService,
  type GeneratedSkinProfileDto,
  type SkinAssessmentDraftDto,
  type SkinAssessmentRecordDto,
} from '@/services/skin-assessment-service';
import { AssessmentProgress } from './components/AssessmentProgress';
import { SkinTypeSelector } from './components/SkinTypeSelector';
import { SkinConcernSelector } from './components/SkinConcernSelector';
import { SkinGoalSelector } from './components/SkinGoalSelector';
import { SkincareHabitForm } from './components/SkincareHabitForm';
import { IngredientSensitivityForm } from './components/IngredientSensitivityForm';
import { AssessmentReview } from './components/AssessmentReview';
import { SkinProfileCard } from './components/SkinProfileCard';
import { SkinConcernSummary } from './components/SkinConcernSummary';
import { SkinPriorityCard } from './components/SkinPriorityCard';
import { AssessmentHistory } from './components/AssessmentHistory';

const INITIAL_DRAFT: SkinAssessmentDraftDto = {
  current_step: 1,
  selected_skin_type: 'Combination',
  oiliness: 'Balanced',
  dryness_tightness: 'Mild',
  reported_sensitivity: 'Moderate',
  concerns: ['Dryness and dehydration'],
  goals: ['Support skin barrier care'],
  habits: { current_routine: 'Basic (Cleanser + Moisturizer/SPF)', sunscreen_frequency: 'Daily', sun_exposure: 'Moderate' },
  sensitivities: [],
  reaction_history: [],
  consent_given: true,
};

export const SkinAssessmentPage: React.FC = () => {
  const navigate = useNavigate();
  const { pushToast, authUser, authInitializing } = useAppState();
  const [draft, setDraft] = useState<SkinAssessmentDraftDto>(INITIAL_DRAFT);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [reactionNote, setReactionNote] = useState('');
  const [generatedProfile, setGeneratedProfile] = useState<GeneratedSkinProfileDto | null>(null);
  const [history, setHistory] = useState<SkinAssessmentRecordDto[]>([]);
  const [apiNotice, setApiNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (authInitializing || !authUser) return;
    skinAssessmentService
      .getCurrentDraft()
      .then((res) => {
        if (res.assessment) {
          setDraftId(res.assessment.assessment_id);
          setDraft(res.assessment.answers);
        }
      })
      .catch(() => {});
    skinAssessmentService.getLatestProfile().then((r) => setGeneratedProfile(r.profile)).catch(() => {});
    skinAssessmentService.getHistory().then(setHistory).catch(() => {});
  }, [authUser, authInitializing]);

  const persistProgress = async (nextDraft: SkinAssessmentDraftDto) => {
    try {
      if (draftId) {
        await skinAssessmentService.updateDraft(draftId, nextDraft);
      } else {
        const created = await skinAssessmentService.startDraft(nextDraft);
        setDraftId(created.assessment_id);
      }
      setApiNotice(null);
    } catch (err) {
      setApiNotice(`Menjalankan mode pratinjau lokal (${(err as Error).message}). Login untuk menyimpan permanen ke server.`);
    }
  };

  const goStep = async (nextStep: number) => {
    const updated = { ...draft, current_step: Math.max(1, Math.min(6, nextStep)) };
    setDraft(updated);
    await persistProgress(updated);
  };

  const handleComplete = async () => {
    setSubmitting(true);
    try {
      const payload: SkinAssessmentDraftDto = {
        ...draft,
        current_step: 6,
        reaction_history: reactionNote.trim() ? [reactionNote.trim()] : draft.reaction_history,
      };
      let id = draftId;
      if (!id) {
        const created = await skinAssessmentService.startDraft(payload);
        id = created.assessment_id;
        setDraftId(id);
      } else {
        await skinAssessmentService.updateDraft(id, payload);
      }
      const res = await skinAssessmentService.complete(id);
      setGeneratedProfile(res.profile);
      setDraftId(null);
      skinAssessmentService.getHistory().then(setHistory).catch(() => {});
      pushToast('Profil perawatan kulit berhasil dibuat.', 'success');
    } catch (err) {
      setApiNotice(`Gagal mengirim ke server (${(err as Error).message}). Pastikan Anda sudah login dan memilih minimal 1 keluhan & 1 tujuan.`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Evaluasi Kulit Terstruktur (Skin Assessment)"
        description="Kuesioner bertahap 6 langkah untuk menghasilkan profil perawatan kulit yang transparan dan dapat dijelaskan."
        badge="PHASE 5 ENGINE"
        breadcrumbs={[{ label: 'Workspace' }, { label: 'Skin Assessment' }]}
      />

      {apiNotice && <ErrorState title="Status Koneksi Assessment" message={apiNotice} />}

      <AssessmentProgress currentStep={draft.current_step} onJump={goStep} />

      <div className="clinical-card p-5 space-y-5">
        {draft.current_step === 1 && (
          <SkinTypeSelector
            selected={draft.selected_skin_type || 'Uncertain'}
            oiliness={draft.oiliness || 'Balanced'}
            dryness={draft.dryness_tightness || 'Mild'}
            sensitivity={draft.reported_sensitivity || 'Moderate'}
            onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
          />
        )}

        {draft.current_step === 2 && (
          <SkinConcernSelector
            selected={draft.concerns}
            onToggle={(c) =>
              setDraft((prev) => ({
                ...prev,
                concerns: prev.concerns.includes(c)
                  ? prev.concerns.filter((x) => x !== c)
                  : [...prev.concerns, c],
              }))
            }
          />
        )}

        {draft.current_step === 3 && (
          <SkinGoalSelector
            selected={draft.goals}
            onToggle={(g) =>
              setDraft((prev) => ({
                ...prev,
                goals: prev.goals.includes(g)
                  ? prev.goals.filter((x) => x !== g)
                  : [...prev.goals, g],
              }))
            }
          />
        )}

        {draft.current_step === 4 && (
          <SkincareHabitForm
            habits={draft.habits}
            onChange={(habits) => setDraft((prev) => ({ ...prev, habits }))}
          />
        )}

        {draft.current_step === 5 && (
          <IngredientSensitivityForm
            selected={draft.sensitivities}
            reactionNote={reactionNote}
            onReactionChange={setReactionNote}
            onToggle={(s) =>
              setDraft((prev) => ({
                ...prev,
                sensitivities: prev.sensitivities.includes(s)
                  ? prev.sensitivities.filter((x) => x !== s)
                  : [...prev.sensitivities, s],
              }))
            }
          />
        )}

        {draft.current_step === 6 && <AssessmentReview draft={draft} />}

        <div className="flex items-center justify-between border-t border-border pt-4">
          <button
            type="button"
            disabled={draft.current_step <= 1}
            onClick={() => goStep(draft.current_step - 1)}
            className="rounded-clinical border border-border bg-surface px-4 py-2 text-xs font-semibold text-ink disabled:opacity-40"
          >
            ← Sebelumnya
          </button>

          {draft.current_step < 6 ? (
            <button
              type="button"
              onClick={() => goStep(draft.current_step + 1)}
              className="rounded-clinical bg-[#5369D9] px-5 py-2 text-xs font-semibold text-white hover:bg-[#35BDB5]"
            >
              Simpan &amp; Lanjutkan →
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleComplete}
              className="rounded-clinical bg-[#5369D9] px-5 py-2 text-xs font-semibold text-white hover:bg-[#35BDB5] disabled:opacity-50"
            >
              {submitting ? 'Memproses Profil...' : 'Selesaikan & Buat Profil Kulit'}
            </button>
          )}
        </div>
      </div>

      {generatedProfile && (
        <div className="space-y-6">
          <SkinProfileCard profile={generatedProfile} />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <SkinConcernSummary profile={generatedProfile} />
            <SkinPriorityCard profile={generatedProfile} />
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => navigate('/scanner')} className="rounded-clinical bg-[#5369D9] px-4 py-2 text-xs font-semibold text-white">
              Lanjut ke Product Scanner
            </button>
            <button type="button" onClick={() => navigate('/ingredients')} className="rounded-clinical border border-border bg-surface px-4 py-2 text-xs font-semibold text-ink">
              Buka Ingredient Intelligence
            </button>
          </div>
        </div>
      )}

      <AssessmentHistory items={history} />
    </div>
  );
};
