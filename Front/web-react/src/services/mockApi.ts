import type {
  DashboardStats,
  Student,
  StudentInput,
  Task,
  TaskInput,
} from '../types/academic';
import type { LoginRequest, LoginResponse, Teacher } from '../types/auth';
import { ApiError } from './apiClient';
import { delay, mockStore } from './mockStore';

export async function mockLogin(payload: LoginRequest): Promise<LoginResponse> {
  await delay();
  const normalized = payload.email.trim().toLowerCase();
  const found = mockStore.teachers.find(
    (entry) => entry.teacher.email.toLowerCase() === normalized && entry.password === payload.password,
  );
  if (!found) {
    throw new ApiError('Correo o contraseña incorrectos', 401);
  }
  mockStore.activeTeacherId = found.teacher.id;
  return {
    access_token: `mock-jwt-${found.teacher.id}-${Date.now()}`,
    token_type: 'bearer',
    teacher: { ...found.teacher },
  };
}

export async function mockGetMe(): Promise<Teacher> {
  await delay(80);
  const found =
    mockStore.teachers.find((entry) => entry.teacher.id === mockStore.activeTeacherId) ??
    mockStore.teachers[0];
  return { ...found.teacher };
}

export async function mockGetDashboard(): Promise<DashboardStats> {
  await delay();
  const found =
    mockStore.teachers.find((entry) => entry.teacher.id === mockStore.activeTeacherId) ??
    mockStore.teachers[0];
  return {
    teacher_name: found.teacher.name,
    classes: mockStore.classrooms.filter((c) => c.active).length,
    students: mockStore.students.length,
    pending: mockStore.tasks.filter((t) => !t.completed).length,
  };
}

export async function mockListStudents(search = ''): Promise<Student[]> {
  await delay();
  const q = search.trim().toLowerCase();
  return mockStore.students
    .filter((st) => {
      if (!q) return true;
      const full = `${st.first_name} ${st.last_name}`.toLowerCase();
      return full.includes(q) || st.email.toLowerCase().includes(q);
    })
    .sort((a, b) => a.first_name.localeCompare(b.first_name) || a.id - b.id)
    .map((s) => ({ ...s }));
}

export async function mockCreateStudent(payload: StudentInput): Promise<Student> {
  await delay();
  const email = payload.email.trim().toLowerCase();
  const doc = payload.document_number?.trim() || null;
  const dupEmail = mockStore.students.some((s) => s.email.toLowerCase() === email);
  const dupDoc = doc !== null && mockStore.students.some((s) => s.document_number === doc);
  if (dupEmail || dupDoc) {
    throw new ApiError('El registro está duplicado o tiene datos relacionados', 409);
  }
  const created: Student = {
    id: mockStore.nextStudentId++,
    first_name: payload.first_name.trim(),
    last_name: payload.last_name.trim(),
    email,
    document_number: doc,
    created_at: new Date().toISOString(),
  };
  mockStore.students = [...mockStore.students, created];
  return { ...created };
}

export async function mockUpdateStudent(id: number, payload: StudentInput): Promise<Student> {
  await delay();
  const exists = mockStore.students.some((s) => s.id === id);
  if (!exists) throw new ApiError('Recurso no encontrado', 404);
  const email = payload.email.trim().toLowerCase();
  const doc = payload.document_number?.trim() || null;
  const dupEmail = mockStore.students.some((s) => s.id !== id && s.email.toLowerCase() === email);
  const dupDoc = doc !== null && mockStore.students.some((s) => s.id !== id && s.document_number === doc);
  if (dupEmail || dupDoc) {
    throw new ApiError('El registro está duplicado o tiene datos relacionados', 409);
  }
  mockStore.students = mockStore.students.map((s) =>
    s.id === id
      ? { ...s, first_name: payload.first_name.trim(), last_name: payload.last_name.trim(), email, document_number: doc }
      : s,
  );
  return { ...mockStore.students.find((s) => s.id === id)! };
}

export async function mockDeleteStudent(id: number): Promise<void> {
  await delay();
  if (!mockStore.students.some((s) => s.id === id)) {
    throw new ApiError('Recurso no encontrado', 404);
  }
  mockStore.students = mockStore.students.filter((s) => s.id !== id);
  mockStore.enrollments = mockStore.enrollments.filter((e) => e.student_id !== id);
  mockStore.attendance = mockStore.attendance.filter((a) => a.student_id !== id);
}

export async function mockListTasks(completed?: boolean): Promise<Task[]> {
  await delay();
  return mockStore.tasks
    .filter((t) => (completed === undefined ? true : t.completed === completed))
    .sort((a, b) => b.id - a.id)
    .map((t) => ({ ...t }));
}

export async function mockCreateTask(payload: TaskInput): Promise<Task> {
  await delay();
  const created: Task = {
    id: mockStore.nextTaskId++,
    title: payload.title.trim(),
    due_date: payload.due_date || null,
    completed: payload.completed,
  };
  mockStore.tasks = [created, ...mockStore.tasks];
  return { ...created };
}

export async function mockUpdateTask(id: number, payload: TaskInput): Promise<Task> {
  await delay();
  if (!mockStore.tasks.some((t) => t.id === id)) {
    throw new ApiError('Recurso no encontrado', 404);
  }
  mockStore.tasks = mockStore.tasks.map((t) =>
    t.id === id
      ? { ...t, title: payload.title.trim(), due_date: payload.due_date || null, completed: payload.completed }
      : t,
  );
  return { ...mockStore.tasks.find((t) => t.id === id)! };
}

export async function mockDeleteTask(id: number): Promise<void> {
  await delay();
  if (!mockStore.tasks.some((t) => t.id === id)) {
    throw new ApiError('Recurso no encontrado', 404);
  }
  mockStore.tasks = mockStore.tasks.filter((t) => t.id !== id);
}
