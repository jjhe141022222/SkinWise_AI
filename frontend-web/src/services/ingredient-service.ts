import { apiRequest } from './api-client';

export interface IngredientDto {
  ingredient_id: string;
  inci_name: string;
  common_name: string;
  ingredient_category: string;
  cosmetic_function: string;
  benefits: string;
  mechanism_of_action: string;
  potential_concerns: string;
  concentration_information: string | null;
  ph_information: string | null;
  solubility_information: string | null;
  evidence_level: string;
  data_source: string;
  last_verified_at: string;
}

export interface IngredientEvidenceRefDto {
  id: string;
  title: string;
  authors_or_institution: string | null;
  publication_date: string | null;
  doi: string | null;
  source_url: string | null;
  evidence_category: string;
}

export interface IngredientIntelligenceDto extends IngredientDto {
  categories: string[];
  recognized_synonyms: string[];
  provenance?: {
    data_source: string;
    last_verified_at: string;
    knowledge_quality: string;
  };
  evidence_references: IngredientEvidenceRefDto[];
}

export interface IngredientSearchResponse {
  items: IngredientIntelligenceDto[];
  count: number;
}

export interface IngredientTokenAnalysisDto {
  original_text: string;
  normalized_inci: string;
  matched: boolean;
  match_method: string;
  verification_status: string;
  categories: string[];
  knowledge_quality?: string;
  monograph: IngredientIntelligenceDto | null;
}

export const ingredientService = {
  list(params: { q?: string; category?: string } = {}): Promise<IngredientDto[]> {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.category) qs.set('category', params.category);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest<IngredientDto[]>(`/ingredients${suffix}`);
  },

  autocomplete(q: string, limit = 10): Promise<{
    items: Array<{
      ingredient_id: string;
      inci_name: string;
      common_name: string;
      ingredient_category: string;
      cosmetic_function: string;
      recognized_synonyms: string[];
    }>;
  }> {
    const qs = new URLSearchParams({ q, limit: String(limit) });
    return apiRequest(`/ingredients/autocomplete?${qs.toString()}`);
  },

  searchIntelligence(params: { q?: string; category?: string; limit?: number } = {}): Promise<IngredientSearchResponse> {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.category) qs.set('category', params.category);
    if (params.limit) qs.set('limit', String(params.limit));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest<IngredientSearchResponse>(`/ingredients/search${suffix}`);
  },

  analyzeTokens(tokens: string[]): Promise<{ items: IngredientTokenAnalysisDto[]; count: number }> {
    return apiRequest<{ items: IngredientTokenAnalysisDto[]; count: number }>('/ingredients/analyze', {
      method: 'POST',
      body: JSON.stringify({ tokens }),
    });
  },

  getById(ingredientId: string): Promise<IngredientDto> {
    return apiRequest<IngredientDto>(`/ingredients/${encodeURIComponent(ingredientId)}`);
  },

  getIntelligence(ingredientId: string): Promise<IngredientIntelligenceDto> {
    return apiRequest<IngredientIntelligenceDto>(`/ingredients/${encodeURIComponent(ingredientId)}/intelligence`);
  },
};
