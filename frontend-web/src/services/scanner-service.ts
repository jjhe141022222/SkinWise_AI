import { apiRequest, getApiBaseUrl } from './api-client';
import type { OcrExtractionDto, OcrTokenDto } from './ocr-service';

export type CaptureCategory =
  | 'front'
  | 'back'
  | 'ingredient_label'
  | 'side'
  | 'barcode'
  | 'additional';

export interface ScanSessionDto {
  id: string;
  user_id: string;
  input_method: string;
  detected_barcode: string | null;
  status: string;
  created_at: string;
}

export interface ImageUploadResultDto {
  image_id: string;
  scan_id: string;
  capture_category: CaptureCategory;
  quality_report: {
    resolution: string;
    blur_level: number;
    brightness: number;
    contrast: number;
    text_readability: string;
    suitable: boolean;
    issues: string[];
    suggestions: string[];
  };
}

export const scannerService = {
  createScan(payload: { input_method: 'camera' | 'upload' | 'barcode' | 'qr' | 'manual'; detected_barcode?: string; raw_text?: string }): Promise<ScanSessionDto> {
    return apiRequest<ScanSessionDto>('/scans', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async uploadScanImage(
    scanId: string,
    file: Blob,
    captureCategory: CaptureCategory,
    imageOrder: number,
    accessToken?: string
  ): Promise<ImageUploadResultDto> {
    const form = new FormData();
    form.append('capture_category', captureCategory);
    form.append('image_order', String(imageOrder));
    form.append('file', file, `${captureCategory}.jpg`);

    const headers: Record<string, string> = {};
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
    const resp = await fetch(`${getApiBaseUrl()}/scans/${encodeURIComponent(scanId)}/images`, {
      method: 'POST',
      headers,
      body: form,
    });
    if (!resp.ok) throw new Error(`Image upload failed (${resp.status})`);
    return (await resp.json()) as ImageUploadResultDto;
  },

  processScan(scanId: string, sync = true): Promise<{ scan_id: string; status: string; product_state: string }> {
    return apiRequest(`/scans/${encodeURIComponent(scanId)}/process?sync=${sync}`, { method: 'POST' });
  },

  getExtractions(scanId: string): Promise<OcrExtractionDto[]> {
    return apiRequest<OcrExtractionDto[]>(`/scans/${encodeURIComponent(scanId)}/extractions`);
  },

  updateIngredient(
    scanId: string,
    ingredientIndex: number,
    payload: { corrected_text?: string; verification_status?: 'USER_CONFIRMED' | 'USER_CORRECTED'; new_sequence?: number; delete_token?: boolean }
  ): Promise<{ scan_id: string; tokens: OcrTokenDto[] }> {
    return apiRequest(`/scans/${encodeURIComponent(scanId)}/ingredients/${ingredientIndex}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  confirmScan(
    scanId: string,
    payload: { product_name?: string; brand?: string; category?: string; save_as_unknown_product?: boolean }
  ): Promise<{ scan_id: string; status: string; product_state: string; product_id: string | null }> {
    return apiRequest(`/scans/${encodeURIComponent(scanId)}/confirm`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  retryScan(scanId: string): Promise<{ scan_id: string; status: string }> {
    return apiRequest(`/scans/${encodeURIComponent(scanId)}/retry?sync=true`, { method: 'POST' });
  },
};
