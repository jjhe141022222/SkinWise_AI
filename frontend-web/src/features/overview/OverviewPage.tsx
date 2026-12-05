import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  FlaskConical,
  Package,
  ScanFace,
  ScanLine,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { DemoBanner } from '@/components/common/DemoBanner';
import { ProductCard } from '@/components/ui/ProductCard';
import { useAppState } from '@/store/useAppState';

export const OverviewPage: React.FC = () => {
  const navigate = useNavigate();
  const { profile, assessments, products, collection, routines, setActiveFormulaProductId } =
    useAppState();

  const latestAssessment = assessments[0];
  const activeCollection = collection.filter((c) => !c.archived);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clinical Intelligence Overview"
        description="Unified workspace summarizing your skin profile, recent assessments, scanned formulations, AM/PM routine, and ingredient alerts."
        badge="DEMO WORKSPACE"
        breadcrumbs={[{ label: 'Workspace' }, { label: 'Overview' }]}
        actions={
          <>
            <button
              type="button"
              onClick={() => navigate('/scanner')}
              className="inline-flex items-center gap-2 rounded-clinical bg-forest px-4 py-2 text-xs font-semibold text-white hover:bg-forest-deep"
            >
              <ScanLine className="h-4 w-4" />
              <span>Scan Skincare Product</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/skin-assessment')}
              className="inline-flex items-center gap-2 rounded-clinical border border-border bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-beige/60"
            >
              <ScanFace className="h-4 w-4 text-forest" />
              <span>New Skin Assessment</span>
            </button>
          </>
        }
      />

      <DemoBanner description="Phase 1 UI foundation uses labeled DEMO fixtures for profile, formulations, BPOM statuses, and routines until Phase 2 FastAPI persistence is connected." />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Active Skin Profile (DEMO)"
          value={profile.skinType}
          sublabel={`${profile.concerns.length} tracked concerns · Sensitivity: ${profile.sensitivityLevel}`}
          icon={<ScanFace className="h-4 w-4" />}
          onClick={() => navigate('/settings')}
        />
        <StatCard
          label="Saved Collection (DEMO)"
          value={activeCollection.length}
          sublabel="Products tracked with expiry & PAO"
          icon={<Package className="h-4 w-4" />}
          onClick={() => navigate('/collection')}
        />
        <StatCard
          label="Routine Steps (DEMO)"
          value={routines.length}
          sublabel={`${routines.filter((r) => r.period === 'AM').length} AM · ${routines.filter((r) => r.period === 'PM').length} PM steps`}
          icon={<CalendarClock className="h-4 w-4" />}
          onClick={() => navigate('/routine-builder')}
        />
        <StatCard
          label="Recent Assessments (DEMO)"
          value={assessments.length}
          sublabel={latestAssessment ? `Latest: ${latestAssessment.date}` : 'No assessments'}
          icon={<FlaskConical className="h-4 w-4" />}
          onClick={() => navigate('/progress')}
        />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="clinical-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
            <h2 className="text-sm font-bold text-ink">Recent Skin Assessment Summary (DEMO)</h2>
            <button
              type="button"
              onClick={() => navigate('/skin-assessment')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline"
            >
              <span>Open Assessment</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {latestAssessment ? (
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-clinical border border-border bg-beige/40 p-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-forest">
                  Visual Surface Observations
                </div>
                <ul className="mt-2 space-y-1.5 text-xs text-ink-muted">
                  {latestAssessment.visualObservations.map((obs) => (
                    <li key={obs}>• {obs}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-clinical border border-border bg-surface p-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-sage">
                  Self-Reported Concerns &amp; Limitations
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {latestAssessment.selfReportedConcerns.map((c) => (
                    <span
                      key={c}
                      className="rounded border border-border bg-beige/60 px-2 py-0.5 text-[11px] font-medium text-ink"
                    >
                      {c}
                    </span>
                  ))}
                </div>
                <p className="mt-3 text-[11px] text-ink-muted">
                  {latestAssessment.limitations[0]}
                </p>
              </div>
            </div>
          ) : null}
        </div>

        <div className="clinical-card p-5">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <h2 className="text-sm font-bold text-ink">Ingredient &amp; Expiry Alerts (DEMO)</h2>
          </div>
          <ul className="mt-4 space-y-3 text-xs">
            <li className="rounded-clinical border border-amber-200 bg-amber-50/50 p-3">
              <div className="font-semibold text-ink">Exfoliant Layering Caution</div>
              <div className="mt-0.5 text-ink-muted">
                BHA Blackhead Power Liquid is scheduled 2x weekly in PM; avoid combining with
                retinoids on the same night.
              </div>
            </li>
            <li className="rounded-clinical border border-border bg-beige/40 p-3">
              <div className="font-semibold text-ink">BPOM Automated Lookup Pending</div>
              <div className="mt-0.5 text-ink-muted">
                Catalog items carry DEMO verification tags until Phase 4 official BPOM adapter is
                connected.
              </div>
              <button
                type="button"
                onClick={() => navigate('/bpom')}
                className="mt-2 inline-flex items-center gap-1 font-semibold text-forest hover:underline"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Inspect BPOM Module</span>
              </button>
            </li>
          </ul>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-ink">Recently Scanned &amp; Catalog Formulations (DEMO)</h2>
          <button
            type="button"
            onClick={() => navigate('/formula-analysis')}
            className="text-xs font-semibold text-forest hover:underline"
          >
            Open Formula Analysis →
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {products.slice(0, 3).map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              actions={
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveFormulaProductId(prod.id);
                      navigate('/formula-analysis');
                    }}
                    className="rounded-md bg-forest px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest-deep"
                  >
                    Analyze Formula
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/comparison')}
                    className="rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-beige/60"
                  >
                    Compare
                  </button>
                </>
              }
            />
          ))}
        </div>
      </section>
    </div>
  );
};
