import { apiRequest } from './api-client';

export interface EvidenceResponseDto {
  id: string;
  ingredient_id: string | null;
  source_title: string;
  author_or_institution: string;
  publication_date: string | null;
  doi: string | null;
  source_url: string | null;
  evidence_category: string;
  last_reviewed_at: string;
}

export const evidenceService = {
  list(params?: { q?: string; ingredient_id?: string; limit?: number }): Promise<EvidenceResponseDto[]> {
    const qs = new URLSearchParams();
    if (params?.q) qs.set('q', params.q);
    if (params?.ingredient_id) qs.set('ingredient_id', params.ingredient_id);
    if (params?.limit) qs.set('limit', String(params.limit));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest<EvidenceResponseDto[]>(`/evidence${suffix}`);
  },
};
