import { apiRequest } from './api-client';

export type BpomVerificationStatusCode =
  | 'VERIFIED'
  | 'VERIFIED_BUT_EXPIRED'
  | 'NOT_FOUND'
  | 'POSSIBLE_MATCH'
  | 'UNVERIFIED'
  | 'SOURCE_UNAVAILABLE'
  | 'SOURCE_DATA_STALE'
  | 'MANUAL_REVIEW_REQUIRED';

export type BpomCategory = 'KO' | 'OB' | 'OT' | 'JA' | 'HT' | 'FF' | 'SK' | 'PO' | 'OK';

export interface BpomCandidateDto {
  registration_number: string;
  product_name: string;
  brand?: string | null;
  category_code: BpomCategory;
  registration_status: string;
  manufacturer_name?: string | null;
  applicant_name?: string | null;
  matching_method: string;
  nie_match_score: number;
  identity_match_score: number;
  official_source: string;
}

export interface BpomVerificationDto {
  verification_id: string;
  provider_name: string;
  registration_number: string | null;
  category_code: BpomCategory;
  verification_status: BpomVerificationStatusCode;
  status_label_id?: string;
  matching_method: string;
  scores: {
    ocr_confidence: number | null;
    identity_match_score: number | null;
    nie_match_score: number | null;
  };
  source_timestamp: string | null;
  retrieved_at: string;
  matched_record: BpomCandidateDto | null;
  candidates: BpomCandidateDto[];
  official_portal_url: string;
  error_note: string | null;
  disclaimer: string | null;
}

export interface BpomSourceStatusDto {
  official_satudata_configured: boolean;
  synchronized_snapshots_count: number;
  active_provider: string;
  official_portal_url: string;
  satudata_portal_url: string;
}

export const bpomService = {
  getSourceStatus(): Promise<BpomSourceStatusDto> {
    return apiRequest<BpomSourceStatusDto>('/bpom/source-status');
  },

  verify(payload: {
    registration_number?: string;
    product_name?: string;
    brand?: string;
    manufacturer?: string;
    category_code?: BpomCategory;
    scan_id?: string;
  }): Promise<BpomVerificationDto> {
    return apiRequest<BpomVerificationDto>('/bpom/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getHistory(): Promise<BpomVerificationDto[]> {
    return apiRequest<BpomVerificationDto[]>('/bpom/verification-history');
  },

  confirmCandidate(verificationId: string, registrationNumber: string): Promise<BpomVerificationDto> {
    return apiRequest<BpomVerificationDto>(
      `/bpom/verification/${encodeURIComponent(verificationId)}/confirm-identity`,
      {
        method: 'POST',
        body: JSON.stringify({ registration_number: registrationNumber }),
      }
    );
  },

  retry(verificationId: string): Promise<BpomVerificationDto> {
    return apiRequest<BpomVerificationDto>(
      `/bpom/verification/${encodeURIComponent(verificationId)}/retry`,
      { method: 'POST' }
    );
  },
};
