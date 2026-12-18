import { env } from '../config/env';
import type { DashboardSummary } from '../types/academic';
import type { GlobalInstitutionFilter } from '../types/institution';
import { apiRequest } from './apiClient';
import { mockGetDashboardSummary } from './mockApi';

export const dashboardService = {
  async getDashboardSummary(
    institutionId: GlobalInstitutionFilter,
    signal?: AbortSignal,
  ): Promise<DashboardSummary> {
    if (env.useMock) {
      return mockGetDashboardSummary(institutionId);
    }
    const query = institutionId === 'ALL' ? '' : `?institution_id=${institutionId}`;
    return apiRequest<DashboardSummary>(`/api/v1/dashboard/summary${query}`, { signal });
  },
};
