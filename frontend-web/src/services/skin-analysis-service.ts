import { apiRequest } from './api-client';
import type { RecommendationRunDto } from './recommendation-service';

export interface SkinAnalysisFindingDto {
  id: string;
  concern_key: string;
  observation_source: string;
  confidence_score: number | null;
  severity_label: string | null;
  explanation: string;
  suggested_approach: string;
  limitations: string | null;
}

export interface SkinAnalysisInsightDto {
  concern: string;
  observation: string;
  observation_source: string;
  confidence_or_evidence_status: string;
  explanation: string;
  suggested_approach: string;
  limitations: string;
}

export interface SkinAnalysisDto {
  analysis_id: string;
  user_id: string;
  skin_profile_id: string | null;
  status: string;
  provider_name: string;
  model_version: string | null;
  consent_given: boolean;
  has_image: boolean;
  mime_type: string | null;
  quality_metrics: Record<string, unknown>;
  face_bbox: Record<string, number>;
  limitations: string[];
  insights: SkinAnalysisInsightDto[];
  findings: SkinAnalysisFindingDto[];
  created_at: string | null;
  disclaimer: string;
}

export const skinAnalysisService = {
  create(consentGiven: boolean): Promise<SkinAnalysisDto> {
    return apiRequest<SkinAnalysisDto>('/skin-analysis', {
      method: 'POST',
      body: JSON.stringify({ consent_given: consentGiven }),
    });
  },

  uploadImage(analysisId: string, file: File): Promise<SkinAnalysisDto> {
    const form = new FormData();
    form.append('file', file);
    return apiRequest<SkinAnalysisDto>(`/skin-analysis/${encodeURIComponent(analysisId)}/image`, {
      method: 'POST',
      body: form,
    });
  },

  analyze(analysisId: string): Promise<SkinAnalysisDto> {
    return apiRequest<SkinAnalysisDto>(`/skin-analysis/${encodeURIComponent(analysisId)}/analyze`, {
      method: 'POST',
    });
  },

  list(): Promise<{ items: SkinAnalysisDto[]; count: number }> {
    return apiRequest('/skin-analysis');
  },

  compare(leftId: string, rightId: string): Promise<{
    left: SkinAnalysisDto;
    right: SkinAnalysisDto;
    comparability_warnings: string[];
  }> {
    return apiRequest(
      `/skin-analysis/compare?left_id=${encodeURIComponent(leftId)}&right_id=${encodeURIComponent(rightId)}`
    );
  },

  getRecommendations(analysisId: string): Promise<{
    analysis_id: string;
    analysis_status: string;
    recommendation_run: RecommendationRunDto;
  }> {
    return apiRequest(`/skin-analysis/${encodeURIComponent(analysisId)}/recommendations`);
  },

  remove(analysisId: string): Promise<{ status: string; analysis_id: string }> {
    return apiRequest(`/skin-analysis/${encodeURIComponent(analysisId)}`, {
      method: 'DELETE',
    });
  },
};
