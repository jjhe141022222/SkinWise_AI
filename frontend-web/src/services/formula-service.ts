import { apiRequest } from './api-client';

export interface FormulaAnalyzePayload {
  raw_inci_text: string;
  product_name?: string;
  source_type?: string;
  product_id?: string;
  scan_id?: string;
  use_skin_profile?: boolean;
}

export interface FormulaBreakdownItemDto {
  sequence: number;
  original_text: string;
  normalized_inci: string;
  matched: boolean;
  match_method: string;
  verification_status: string;
  is_duplicate: boolean;
  categories: string[];
  cosmetic_function: string;
  limitations: string | null;
}

export interface FormulaInteractionDto {
  classification: string;
  ingredients: string[];
  summary: string;
  detail: string;
}

export interface FormulaAnalysisDto {
  analysis_id: string;
  user_id?: string;
  product_name?: string | null;
  source_type: string;
  skin_profile_id?: string | null;
  total_ingredients: number;
  recognized_count: number;
  unknown_count: number;
  unknown_ingredients: string[];
  category_distribution: Record<string, number>;
  formula_findings: string[];
  interactions: FormulaInteractionDto[];
  personalized_notes: string[];
  breakdown: FormulaBreakdownItemDto[];
  limitations?: string[];
  disclaimer?: string;
  created_at?: string;
}

export const formulaService = {
  analyze(payload: FormulaAnalyzePayload): Promise<FormulaAnalysisDto> {
    return apiRequest<FormulaAnalysisDto>('/formula/analyze', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getHistory(limit = 20): Promise<{ items: FormulaAnalysisDto[]; count: number }> {
    return apiRequest<{ items: FormulaAnalysisDto[]; count: number }>(`/formula/history?limit=${limit}`);
  },

  getById(analysisId: string): Promise<FormulaAnalysisDto> {
    return apiRequest<FormulaAnalysisDto>(`/formula/${encodeURIComponent(analysisId)}`);
  },
};
