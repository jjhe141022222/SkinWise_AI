import { apiRequest } from './api-client';

export type RoutinePeriod = 'AM' | 'PM';

export interface RoutineStepDto {
  id?: string;
  product_id: string;
  product_name?: string;
  brand?: string;
  routine_period: RoutinePeriod;
  step_order: number;
  category: string;
  frequency: string;
  notes?: string | null;
  is_enabled?: boolean;
  custom_schedule?: Record<string, unknown>;
  selection_reason?: string | null;
  layering_reason?: string | null;
}

export interface RoutineSafetyFindingDto {
  id?: string;
  rule_id: string;
  severity: 'INFO' | 'CAUTION' | 'WARNING' | 'REVIEW_REQUIRED';
  affected_products: string[];
  affected_ingredients: string[];
  explanation: string;
  evidence_status: string;
  recommended_action: string;
  is_resolved?: boolean;
}

export interface RoutineDto {
  id: string;
  user_id: string;
  skin_profile_id: string | null;
  name: string;
  description: string | null;
  time_of_day: RoutinePeriod;
  is_active: boolean;
  routine_status: string;
  routine_version: number;
  source_type: string;
  explanation: Record<string, unknown>;
  activated_at: string | null;
  created_at: string | null;
  updated_at: string | null;
  steps: RoutineStepDto[];
  layering_warnings: string[];
  safety_findings: RoutineSafetyFindingDto[];
  disclaimer: string;
}

export interface RoutineGenerateResponse {
  status: 'generated' | 'insufficient_profile';
  routine_id?: string | null;
  name?: string;
  skin_profile_id?: string;
  message?: string;
  explanation?: Record<string, unknown>;
  safety?: {
    routine_id: string;
    total_findings: number;
    findings: RoutineSafetyFindingDto[];
    disclaimer: string;
  };
  disclaimer?: string;
  am_steps?: RoutineStepDto[];
  pm_steps?: RoutineStepDto[];
}

export interface TodayChecklistStepDto {
  routine_id: string;
  routine_name: string;
  step_id: string;
  product_id: string;
  product_name: string;
  brand: string;
  category: string;
  routine_period: RoutinePeriod;
  step_order: number;
  frequency: string;
  log_id: string | null;
  completion_status: 'pending' | 'completed' | 'skipped';
  completed_at: string | null;
  user_notes: string | null;
}

export interface TodayChecklistDto {
  scheduled_date: string;
  timezone_name: string;
  active_routine_count: number;
  am_steps: TodayChecklistStepDto[];
  pm_steps: TodayChecklistStepDto[];
  summary: {
    total_steps: number;
    completed_steps: number;
    skipped_steps: number;
    completion_percentage: number;
    weekly_logged_days: number;
    weekly_average_completion: number;
  };
}

export interface RoutineDailyHistoryDto {
  id: string;
  routine_id: string;
  routine_name_snapshot: string;
  scheduled_date: string;
  timezone_name: string;
  total_steps: number;
  completed_steps: number;
  skipped_steps: number;
  completion_percentage: number;
}

export const ROUTINE_CATEGORIES = [
  'Cleanser',
  'Toner',
  'Essence',
  'Serum',
  'Treatment',
  'Eye Care',
  'Moisturizer',
  'Sunscreen',
  'Facial Oil',
  'Sleeping Mask',
  'Exfoliant',
  'Other',
] as const;

export const ROUTINE_FREQUENCIES = [
  'Daily',
  'Every morning',
  'Every evening',
  '2 times per week',
  '3 times per week',
  'Every other day',
  'Custom schedule',
] as const;

export const routineService = {
  list(): Promise<RoutineDto[]> {
    return apiRequest<RoutineDto[]>('/routines');
  },

  create(payload: {
    name: string;
    time_of_day: RoutinePeriod;
    description?: string;
    steps?: RoutineStepDto[];
  }): Promise<RoutineDto> {
    return apiRequest<RoutineDto>('/routines', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  update(
    routineId: string,
    payload: {
      name?: string;
      description?: string;
      time_of_day?: RoutinePeriod;
      steps?: RoutineStepDto[];
    }
  ): Promise<RoutineDto> {
    return apiRequest<RoutineDto>(`/routines/${encodeURIComponent(routineId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  remove(routineId: string): Promise<{ status: string }> {
    return apiRequest<{ status: string }>(`/routines/${encodeURIComponent(routineId)}`, {
      method: 'DELETE',
    });
  },

  generate(payload: { routine_name?: string; save_routine?: boolean } = {}): Promise<RoutineGenerateResponse> {
    return apiRequest<RoutineGenerateResponse>('/routines/generate', {
      method: 'POST',
      body: JSON.stringify({ save_routine: true, ...payload }),
    });
  },

  activate(routineId: string): Promise<RoutineDto> {
    return apiRequest<RoutineDto>(`/routines/${encodeURIComponent(routineId)}/activate`, {
      method: 'POST',
    });
  },

  deactivate(routineId: string): Promise<RoutineDto> {
    return apiRequest<RoutineDto>(`/routines/${encodeURIComponent(routineId)}/deactivate`, {
      method: 'POST',
    });
  },

  analyzeSafety(routineId: string): Promise<{
    routine_id: string;
    total_findings: number;
    findings: RoutineSafetyFindingDto[];
    disclaimer: string;
  }> {
    return apiRequest(`/routines/${encodeURIComponent(routineId)}/analyze`, {
      method: 'POST',
    });
  },

  getToday(timezoneName = 'Asia/Jakarta'): Promise<TodayChecklistDto> {
    return apiRequest<TodayChecklistDto>(
      `/routines/today?timezone_name=${encodeURIComponent(timezoneName)}`
    );
  },

  logStep(
    routineId: string,
    payload: {
      step_id: string;
      completion_status: 'pending' | 'completed' | 'skipped';
      timezone_name?: string;
      user_notes?: string;
    }
  ): Promise<{ id: string; completion_status: string; daily_completion_percentage?: number }> {
    return apiRequest(`/routines/${encodeURIComponent(routineId)}/logs`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getLogs(routineId: string): Promise<{ routine_id: string; items: RoutineDailyHistoryDto[]; count: number }> {
    return apiRequest(`/routines/${encodeURIComponent(routineId)}/logs`);
  },
};
