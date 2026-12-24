import { env } from '../config/env';
import type { LoginRequest, LoginResponse, Teacher } from '../types/auth';
import { apiRequest } from './apiClient';
import { mockGetMe, mockLogin } from './mockApi';

export const authService = {
  async login(payload: LoginRequest): Promise<LoginResponse> {
    if (env.useMock) {
      return mockLogin(payload);
    }
    return apiRequest<LoginResponse>('/api/auth/login', {
      method: 'POST',
      body: payload,
      skipAuth: true,
    });
  },

  async getMe(signal?: AbortSignal): Promise<Teacher> {
    if (env.useMock) {
      return mockGetMe();
    }
    return apiRequest<Teacher>('/api/auth/me', { signal });
  },
};
