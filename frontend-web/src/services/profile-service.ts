import { apiRequest } from './api-client';

export interface UserProfileDto {
  id: string;
  user_id: string;
  skin_type: string;
  concerns_json: string[];
  sensitivities_json: string[];
  avoided_ingredients_json: string[];
  product_preferences_json: Record<string, unknown>;
  price_preference: string | null;
  camera_consent_given: boolean;
  image_storage_consent: boolean;
}

export const profileService = {
  getMyProfile(): Promise<UserProfileDto> {
    return apiRequest<UserProfileDto>('/profiles/me');
  },

  updateMyProfile(patch: Partial<UserProfileDto>): Promise<UserProfileDto> {
    return apiRequest<UserProfileDto>('/profiles/me', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },
};
