import { env } from '../config/env';
import type { Task, TaskInput } from '../types/academic';
import { apiRequest } from './apiClient';
import {
  mockCreateTask,
  mockDeleteTask,
  mockListTasks,
  mockUpdateTask,
} from './mockApi';

export const tasksService = {
  async listTasks(completed?: boolean, signal?: AbortSignal): Promise<Task[]> {
    if (env.useMock) return mockListTasks(completed);
    const qs = completed === undefined ? '' : `?completed=${String(completed)}`;
    return apiRequest<Task[]>(`/api/tasks${qs}`, { signal });
  },

  async createTask(payload: TaskInput): Promise<Task> {
    if (env.useMock) return mockCreateTask(payload);
    return apiRequest<Task>('/api/tasks', { method: 'POST', body: payload });
  },

  async updateTask(id: number, payload: TaskInput): Promise<Task> {
    if (env.useMock) return mockUpdateTask(id, payload);
    return apiRequest<Task>(`/api/tasks/${id}`, { method: 'PUT', body: payload });
  },

  async deleteTask(id: number): Promise<void> {
    if (env.useMock) return mockDeleteTask(id);
    return apiRequest<void>(`/api/tasks/${id}`, { method: 'DELETE' });
  },
};
