import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowUp, Moon, Plus, Save, Sparkles, Sun, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Tabs } from '@/components/ui/Tabs';
import { useAppState } from '@/store/useAppState';
import { productService } from '@/services/product-service';
import {
  ROUTINE_CATEGORIES,
  ROUTINE_FREQUENCIES,
  routineService,
  type RoutineDailyHistoryDto,
  type RoutineDto,
  type RoutinePeriod,
  type RoutineStepDto,
  type TodayChecklistDto,
  type TodayChecklistStepDto,
} from '@/services/routine-service';
import { RoutineSafetyPanel } from './RoutineSafetyPanel';
import { DailyRoutineChecklist } from './DailyRoutineChecklist';

export const RoutineBuilderPage: React.FC = () => {
  const navigate = useNavigate();
  const { products: fallbackProducts, pushToast, authUser, authInitializing } = useAppState();
  const [catalogProducts, setCatalogProducts] = useState<
    Array<{ id: string; name: string; brand: string; category: string }>
  >(fallbackProducts);

  const [routines, setRoutines] = useState<RoutineDto[]>([]);
  const [selectedRoutineId, setSelectedRoutineId] = useState<string | null>(null);
  const [draftSteps, setDraftSteps] = useState<RoutineStepDto[]>([]);
  const [activeTab, setActiveTab] = useState<'builder' | 'today' | 'history'>('builder');
  const [periodTab, setPeriodTab] = useState<RoutinePeriod>('AM');

  const [newRoutineName, setNewRoutineName] = useState('');
  const [newProductId, setNewProductId] = useState(fallbackProducts[0]?.id || '');
  const [newCategory, setNewCategory] = useState<string>('Serum');
  const [newFrequency, setNewFrequency] = useState<string>('Daily');

  const [todayChecklist, setTodayChecklist] = useState<TodayChecklistDto | null>(null);
  const [historyLogs, setHistoryLogs] = useState<RoutineDailyHistoryDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [todayLoading, setTodayLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [profilePrompt, setProfilePrompt] = useState<string | null>(null);

  const selectedRoutine = routines.find((r) => r.id === selectedRoutineId) || null;

  const loadRoutines = async (preferredId?: string) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const list = await routineService.list();
      setRoutines(list);
      const target =
        (preferredId && list.find((r) => r.id === preferredId)) ||
        list.find((r) => r.is_active) ||
        list[0] ||
        null;
      setSelectedRoutineId(target ? target.id : null);
      setDraftSteps(target ? target.steps : []);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Silakan masuk (login) untuk menyimpan dan mengelola rutinitas personal.'
      );
    } finally {
      setLoading(false);
    }
  };

  const loadToday = async () => {
    setTodayLoading(true);
    try {
      const data = await routineService.getToday('Asia/Jakarta');
      setTodayChecklist(data);
    } catch {
      setTodayChecklist(null);
    } finally {
      setTodayLoading(false);
    }
  };

  const loadHistory = async (routineId: string) => {
    try {
      const res = await routineService.getLogs(routineId);
      setHistoryLogs(res.items);
    } catch {
      setHistoryLogs([]);
    }
  };

  useEffect(() => {
    productService
      .list({ limit: 50, sort_by: 'completeness' })
      .then((items) => {
        if (items.length > 0) {
          setCatalogProducts(
            items.map((p) => ({
              id: p.id,
              name: p.name,
              brand: p.brand,
              category: p.normalized_category || p.category,
            }))
          );
          setNewProductId(items[0].id);
        }
      })
      .catch(() => {
        // Keep fallback products when offline
      });
  }, []);

  useEffect(() => {
    if (authInitializing) return;
    if (!authUser) {
      setRoutines([]);
      setSelectedRoutineId(null);
      setDraftSteps([]);
      setTodayChecklist(null);
      setHistoryLogs([]);
      setErrorMsg('Silakan masuk (login) untuk menyimpan dan mengelola rutinitas personal.');
      return;
    }
    loadRoutines();
    loadToday();
  }, [authUser, authInitializing]);

  useEffect(() => {
    if (selectedRoutine) {
      setDraftSteps(selectedRoutine.steps);
      loadHistory(selectedRoutine.id);
    }
  }, [selectedRoutine]);

  const handleGenerateRoutine = async () => {
    setLoading(true);
    setProfilePrompt(null);
    try {
      const res = await routineService.generate({ save_routine: true });
      if (res.status === 'insufficient_profile') {
        setProfilePrompt(
          res.message || 'Lengkapi Skin Assessment (Phase 5) sebelum membuat rutinitas personal.'
        );
      } else if (res.routine_id) {
        pushToast('Rutinitas AM/PM personal berhasil dibuat.', 'success');
        await loadRoutines(res.routine_id);
        await loadToday();
      }
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Gagal membuat rutinitas.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateManualRoutine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoutineName.trim()) return;
    try {
      const created = await routineService.create({
        name: newRoutineName.trim(),
        time_of_day: periodTab,
      });
      setNewRoutineName('');
      pushToast(`Rutinitas "${created.name}" dibuat.`, 'success');
      await loadRoutines(created.id);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Gagal membuat rutinitas.', 'error');
    }
  };

  const handleAddStepToDraft = () => {
    const prod = catalogProducts.find((p) => p.id === newProductId);
    if (!prod) return;
    const periodSteps = draftSteps.filter((s) => s.routine_period === periodTab);
    setDraftSteps((prev) => [
      ...prev,
      {
        product_id: prod.id,
        product_name: prod.name,
        brand: prod.brand,
        routine_period: periodTab,
        step_order: periodSteps.length + 1,
        category: newCategory || prod.category || 'Other',
        frequency: newFrequency,
        is_enabled: true,
      },
    ]);
  };

  const handleMoveStep = (indexInPeriod: number, direction: -1 | 1) => {
    const periodList = draftSteps.filter((s) => s.routine_period === periodTab);
    const otherList = draftSteps.filter((s) => s.routine_period !== periodTab);
    const targetIdx = indexInPeriod + direction;
    if (targetIdx < 0 || targetIdx >= periodList.length) return;
    const copy = [...periodList];
    const [moved] = copy.splice(indexInPeriod, 1);
    copy.splice(targetIdx, 0, moved);
    const reordered = copy.map((s, idx) => ({ ...s, step_order: idx + 1 }));
    setDraftSteps([...otherList, ...reordered]);
  };

  const handleRemoveStep = (indexInPeriod: number) => {
    const periodList = draftSteps.filter((s) => s.routine_period === periodTab);
    const otherList = draftSteps.filter((s) => s.routine_period !== periodTab);
    const filtered = periodList
      .filter((_, idx) => idx !== indexInPeriod)
      .map((s, idx) => ({ ...s, step_order: idx + 1 }));
    setDraftSteps([...otherList, ...filtered]);
  };

  const handleSaveSteps = async () => {
    if (!selectedRoutine) return;
    try {
      const updated = await routineService.update(selectedRoutine.id, {
        steps: draftSteps.map((s) => ({
          product_id: s.product_id,
          routine_period: s.routine_period,
          step_order: s.step_order,
          category: s.category,
          frequency: s.frequency,
          notes: s.notes || undefined,
          is_enabled: s.is_enabled ?? true,
          custom_schedule: s.custom_schedule || {},
        })),
      });
      setRoutines((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      setDraftSteps(updated.steps);
      pushToast('Urutan langkah dan analisis keamanan berhasil disimpan.', 'success');
      await loadToday();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Gagal menyimpan rutinitas.', 'error');
    }
  };

  const handleToggleActive = async (routine: RoutineDto) => {
    try {
      const updated = routine.is_active
        ? await routineService.deactivate(routine.id)
        : await routineService.activate(routine.id);
      setRoutines((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      pushToast(
        updated.is_active ? 'Rutinitas diaktifkan.' : 'Rutinitas dinonaktifkan.',
        'info'
      );
      await loadToday();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Gagal mengubah status rutinitas.', 'error');
    }
  };

  const handleLogTodayStep = async (
    step: TodayChecklistStepDto,
    status: 'pending' | 'completed' | 'skipped'
  ) => {
    try {
      await routineService.logStep(step.routine_id, {
        step_id: step.step_id,
        completion_status: status,
        timezone_name: 'Asia/Jakarta',
      });
      await loadToday();
      if (selectedRoutineId) await loadHistory(selectedRoutineId);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Gagal mencatat status langkah.', 'error');
    }
  };

  const periodDraftSteps = draftSteps.filter((s) => s.routine_period === periodTab);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Personalized Skincare Routine Builder"
        description="Rancang, susun ulang, validasi keamanan, dan pantau rutinitas AM/PM berbasis profil kulit Phase 5 serta rekomendasi Phase 6."
        badge="PHASE 7 · LIVE ENGINE"
        breadcrumbs={[{ label: 'Workspace' }, { label: 'Routine Builder' }]}
        actions={
          <button
            type="button"
            onClick={handleGenerateRoutine}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-clinical bg-[#5369D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#35BDB5] disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            <span>{loading ? 'Memproses...' : 'Generate Personalized Routine'}</span>
          </button>
        }
      />

      {errorMsg && (
        <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-4 text-xs text-[var(--sw-text-primary)]">
          <strong>Backend Notice:</strong> {errorMsg}
        </div>
      )}

      {profilePrompt && (
        <div className="clinical-card p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs">
          <span className="text-ink">{profilePrompt}</span>
          <button
            type="button"
            onClick={() => navigate('/skin-assessment')}
            className="rounded-clinical bg-forest px-3.5 py-2 font-semibold text-white hover:bg-forest-deep"
          >
            Isi Skin Assessment
          </button>
        </div>
      )}

      <Tabs
        activeTab={activeTab}
        onChange={(id) => setActiveTab(id as 'builder' | 'today' | 'history')}
        tabs={[
          { id: 'builder', label: `Routine Builder (${routines.length})` },
          { id: 'today', label: 'Today Checklist' },
          { id: 'history', label: 'Tracking History' },
        ]}
      />

      {activeTab === 'today' && (
        <DailyRoutineChecklist
          checklist={todayChecklist}
          loading={todayLoading}
          onLogStep={handleLogTodayStep}
        />
      )}

      {activeTab === 'history' && (
        <section className="clinical-card p-5 space-y-3 text-xs">
          <h3 className="text-sm font-bold text-ink">Routine Completion History</h3>
          {historyLogs.length === 0 ? (
            <p className="text-ink-muted">
              Belum ada riwayat penyelesaian yang tercatat untuk rutinitas ini.
            </p>
          ) : (
            <div className="space-y-2">
              {historyLogs.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between rounded-clinical border border-border bg-beige/30 p-3"
                >
                  <div>
                    <div className="font-semibold text-ink">
                      {h.scheduled_date} · {h.routine_name_snapshot}
                    </div>
                    <div className="text-[11px] text-ink-muted">
                      {h.completed_steps}/{h.total_steps} selesai · {h.skipped_steps} dilewati
                    </div>
                  </div>
                  <span className="font-mono font-bold text-forest">
                    {h.completion_percentage}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === 'builder' && (
        <div className="space-y-6">
          <div className="clinical-card p-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <form onSubmit={handleCreateManualRoutine} className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={newRoutineName}
                onChange={(e) => setNewRoutineName(e.target.value)}
                placeholder="Nama rutinitas baru (mis. Rutinitas Barrier Pagi/Malam)..."
                className="flex-1 rounded-clinical border border-border bg-surface px-3 py-2 text-xs text-ink"
              />
              <button
                type="submit"
                disabled={!newRoutineName.trim()}
                className="inline-flex items-center justify-center gap-1.5 rounded-clinical bg-[#5369D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#35BDB5] disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Buat Manual</span>
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2 justify-end">
              <select
                value={selectedRoutineId || ''}
                onChange={(e) => setSelectedRoutineId(e.target.value)}
                className="flex-1 rounded-clinical border border-border bg-surface px-3 py-2 text-xs font-semibold text-ink"
              >
                {routines.length === 0 && <option value="">Belum ada rutinitas tersimpan</option>}
                {routines.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} (v{r.routine_version} · {r.is_active ? 'Aktif' : 'Nonaktif'})
                  </option>
                ))}
              </select>
              {selectedRoutine && (
                <button
                  type="button"
                  onClick={() => handleToggleActive(selectedRoutine)}
                  className="rounded-clinical border border-border bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-beige/60"
                >
                  {selectedRoutine.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                </button>
              )}
            </div>
          </div>

          {selectedRoutine && (
            <>
              <div className="clinical-card p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPeriodTab('AM')}
                      className={`inline-flex items-center gap-1.5 rounded-clinical px-3 py-1.5 text-xs font-semibold ${
                        periodTab === 'AM'
                          ? 'bg-forest text-white'
                          : 'border border-border bg-surface text-ink'
                      }`}
                    >
                      <Sun className="h-3.5 w-3.5" />
                      <span>AM Routine</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPeriodTab('PM')}
                      className={`inline-flex items-center gap-1.5 rounded-clinical px-3 py-1.5 text-xs font-semibold ${
                        periodTab === 'PM'
                          ? 'bg-forest text-white'
                          : 'border border-border bg-surface text-ink'
                      }`}
                    >
                      <Moon className="h-3.5 w-3.5" />
                      <span>PM Routine</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveSteps}
                    className="inline-flex items-center gap-1.5 rounded-clinical bg-[#5369D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#35BDB5]"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Simpan &amp; Validasi Keamanan</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={newProductId}
                    onChange={(e) => setNewProductId(e.target.value)}
                    className="flex-1 min-w-[200px] rounded-clinical border border-border bg-surface px-3 py-2 text-xs text-ink"
                  >
                    {catalogProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.brand} — {p.name} ({p.category})
                      </option>
                    ))}
                  </select>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="rounded-clinical border border-border bg-surface px-3 py-2 text-xs text-ink"
                  >
                    {ROUTINE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <select
                    value={newFrequency}
                    onChange={(e) => setNewFrequency(e.target.value)}
                    className="rounded-clinical border border-border bg-surface px-3 py-2 text-xs text-ink"
                  >
                    {ROUTINE_FREQUENCIES.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddStepToDraft}
                    className="inline-flex items-center gap-1.5 rounded-clinical border border-forest bg-mint-subtle px-3.5 py-2 text-xs font-semibold text-forest hover:bg-forest hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Tambah ke {periodTab}</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {periodDraftSteps.length === 0 ? (
                    <div className="rounded-clinical border border-border bg-beige/30 p-4 text-center text-xs text-ink-muted">
                      Belum ada langkah pada periode {periodTab}. Tambahkan produk di atas.
                    </div>
                  ) : (
                    periodDraftSteps.map((step, idx) => (
                      <div
                        key={`${step.product_id}-${idx}`}
                        className="rounded-clinical border border-border bg-beige/30 p-3.5 text-xs space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono font-bold text-forest">
                            Step {idx + 1} · {step.category}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="rounded border border-border bg-surface px-2 py-0.5 font-medium">
                              {step.frequency}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleMoveStep(idx, -1)}
                              disabled={idx === 0}
                              aria-label="Move step up"
                              className="rounded border border-border bg-surface p-1 text-ink-muted hover:text-ink disabled:opacity-40"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveStep(idx, 1)}
                              disabled={idx === periodDraftSteps.length - 1}
                              aria-label="Move step down"
                              className="rounded border border-border bg-surface p-1 text-ink-muted hover:text-ink disabled:opacity-40"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveStep(idx)}
                              aria-label="Remove step"
                              className="rounded border border-border bg-surface p-1 text-ink-muted hover:text-[var(--sw-text-accent)]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <div className="font-semibold text-ink">
                          {step.brand ? `${step.brand} — ` : ''}
                          {step.product_name || step.product_id}
                        </div>
                        {step.layering_reason && (
                          <div className="text-[11px] text-ink-muted">{step.layering_reason}</div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              <RoutineSafetyPanel
                findings={selectedRoutine.safety_findings}
                layeringWarnings={selectedRoutine.layering_warnings}
                disclaimer={selectedRoutine.disclaimer}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
};
