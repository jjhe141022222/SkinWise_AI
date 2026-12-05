import { apiRequest } from './api-client';

export interface RecommendationScoreDimensionDto {
  score: number;
  max: number;
}

export interface RecommendationMatchedIngredientDto {
  ingredient_id: string | null;
  inci_name: string;
  common_name: string;
  categories: string[];
}

export interface RecommendationItemDto {
  rank?: number;
  product_id: string;
  product_slug: string;
  product_name: string;
  brand: string;
  category: string;
  record_status: string;
  verification_state?: string;
  bpom_registration_number?: string | null;
  size_volume?: string | null;
  price_amount?: number | null;
  currency?: string | null;
  price_range_idr: string | null;
  completeness_score?: number;
  eligibility_status: string;
  total_score: number;
  max_score: number;
  score_breakdown: {
    skin_profile_relevance: RecommendationScoreDimensionDto;
    concern_relevance: RecommendationScoreDimensionDto;
    goal_relevance: RecommendationScoreDimensionDto;
    ingredient_suitability: RecommendationScoreDimensionDto;
    sensitivity_caution: RecommendationScoreDimensionDto;
    data_completeness: RecommendationScoreDimensionDto;
  };
  matched_ingredients: RecommendationMatchedIngredientDto[];
  why_recommended: string[];
  cautions: string[];
  routine_overlap_note?: string | null;
  alternatives?: Array<{
    product_id: string;
    product_name: string;
    brand: string;
    price_range_idr: string | null;
    total_score: number;
  }>;
  ingredient_coverage: {
    verified_count: number;
    total_tokens: number;
  };
  disclaimer: string;
}

export interface RecommendationRunDto {
  id: string;
  user_id: string;
  skin_profile_id: string | null;
  algorithm_version: string;
  status: string;
  filters: Record<string, unknown>;
  results: RecommendationItemDto[];
  excluded_insufficient?: Array<{
    product_id: string;
    product_name: string;
    brand: string;
    category: string;
    eligibility_status: string;
    reason: string;
  }>;
  catalog_coverage?: {
    total_eligible_candidates: number;
    excluded_count: number;
    brands_represented: number;
    categories_represented: number;
  };
  missing_profile_or_data_note: string | null;
  created_at: string | null;
}

export const recommendationService = {
  generate(
    params: {
      category?: string;
      brand?: string;
      max_price?: number;
      include_demo?: boolean;
      verified_only?: boolean;
      exclude_active_routine_duplicates?: boolean;
      max_limit?: number;
    } = {}
  ): Promise<RecommendationRunDto> {
    return apiRequest<RecommendationRunDto>('/recommendations/generate', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  listRuns(limit = 10): Promise<{ items: RecommendationRunDto[]; count: number }> {
    return apiRequest<{ items: RecommendationRunDto[]; count: number }>(`/recommendations?limit=${limit}`);
  },

  getById(recommendationId: string): Promise<RecommendationRunDto> {
    return apiRequest<RecommendationRunDto>(`/recommendations/${encodeURIComponent(recommendationId)}`);
  },
};
