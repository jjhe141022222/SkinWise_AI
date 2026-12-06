import {
  apiRequest,
  getInMemoryRefreshToken,
  setInMemoryAccessToken,
  setInMemoryRefreshToken,
} from './api-client';

export interface AuthUserDto {
  id: string;
  email: string;
  full_name: string;
  role: 'USER' | 'ADMIN';
  is_active: boolean;
}

export interface TokenDto {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in_seconds: number;
}

export const authService = {
  async register(email: string, password: string, fullName: string): Promise<AuthUserDto> {
    return apiRequest<AuthUserDto>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, full_name: fullName }),
    });
  },

  async login(email: string, password: string): Promise<TokenDto> {
    const tokens = await apiRequest<TokenDto>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setInMemoryAccessToken(tokens.access_token);
    setInMemoryRefreshToken(tokens.refresh_token);
    return tokens;
  },

  async refresh(refreshToken: string): Promise<TokenDto> {
    const tokens = await apiRequest<TokenDto>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    setInMemoryAccessToken(tokens.access_token);
    setInMemoryRefreshToken(tokens.refresh_token);
    return tokens;
  },

  async me(): Promise<AuthUserDto> {
    return apiRequest<AuthUserDto>('/auth/me');
  },

  async logout(refreshToken?: string): Promise<void> {
    const tokenToRevoke = refreshToken || getInMemoryRefreshToken() || undefined;
    try {
      await apiRequest('/auth/logout', {
        method: 'POST',
        body: JSON.stringify(tokenToRevoke ? { refresh_token: tokenToRevoke } : {}),
      });
    } finally {
      setInMemoryAccessToken(null);
      setInMemoryRefreshToken(null);
    }
  },

  async requestPasswordReset(email: string): Promise<{ status: string; message: string }> {
    return apiRequest<{ status: string; message: string }>('/auth/password-reset/request', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },
};
