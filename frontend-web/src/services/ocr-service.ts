export type OcrVerificationStatus =
  | 'EXACT_MATCH'
  | 'VERIFIED_SYNONYM'
  | 'PROBABLE_MATCH'
  | 'AMBIGUOUS'
  | 'UNKNOWN'
  | 'USER_CONFIRMED'
  | 'USER_CORRECTED';

export interface OcrTokenDto {
  sequence: number;
  original_ocr_text: string;
  user_edited_text?: string;
  normalized_candidate: string;
  matched_ingredient_id: string | null;
  match_method: string;
  ocr_confidence: number | null;
  matching_confidence: number;
  verification_status: OcrVerificationStatus;
  needs_review: boolean;
  is_duplicate?: boolean;
}

export interface OcrExtractionDto {
  extraction_id: string;
  engine_name: string;
  raw_text: string;
  detected_heading: string | null;
  overall_confidence: number | null;
  tokens: OcrTokenDto[];
  disputed_tokens: Array<Record<string, unknown>>;
  user_confirmed: boolean;
}

export function getStatusBadgeLabel(status: OcrVerificationStatus): string {
  switch (status) {
    case 'EXACT_MATCH':
    case 'VERIFIED_SYNONYM':
    case 'USER_CONFIRMED':
      return 'Confirmed';
    case 'USER_CORRECTED':
      return 'Corrected by user';
    case 'PROBABLE_MATCH':
    case 'AMBIGUOUS':
      return 'Needs review';
    case 'UNKNOWN':
    default:
      return 'Unrecognized';
  }
}
