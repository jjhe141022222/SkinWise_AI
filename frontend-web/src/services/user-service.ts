import { apiRequest } from './api-client';
import type { AuthUserDto } from './auth-service';

export const userService = {
  getMe(): Promise<AuthUserDto> {
    return apiRequest<AuthUserDto>('/users/me');
  },

  updateMe(fullName: string): Promise<AuthUserDto> {
    return apiRequest<AuthUserDto>('/users/me', {
      method: 'PATCH',
      body: JSON.stringify({ full_name: fullName }),
    });
  },
};
