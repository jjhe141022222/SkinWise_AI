import { apiRequest } from './api-client';

export interface AssistantChatResponseDto {
  provider_status: 'connected' | 'unavailable';
  provider_name: string;
  reply: string;
  context_attached: {
    skin_profile: string | null;
    latest_skin_analysis_status: string | null;
    active_routines_count: number;
    progress_records_count: number;
    catalog_products_available: number;
    matched_ingredients: string[];
  };
}

export const assistantService = {
  chat(message: string): Promise<AssistantChatResponseDto> {
    return apiRequest<AssistantChatResponseDto>('/assistant/chat', {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  },
};
