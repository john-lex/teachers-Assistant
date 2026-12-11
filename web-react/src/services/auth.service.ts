import { env } from '../config/env';
import type { AuthResponse, LoginRequest, RegisterRequest, User } from '../types/auth';
import { apiRequest } from './apiClient';
import { mockGetMe, mockLogin, mockLogout, mockRegister } from './mockApi';

export const authService = {
  async login(payload: LoginRequest): Promise<AuthResponse> {
    if (env.useMock) {
      return mockLogin(payload);
    }
    return apiRequest<AuthResponse>('/api/v1/auth/login', {
      method: 'POST',
      body: payload,
      skipAuth: true,
    });
  },

  async register(payload: RegisterRequest): Promise<AuthResponse> {
    if (env.useMock) {
      return mockRegister(payload);
    }
    return apiRequest<AuthResponse>('/api/v1/auth/register', {
      method: 'POST',
      body: payload,
      skipAuth: true,
    });
  },

  async logout(): Promise<void> {
    if (env.useMock) {
      return mockLogout();
    }
    return apiRequest<void>('/api/v1/auth/logout', { method: 'POST' });
  },

  async getMe(): Promise<User> {
    if (env.useMock) {
      return mockGetMe();
    }
    return apiRequest<User>('/api/v1/auth/me');
  },
};
