import type {
  AiMaterialRequest,
  AiMaterialResponse,
  AttendanceInput,
  AttendanceRecord,
  Classroom,
  ClassroomInput,
  Material,
  MaterialInput,
  Student,
} from '../types/academic';
import { ApiError } from './apiClient';
import { delay, mockStore } from './mockStore';

function assertClassroom(classroomId: number, requireActive = false): Classroom {
  const item = mockStore.classrooms.find((c) => c.id === classroomId);
  if (!item) throw new ApiError('Recurso no encontrado', 404);
  if (requireActive && !item.active) throw new ApiError('Clase archivada', 409);
  return item;
}

export async function mockListClassrooms(includeArchived = false): Promise<Classroom[]> {
  await delay();
  return mockStore.classrooms
    .filter((c) => (includeArchived ? true : c.active))
    .sort((a, b) => a.id - b.id)
    .map((c) => ({ ...c }));
}

export async function mockCreateClassroom(payload: ClassroomInput): Promise<Classroom> {
  await delay();
  const created: Classroom = {
    id: mockStore.nextClassroomId++,
    name: payload.name.trim(),
    grade: payload.grade.trim(),
    description: payload.description?.trim() || null,
    active: true,
  };
  mockStore.classrooms = [...mockStore.classrooms, created];
  return { ...created };
}

export async function mockUpdateClassroom(id: number, payload: ClassroomInput): Promise<Classroom> {
  await delay();
  assertClassroom(id, true);
  mockStore.classrooms = mockStore.classrooms.map((c) =>
    c.id === id ? { ...c, name: payload.name.trim(), grade: payload.grade.trim(), description: payload.description?.trim() || null } : c,
  );
  return { ...mockStore.classrooms.find((c) => c.id === id)! };
}

export async function mockArchiveClassroom(id: number): Promise<void> {
  await delay();
  const item = assertClassroom(id, false);
  item.active = false;
}

export async function mockGetRoster(classroomId: number): Promise<Student[]> {
  await delay();
  assertClassroom(classroomId, false);
  const enrolledIds = new Set(
    mockStore.enrollments.filter((e) => e.classroom_id === classroomId).map((e) => e.student_id),
  );
  return mockStore.students
    .filter((s) => enrolledIds.has(s.id))
    .sort((a, b) => a.first_name.localeCompare(b.first_name) || a.id - b.id)
    .map((s) => ({ ...s }));
}

export async function mockEnrollStudent(classroomId: number, studentId: number): Promise<void> {
  await delay();
  assertClassroom(classroomId, true);
  if (!mockStore.students.some((s) => s.id === studentId)) throw new ApiError('Recurso no encontrado', 404);
  const exists = mockStore.enrollments.some((e) => e.classroom_id === classroomId && e.student_id === studentId);
  if (!exists) mockStore.enrollments = [...mockStore.enrollments, { classroom_id: classroomId, student_id: studentId }];
}

export async function mockUnenrollStudent(classroomId: number, studentId: number): Promise<void> {
  await delay();
  assertClassroom(classroomId, true);
  mockStore.enrollments = mockStore.enrollments.filter(
    (e) => !(e.classroom_id === classroomId && e.student_id === studentId),
  );
}

export async function mockListAttendance(classroomId: number, day?: string): Promise<AttendanceRecord[]> {
  await delay();
  assertClassroom(classroomId, false);
  return mockStore.attendance
    .filter((a) => a.classroom_id === classroomId && (day === undefined || a.day === day))
    .sort((a, b) => b.day.localeCompare(a.day) || a.student_id - b.student_id)
    .map((a) => ({ ...a }));
}

export async function mockSaveAttendance(classroomId: number, payload: AttendanceInput): Promise<AttendanceRecord[]> {
  await delay();
  assertClassroom(classroomId, true);
  const enrolled = new Set(mockStore.enrollments.filter((e) => e.classroom_id === classroomId).map((e) => e.student_id));
  if (payload.entries.some((entry) => !enrolled.has(entry.student_id))) {
    throw new ApiError('Todos los estudiantes deben estar inscritos en la clase', 422);
  }
  const saved: AttendanceRecord[] = [];
  for (const entry of payload.entries) {
    const idx = mockStore.attendance.findIndex(
      (a) => a.classroom_id === classroomId && a.day === payload.day && a.student_id === entry.student_id,
    );
    const notes = entry.notes?.trim() || null;
    if (idx >= 0) {
      mockStore.attendance[idx] = { ...mockStore.attendance[idx], status: entry.status, notes };
      saved.push({ ...mockStore.attendance[idx] });
    } else {
      const created: AttendanceRecord = { id: mockStore.nextAttendanceId++, classroom_id: classroomId, student_id: entry.student_id, day: payload.day, status: entry.status, notes };
      mockStore.attendance = [...mockStore.attendance, created];
      saved.push({ ...created });
    }
  }
  return saved;
}

export async function mockListMaterials(classroomId: number): Promise<Material[]> {
  await delay();
  assertClassroom(classroomId, false);
  return mockStore.materials
    .filter((m) => m.classroom_id === classroomId)
    .sort((a, b) => b.id - a.id)
    .map((m) => ({ ...m }));
}

export async function mockCreateMaterial(classroomId: number, payload: MaterialInput): Promise<Material> {
  await delay();
  assertClassroom(classroomId, true);
  const created: Material = {
    id: mockStore.nextMaterialId++,
    classroom_id: classroomId,
    title: payload.title.trim(),
    description: payload.description?.trim() || null,
    url: payload.url?.trim() || null,
    content: payload.content?.trim() || null,
    created_at: new Date().toISOString(),
  };
  mockStore.materials = [created, ...mockStore.materials];
  return { ...created };
}

export async function mockUpdateMaterial(classroomId: number, materialId: number, payload: MaterialInput): Promise<Material> {
  await delay();
  assertClassroom(classroomId, true);
  if (!mockStore.materials.some((m) => m.id === materialId && m.classroom_id === classroomId)) {
    throw new ApiError('Material no encontrado', 404);
  }
  mockStore.materials = mockStore.materials.map((m) =>
    m.id === materialId
      ? { ...m, title: payload.title.trim(), description: payload.description?.trim() || null, url: payload.url?.trim() || null, content: payload.content?.trim() || null }
      : m,
  );
  return { ...mockStore.materials.find((m) => m.id === materialId)! };
}

export async function mockDeleteMaterial(classroomId: number, materialId: number): Promise<void> {
  await delay();
  assertClassroom(classroomId, true);
  if (!mockStore.materials.some((m) => m.id === materialId && m.classroom_id === classroomId)) {
    throw new ApiError('Material no encontrado', 404);
  }
  mockStore.materials = mockStore.materials.filter((m) => m.id !== materialId);
}

export async function mockGenerateAiMaterial(payload: AiMaterialRequest): Promise<AiMaterialResponse> {
  await delay(320);
  const content = [
    `Borrador pedagógico — ${payload.topic} (${payload.grade})`,
    `Duración estimada: ${payload.minutes} minutos.`,
    '',
    '1. Objetivos de aprendizaje:',
    `- Comprender los conceptos clave de "${payload.topic}" adecuados para ${payload.grade}.`,
    '',
    '2. Desarrollo de la clase:',
    '- Activación de saberes previos (10 min) con preguntas abiertas.',
    '- Explicación guiada con ejemplos cotidianos y resolución paso a paso.',
    '',
    '3. Actividad práctica y evaluación formativa:',
    '- Trabajo colaborativo en parejas y socialización de resultados al cierre.',
  ].join('\n');
  return { content, requires_review: true };
}
