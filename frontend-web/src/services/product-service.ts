import { apiRequest } from './api-client';

export interface CatalogProductIngredientDto {
  ingredient_order: number;
  raw_ocr_text: string;
  normalized_inci_name: string | null;
  ocr_confidence: number | null;
  matching_confidence: number | null;
  verification_status: string;
}

export interface CatalogProductDto {
  id: string;
  slug: string;
  name: string;
  brand: string;
  normalized_brand?: string | null;
  category: string;
  normalized_category?: string | null;
  description?: string | null;
  record_status: string;
  verification_state: string;
  bpom_registration_number?: string | null;
  size_volume?: string | null;
  price_amount?: number | null;
  currency?: string | null;
  price_range_idr?: string | null;
  estimated_ph_window?: string | null;
  country_or_market?: string | null;
  suitable_skin_types_json?: string[];
  target_concerns_json?: string[];
  data_source?: string | null;
  completeness_score: number;
  is_public: boolean;
  raw_inci_text?: string | null;
  ingredients: CatalogProductIngredientDto[];
}

export interface CatalogFacetsDto {
  total_visible_products: number;
  brands: string[];
  categories: string[];
  verification_states: string[];
}

export interface ProductComparisonItemDto {
  product_id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  record_status: string;
  verification_state: string;
  bpom_registration_number: string | null;
  size_volume: string | null;
  price_amount: number | null;
  currency: string | null;
  price_range_idr: string | null;
  estimated_ph_window: string | null;
  completeness_score: number;
  suitable_skin_types: string[];
  target_concerns: string[];
  inci_list: string[];
  ingredient_count: number;
  verified_ingredient_count: number;
  functional_categories: string[];
  compatibility_notes: string[];
  unique_ingredients: string[];
}

export interface ProductComparisonResponseDto {
  products: ProductComparisonItemDto[];
  shared_ingredients: string[];
  key_differences: string[];
  skin_profile_used: string | null;
  disclaimer: string;
}

export const productService = {
  list(params: {
    q?: string;
    brand?: string;
    category?: string;
    skin_type?: string;
    concern?: string;
    ingredient?: string;
    max_price?: number;
    verification_state?: string;
    include_demo?: boolean;
    sort_by?: 'newest' | 'price_asc' | 'price_desc' | 'completeness' | 'name';
    limit?: number;
    offset?: number;
  } = {}): Promise<CatalogProductDto[]> {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && String(v).trim() !== '') {
        qs.set(k, String(v));
      }
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest<CatalogProductDto[]>(`/products${suffix}`);
  },

  facets(): Promise<CatalogFacetsDto> {
    return apiRequest<CatalogFacetsDto>('/products/facets');
  },

  autocomplete(q: string): Promise<{ items: Array<{ id: string; name: string; brand: string; category: string }> }> {
    return apiRequest(`/products/autocomplete?q=${encodeURIComponent(q)}`);
  },

  compare(productIds: string[]): Promise<ProductComparisonResponseDto> {
    return apiRequest<ProductComparisonResponseDto>('/products/compare', {
      method: 'POST',
      body: JSON.stringify({ product_ids: productIds }),
    });
  },
};
