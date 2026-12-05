import { apiRequest, getApiBaseUrl } from './api-client';

export interface BarcodeLookupResponse {
  status: 'CATALOG_MATCHED' | 'UNKNOWN_BARCODE' | 'NO_BARCODE_DETECTED';
  barcode?: string;
  format?: string | null;
  product: {
    id: string;
    name: string;
    brand: string;
    category: string;
    record_status: string;
  } | null;
  bpom_verified: boolean;
  disclaimer?: string;
  scan_engine?: string;
  found?: boolean;
  message?: string;
}

export const barcodeService = {
  isNativeDetectorSupported(): boolean {
    return typeof window !== 'undefined' && 'BarcodeDetector' in window;
  },

  async detectFromVideo(videoEl: HTMLVideoElement): Promise<string | null> {
    if (!this.isNativeDetectorSupported()) return null;
    try {
      const DetectorCtor = (window as unknown as { BarcodeDetector: new (opts: { formats: string[] }) => { detect: (el: HTMLVideoElement) => Promise<Array<{ rawValue?: string }>> } }).BarcodeDetector;
      const detector = new DetectorCtor({
        formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'qr_code'],
      });
      const codes = await detector.detect(videoEl);
      return codes[0]?.rawValue?.trim() || null;
    } catch {
      return null;
    }
  },

  lookup(code: string): Promise<BarcodeLookupResponse> {
    return apiRequest<BarcodeLookupResponse>('/barcodes/lookup', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  },

  async scanImage(file: Blob): Promise<BarcodeLookupResponse> {
    const form = new FormData();
    form.append('file', file, 'barcode.jpg');
    const resp = await fetch(`${getApiBaseUrl()}/barcodes/scan-image`, {
      method: 'POST',
      body: form,
    });
    if (!resp.ok) throw new Error(`Barcode scan failed (${resp.status})`);
    return (await resp.json()) as BarcodeLookupResponse;
  },
};
