import { env } from '../config/env';
import { apiRequest } from './apiClient';

export interface HealthStatus {
  status: string;
}

export const healthService = {
  async checkHealth(signal?: AbortSignal): Promise<HealthStatus> {
    if (env.useMock) {
      return { status: 'UP' };
    }
    return apiRequest<HealthStatus>('/api/health', { skipAuth: true, signal });
  },
};
