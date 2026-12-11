import { env } from '../config/env';
import type { Institution, InstitutionPayload } from '../types/institution';
import { apiRequest } from './apiClient';
import {
  mockCreateInstitution,
  mockDeleteInstitution,
  mockGetInstitutions,
  mockUpdateInstitution,
} from './mockApi';

export const institutionsService = {
  async getInstitutions(signal?: AbortSignal): Promise<Institution[]> {
    if (env.useMock) {
      return mockGetInstitutions();
    }
    return apiRequest<Institution[]>('/api/v1/institutions', { signal });
  },

  async createInstitution(payload: InstitutionPayload): Promise<Institution> {
    if (env.useMock) {
      return mockCreateInstitution(payload);
    }
    return apiRequest<Institution>('/api/v1/institutions', {
      method: 'POST',
      body: payload,
    });
  },

  async updateInstitution(id: number, payload: InstitutionPayload): Promise<Institution> {
    if (env.useMock) {
      return mockUpdateInstitution(id, payload);
    }
    return apiRequest<Institution>(`/api/v1/institutions/${id}`, {
      method: 'PUT',
      body: payload,
    });
  },

  async deleteInstitution(id: number): Promise<void> {
    if (env.useMock) {
      return mockDeleteInstitution(id);
    }
    return apiRequest<void>(`/api/v1/institutions/${id}`, {
      method: 'DELETE',
    });
  },
};
