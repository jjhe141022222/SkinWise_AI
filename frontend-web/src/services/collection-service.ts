import { apiRequest } from './api-client';

export interface CollectionResponseDto {
  id: string;
  user_id: string;
  product_id: string | null;
  custom_name: string;
  custom_brand: string | null;
  category: string;
  purchase_date: string | null;
  expiry_date: string | null;
  pao_months: number | null;
  is_archived: boolean;
}

export interface CollectionCreateDto {
  product_id?: string | null;
  custom_name: string;
  custom_brand?: string | null;
  category?: string;
  custom_inci_text?: string | null;
  purchase_date?: string | null;
  expiry_date?: string | null;
  pao_months?: number | null;
}

export const collectionService = {
  list(): Promise<CollectionResponseDto[]> {
    return apiRequest<CollectionResponseDto[]>('/collections');
  },
  create(payload: CollectionCreateDto): Promise<CollectionResponseDto> {
    return apiRequest<CollectionResponseDto>('/collections', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  toggleArchive(id: string): Promise<CollectionResponseDto> {
    return apiRequest<CollectionResponseDto>(`/collections/${id}/archive`, {
      method: 'PATCH',
    });
  },
  remove(id: string): Promise<{ status: string }> {
    return apiRequest<{ status: string }>(`/collections/${id}`, {
      method: 'DELETE',
    });
  },
};
