import { env } from '../config/env';
import type { DashboardStats } from '../types/academic';
import { apiRequest } from './apiClient';
import { mockGetDashboard } from './mockApi';

export const dashboardService = {
  async getDashboard(signal?: AbortSignal): Promise<DashboardStats> {
    if (env.useMock) {
      return mockGetDashboard();
    }
    return apiRequest<DashboardStats>('/api/dashboard', { signal });
  },
};
