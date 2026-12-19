import { env } from '../config/env';
import type { Student, StudentInput } from '../types/academic';
import { apiRequest } from './apiClient';
import {
  mockCreateStudent,
  mockDeleteStudent,
  mockListStudents,
  mockUpdateStudent,
} from './mockApi';

export const studentsService = {
  async listStudents(search = '', signal?: AbortSignal): Promise<Student[]> {
    if (env.useMock) return mockListStudents(search);
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    const qs = params.toString();
    return apiRequest<Student[]>(`/api/students${qs ? `?${qs}` : ''}`, { signal });
  },

  async createStudent(payload: StudentInput): Promise<Student> {
    if (env.useMock) return mockCreateStudent(payload);
    return apiRequest<Student>('/api/students', { method: 'POST', body: payload });
  },

  async updateStudent(id: number, payload: StudentInput): Promise<Student> {
    if (env.useMock) return mockUpdateStudent(id, payload);
    return apiRequest<Student>(`/api/students/${id}`, { method: 'PUT', body: payload });
  },

  async deleteStudent(id: number): Promise<void> {
    if (env.useMock) return mockDeleteStudent(id);
    return apiRequest<void>(`/api/students/${id}`, { method: 'DELETE' });
  },
};
