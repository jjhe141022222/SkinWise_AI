import { apiRequest } from './api-client';

export interface AssistantChatResponseDto {
  provider_status: 'connected' | 'unavailable';
  provider_name: string;
  model?: string | null;
  reply: string;
  latency_ms?: number;
  fallback_used?: boolean;
  error_code?: string | null;
  context_attached: {
    skin_profile: string | null;
    latest_skin_analysis_status: string | null;
    active_routines_count: number;
    progress_records_count: number;
    catalog_products_available: number;
    matched_ingredients: string[];
  };
}

export interface AIProviderStatusItemDto {
  name: string;
  capability: 'llm_chat' | 'vision_analysis' | 'ocr_cloud' | 'bpom_registry';
  configured: boolean;
  status: 'configured' | 'unconfigured';
  model?: string | null;
}

export interface AIStatusDto {
  overall_status: 'ready' | 'fallback_only';
  providers: AIProviderStatusItemDto[];
  usage_summary: {
    total_requests: number;
    connected_requests: number;
    fallback_requests: number;
    error_count: number;
    avg_latency_ms: number;
  };
  diagnostics?: {
    gemini_api_key_configured: boolean;
    gemini_model: string;
    provider_status: 'configured' | 'unconfigured';
  } | null;
}

export interface AssistantHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

export interface AssistantChatOptions {
  history?: AssistantHistoryItem[];
  include_skin_profile?: boolean;
  language?: 'id' | 'en';
}

export const assistantService = {
  chat(message: string, options?: AssistantChatOptions): Promise<AssistantChatResponseDto> {
    return apiRequest<AssistantChatResponseDto>('/assistant/chat', {
      method: 'POST',
      body: JSON.stringify(options ? { message, ...options } : { message }),
    });
  },
  getStatus(): Promise<AIStatusDto> {
    return apiRequest<AIStatusDto>('/ai/status');
  },
};
