import { env } from '../config/env';
import type {
  AiMaterialRequest,
  AiMaterialResponse,
  Material,
  MaterialInput,
} from '../types/academic';
import { apiRequest } from './apiClient';
import {
  mockCreateMaterial,
  mockDeleteMaterial,
  mockGenerateAiMaterial,
  mockListMaterials,
  mockUpdateMaterial,
} from './mockClassroomApi';

export const materialsService = {
  async listMaterials(classroomId: number, signal?: AbortSignal): Promise<Material[]> {
    if (env.useMock) return mockListMaterials(classroomId);
    return apiRequest<Material[]>(`/api/classrooms/${classroomId}/materials`, { signal });
  },

  async createMaterial(classroomId: number, payload: MaterialInput): Promise<Material> {
    if (env.useMock) return mockCreateMaterial(classroomId, payload);
    return apiRequest<Material>(`/api/classrooms/${classroomId}/materials`, {
      method: 'POST',
      body: payload,
    });
  },

  async updateMaterial(
    classroomId: number,
    materialId: number,
    payload: MaterialInput,
  ): Promise<Material> {
    if (env.useMock) return mockUpdateMaterial(classroomId, materialId, payload);
    return apiRequest<Material>(`/api/classrooms/${classroomId}/materials/${materialId}`, {
      method: 'PUT',
      body: payload,
    });
  },

  async deleteMaterial(classroomId: number, materialId: number): Promise<void> {
    if (env.useMock) return mockDeleteMaterial(classroomId, materialId);
    return apiRequest<void>(`/api/classrooms/${classroomId}/materials/${materialId}`, {
      method: 'DELETE',
    });
  },

  async generateWithAi(payload: AiMaterialRequest): Promise<AiMaterialResponse> {
    if (env.useMock) return mockGenerateAiMaterial(payload);
    return apiRequest<AiMaterialResponse>('/api/ai/materials', {
      method: 'POST',
      body: payload,
    });
  },
};
