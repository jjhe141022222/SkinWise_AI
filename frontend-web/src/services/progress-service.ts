import { apiRequest } from './api-client';

export interface ProgressRecordDto {
  id: string;
  recorded_date: string;
  self_reported_changes: string;
  notes: string | null;
  assessment_id?: string | null;
  created_at: string | null;
}

export interface ProgressAnalysisSummaryDto {
  analysis_id: string;
  status: string;
  provider_name: string;
  quality_metrics: Record<string, unknown>;
  findings_count: number;
  created_at: string | null;
}

export const progressService = {
  list(): Promise<{
    progress_records: ProgressRecordDto[];
    skin_analyses: ProgressAnalysisSummaryDto[];
    disclaimer: string;
  }> {
    return apiRequest('/progress');
  },

  create(payload: { self_reported_changes: string; notes?: string }): Promise<ProgressRecordDto> {
    return apiRequest<ProgressRecordDto>('/progress', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  remove(recordId: string): Promise<{ status: string }> {
    return apiRequest(`/progress/${encodeURIComponent(recordId)}`, {
      method: 'DELETE',
    });
  },
};
