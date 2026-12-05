import { apiRequest } from './api-client';

export interface SkinAssessmentDraftDto {
  current_step: number;
  selected_skin_type?: string | null;
  oiliness?: string | null;
  dryness_tightness?: string | null;
  reported_sensitivity?: string | null;
  concerns: string[];
  goals: string[];
  habits: Record<string, string>;
  sensitivities: string[];
  reaction_history: string[];
  consent_given: boolean;
}

export interface SkinAssessmentRecordDto {
  assessment_id: string;
  status: string;
  current_step: number;
  primary_skin_type: string | null;
  created_at: string;
  completed_at: string | null;
  answers: SkinAssessmentDraftDto;
}

export interface GeneratedSkinProfileDto {
  id: string;
  primary_skin_type: string;
  secondary_characteristics: string[];
  main_concerns: string[];
  skincare_goals: string[];
  skincare_priorities: string[];
  recommended_focus: string[];
  ingredient_cautions: string[];
  profile_explanation: Array<{ conclusion: string; based_on: string; note: string }>;
  generated_at: string;
  disclaimer?: string;
}

export const skinAssessmentService = {
  getQuestions(): Promise<Record<string, unknown>> {
    return apiRequest('/skin-assessment/questions');
  },

  startDraft(payload: SkinAssessmentDraftDto): Promise<SkinAssessmentRecordDto> {
    return apiRequest('/skin-assessment', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getCurrentDraft(): Promise<{ assessment: SkinAssessmentRecordDto | null }> {
    return apiRequest('/skin-assessment/current');
  },

  updateDraft(assessmentId: string, payload: SkinAssessmentDraftDto): Promise<SkinAssessmentRecordDto> {
    return apiRequest(`/skin-assessment/${encodeURIComponent(assessmentId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  complete(assessmentId: string): Promise<{ assessment_id: string; profile_id: string; disclaimer: string; profile: GeneratedSkinProfileDto }> {
    return apiRequest(`/skin-assessment/${encodeURIComponent(assessmentId)}/complete`, {
      method: 'POST',
    });
  },

  getHistory(): Promise<SkinAssessmentRecordDto[]> {
    return apiRequest('/skin-assessment/history');
  },

  getLatestProfile(): Promise<{ profile: GeneratedSkinProfileDto | null }> {
    return apiRequest('/skin-profile');
  },
};
