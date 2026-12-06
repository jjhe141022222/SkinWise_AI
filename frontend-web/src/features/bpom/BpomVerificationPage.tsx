import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorState } from '@/components/ui/ErrorState';
import { useAppState } from '@/store/useAppState';
import {
  bpomService,
  type BpomSourceStatusDto,
  type BpomVerificationDto,
} from '@/services/bpom-service';
import { BpomSearchForm } from './components/BpomSearchForm';
import { BpomVerificationCard } from './components/BpomVerificationCard';
import { BpomSourceInformation } from './components/BpomSourceInformation';
import { BpomVerificationHistory } from './components/BpomVerificationHistory';

export const BpomVerificationPage: React.FC = () => {
  const { pushToast } = useAppState();
  const [searchParams] = useSearchParams();
  const initialNie = searchParams.get('nie') || undefined;
  const initialName = searchParams.get('name') || undefined;
  const initialBrand = searchParams.get('brand') || undefined;
  const [sourceStatus, setSourceStatus] = useState<BpomSourceStatusDto | null>(null);
  const [currentResult, setCurrentResult] = useState<BpomVerificationDto | null>(null);
  const [history, setHistory] = useState<BpomVerificationDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    bpomService.getSourceStatus().then(setSourceStatus).catch(() => {});
    bpomService.getHistory().then(setHistory).catch(() => {});
  }, []);

  const handleVerify = async (payload: Parameters<typeof bpomService.verify>[0]) => {
    setLoading(true);
    setApiError(null);
    try {
      const res = await bpomService.verify(payload);
      setCurrentResult(res);
      setHistory((prev) => [res, ...prev]);
      pushToast(`BPOM verification completed: ${res.status_label_id || res.verification_status}`, 'info');
    } catch (err) {
      setApiError(
        `Authentication or backend connection required for live BPOM audit logging: ${(err as Error).message}`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmCandidate = async (nie: string) => {
    if (!currentResult) return;
    try {
      const updated = await bpomService.confirmCandidate(currentResult.verification_id, nie);
      setCurrentResult(updated);
      pushToast(`Confirmed candidate ${nie}.`, 'success');
    } catch (err) {
      pushToast((err as Error).message, 'error');
    }
  };

  const handleRetry = async () => {
    if (!currentResult) return;
    try {
      const retried = await bpomService.retry(currentResult.verification_id);
      setCurrentResult(retried);
    } catch (err) {
      pushToast((err as Error).message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="BPOM Verification Engine"
        description="Official Indonesian product registration verification with category-aware NIE matching, explicit uncertainty states, and immutable audit history."
        badge="PHASE 4 ENGINE"
        breadcrumbs={[{ label: 'Workspace' }, { label: 'BPOM Verification' }]}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <BpomSearchForm
            onSubmit={handleVerify}
            loading={loading}
            initialValues={{
              registration_number: initialNie,
              product_name: initialName,
              brand: initialBrand,
            }}
          />
          {apiError && <ErrorState title="BPOM Verification Notice" message={apiError} />}
          {currentResult && (
            <BpomVerificationCard
              result={currentResult}
              onConfirmCandidate={handleConfirmCandidate}
              onRetry={handleRetry}
            />
          )}
        </div>
        <div className="space-y-6">
          <BpomSourceInformation status={sourceStatus} />
          <BpomVerificationHistory items={history} onSelect={setCurrentResult} />
        </div>
      </div>
    </div>
  );
};
