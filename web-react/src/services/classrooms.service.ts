import { env } from '../config/env';
import type { Classroom, ClassroomInput, Student } from '../types/academic';
import { apiRequest } from './apiClient';
import {
  mockArchiveClassroom,
  mockCreateClassroom,
  mockEnrollStudent,
  mockGetRoster,
  mockListClassrooms,
  mockUnenrollStudent,
  mockUpdateClassroom,
} from './mockClassroomApi';

export const classroomsService = {
  async listClassrooms(includeArchived = false, signal?: AbortSignal): Promise<Classroom[]> {
    if (env.useMock) return mockListClassrooms(includeArchived);
    const qs = includeArchived ? '?include_archived=true' : '';
    return apiRequest<Classroom[]>(`/api/classrooms${qs}`, { signal });
  },

  async createClassroom(payload: ClassroomInput): Promise<Classroom> {
    if (env.useMock) return mockCreateClassroom(payload);
    return apiRequest<Classroom>('/api/classrooms', { method: 'POST', body: payload });
  },

  async updateClassroom(id: number, payload: ClassroomInput): Promise<Classroom> {
    if (env.useMock) return mockUpdateClassroom(id, payload);
    return apiRequest<Classroom>(`/api/classrooms/${id}`, { method: 'PUT', body: payload });
  },

  async archiveClassroom(id: number): Promise<void> {
    if (env.useMock) return mockArchiveClassroom(id);
    return apiRequest<void>(`/api/classrooms/${id}`, { method: 'DELETE' });
  },

  async getRoster(classroomId: number, signal?: AbortSignal): Promise<Student[]> {
    if (env.useMock) return mockGetRoster(classroomId);
    return apiRequest<Student[]>(`/api/classrooms/${classroomId}/students`, { signal });
  },

  async enrollStudent(classroomId: number, studentId: number): Promise<void> {
    if (env.useMock) return mockEnrollStudent(classroomId, studentId);
    return apiRequest<void>(`/api/classrooms/${classroomId}/students/${studentId}`, { method: 'PUT' });
  },

  async unenrollStudent(classroomId: number, studentId: number): Promise<void> {
    if (env.useMock) return mockUnenrollStudent(classroomId, studentId);
    return apiRequest<void>(`/api/classrooms/${classroomId}/students/${studentId}`, { method: 'DELETE' });
  },
};
