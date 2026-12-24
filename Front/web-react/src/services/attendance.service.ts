import { env } from '../config/env';
import type { AttendanceInput, AttendanceRecord } from '../types/academic';
import { apiRequest } from './apiClient';
import { mockListAttendance, mockSaveAttendance } from './mockClassroomApi';

export const attendanceService = {
  async listAttendance(
    classroomId: number,
    day?: string,
    signal?: AbortSignal,
  ): Promise<AttendanceRecord[]> {
    if (env.useMock) return mockListAttendance(classroomId, day);
    const qs = day ? `?day=${encodeURIComponent(day)}` : '';
    return apiRequest<AttendanceRecord[]>(`/api/classrooms/${classroomId}/attendance${qs}`, {
      signal,
    });
  },

  async saveAttendance(classroomId: number, payload: AttendanceInput): Promise<AttendanceRecord[]> {
    if (env.useMock) return mockSaveAttendance(classroomId, payload);
    return apiRequest<AttendanceRecord[]>(`/api/classrooms/${classroomId}/attendance`, {
      method: 'PUT',
      body: payload,
    });
  },
};
