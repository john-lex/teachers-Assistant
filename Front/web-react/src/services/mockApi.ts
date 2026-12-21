import type { AuthResponse, LoginRequest, RegisterRequest, User } from '../types/auth';
import type { Course, DashboardSummary, Student, Subject } from '../types/academic';
import type { Deliverable } from '../types/deliverable';
import type { GlobalInstitutionFilter, Institution, InstitutionPayload } from '../types/institution';
import { ApiError } from './apiClient';

interface MockUserRecord {
  user: User;
  password: string;
}

function addDaysIso(daysFromToday: number): string {
  const target = new Date();
  target.setDate(target.getDate() + daysFromToday);
  return target.toISOString().slice(0, 10);
}

const DEMO_USERS: MockUserRecord[] = [
  {
    user: {
      id: 1,
      full_name: 'Prof. Laura Martínez',
      email: 'docente@teacherassistant.edu.co',
      role: 'DOCENTE',
      is_active: true,
    },
    password: 'Docente2026*',
  },
];

let institutionsStore: Institution[] = [
  {
    id: 1,
    teacher_id: 1,
    name: 'Colegio San José',
    shift: 'MANANA',
    scale_min: 1.0,
    scale_max: 5.0,
    passing_score: 3.0,
    color_hex: '#5B4B8A',
  },
  {
    id: 2,
    teacher_id: 1,
    name: 'Liceo Moderno',
    shift: 'TARDE',
    scale_min: 1.0,
    scale_max: 5.0,
    passing_score: 3.5,
    color_hex: '#0F766E',
  },
];

const coursesStore: Course[] = [
  { id: 101, institution_id: 1, name: '5B', level: 'PRIMARIA', academic_year: 2026 },
  { id: 102, institution_id: 1, name: '6A', level: 'SECUNDARIA', academic_year: 2026 },
  { id: 201, institution_id: 2, name: '9A', level: 'SECUNDARIA', academic_year: 2026 },
  { id: 202, institution_id: 2, name: '10B', level: 'SECUNDARIA', academic_year: 2026 },
];

const subjectsStore: Subject[] = [
  { id: 1001, course_id: 101, teacher_id: 1, name: 'Matemáticas', weekly_hours: 5 },
  { id: 1002, course_id: 101, teacher_id: 1, name: 'Geometría', weekly_hours: 2 },
  { id: 1003, course_id: 102, teacher_id: 1, name: 'Matemáticas', weekly_hours: 4 },
  { id: 2001, course_id: 201, teacher_id: 1, name: 'Álgebra', weekly_hours: 4 },
  { id: 2002, course_id: 202, teacher_id: 1, name: 'Física', weekly_hours: 4 },
];

const studentsStore: Student[] = [
  { id: 1, course_id: 101, document_number: '104501', full_name: 'Sofía Ramírez', guardian_name: 'Carlos Ramírez', guardian_phone: '3001112233' },
  { id: 2, course_id: 101, document_number: '104502', full_name: 'Mateo Gómez', guardian_name: 'Elena Gómez', guardian_phone: '3002223344' },
  { id: 3, course_id: 102, document_number: '104503', full_name: 'Valentina Torres', guardian_name: 'Ana Torres', guardian_phone: '3003334455' },
  { id: 4, course_id: 102, document_number: '104504', full_name: 'Santiago Rojas', guardian_name: 'Luis Rojas', guardian_phone: '3004445566' },
  { id: 5, course_id: 201, document_number: '204501', full_name: 'Camila Herrera', guardian_name: 'Marta Herrera', guardian_phone: '3101112233' },
  { id: 6, course_id: 201, document_number: '204502', full_name: 'Nicolás Vargas', guardian_name: 'Jorge Vargas', guardian_phone: '3102223344' },
  { id: 7, course_id: 202, document_number: '204503', full_name: 'Isabella Castro', guardian_name: 'Diana Castro', guardian_phone: '3103334455' },
];

const deliverablesStore: Deliverable[] = [
  {
    id: 1,
    teacher_id: 1,
    institution_id: 1,
    title: 'Subir planilla de notas Periodo 1',
    description: 'Consolidado de Matemáticas y Geometría de 5B y 6A.',
    category: 'ENTREGA_COLEGIO',
    due_date: addDaysIso(2),
    priority: 'ALTA',
    status: 'PENDIENTE',
  },
  {
    id: 2,
    teacher_id: 1,
    institution_id: 2,
    title: 'Comité de evaluación 9A y 10B',
    description: 'Revisión de casos académicos y citaciones de acudientes.',
    category: 'REUNION',
    due_date: addDaysIso(4),
    priority: 'ALTA',
    status: 'EN_PROGRESO',
  },
  {
    id: 3,
    teacher_id: 1,
    institution_id: 1,
    title: 'Taller práctico de fracciones',
    description: 'Preparar guía impresa para grado 5B.',
    category: 'CLASE',
    due_date: addDaysIso(6),
    priority: 'MEDIA',
    status: 'PENDIENTE',
  },
  {
    id: 4,
    teacher_id: 1,
    institution_id: 2,
    title: 'Reporte mensual de asistencia',
    description: 'Exportar CSV de inasistencias de la jornada tarde.',
    category: 'ENTREGA_COLEGIO',
    due_date: addDaysIso(9),
    priority: 'MEDIA',
    status: 'PENDIENTE',
  },
  {
    id: 5,
    teacher_id: 1,
    institution_id: null,
    title: 'Actualización de planeador semanal',
    description: 'Unificar objetivos de aprendizaje para ambos colegios.',
    category: 'CLASE',
    due_date: addDaysIso(12),
    priority: 'BAJA',
    status: 'ENTREGADO',
  },
];

let activeUserId = 1;
let nextInstitutionId = 3;

function delay(ms = 180): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function enrichInstitution(institution: Institution): Institution {
  const courses = coursesStore.filter((c) => c.institution_id === institution.id);
  const courseIds = new Set(courses.map((c) => c.id));
  const studentsCount = studentsStore.filter((s) => courseIds.has(s.course_id)).length;
  return {
    ...institution,
    courses_count: courses.length,
    students_count: studentsCount,
  };
}

export async function mockLogin(payload: LoginRequest): Promise<AuthResponse> {
  await delay();
  const normalizedEmail = payload.email.trim().toLowerCase();
  const found = DEMO_USERS.find(
    (entry) => entry.user.email.toLowerCase() === normalizedEmail && entry.password === payload.password,
  );
  if (!found) {
    throw new ApiError('Correo o contraseña incorrectos. Verifica tus credenciales.', 401, 'ERR_AUTH');
  }
  activeUserId = found.user.id;
  return {
    access_token: `mock-jwt-${found.user.id}-${Date.now()}`,
    token_type: 'bearer',
    user: { ...found.user },
  };
}

export async function mockRegister(payload: RegisterRequest): Promise<AuthResponse> {
  await delay();
  const normalizedEmail = payload.email.trim().toLowerCase();
  const exists = DEMO_USERS.some((entry) => entry.user.email.toLowerCase() === normalizedEmail);
  if (exists) {
    throw new ApiError('Ya existe una cuenta registrada con ese correo.', 409, 'ERR_DUPLICATE_EMAIL');
  }
  const newUser: User = {
    id: DEMO_USERS.length + 1,
    full_name: payload.full_name.trim(),
    email: normalizedEmail,
    role: 'DOCENTE',
    is_active: true,
  };
  DEMO_USERS.push({ user: newUser, password: payload.password });
  activeUserId = newUser.id;
  return {
    access_token: `mock-jwt-${newUser.id}-${Date.now()}`,
    token_type: 'bearer',
    user: { ...newUser },
  };
}

export async function mockLogout(): Promise<void> {
  await delay(80);
}

export async function mockGetMe(): Promise<User> {
  await delay(100);
  const found = DEMO_USERS.find((entry) => entry.user.id === activeUserId) ?? DEMO_USERS[0];
  return { ...found.user };
}

export async function mockGetInstitutions(): Promise<Institution[]> {
  await delay();
  return institutionsStore.map(enrichInstitution);
}

export async function mockCreateInstitution(payload: InstitutionPayload): Promise<Institution> {
  await delay();
  const created: Institution = {
    id: nextInstitutionId++,
    teacher_id: activeUserId,
    ...payload,
    name: payload.name.trim(),
  };
  institutionsStore = [...institutionsStore, created];
  return enrichInstitution(created);
}

export async function mockUpdateInstitution(id: number, payload: InstitutionPayload): Promise<Institution> {
  await delay();
  const exists = institutionsStore.some((item) => item.id === id);
  if (!exists) {
    throw new ApiError('El colegio solicitado no existe.', 404, 'ERR_NOT_FOUND');
  }
  institutionsStore = institutionsStore.map((item) =>
    item.id === id ? { ...item, ...payload, name: payload.name.trim() } : item,
  );
  const updated = institutionsStore.find((item) => item.id === id)!;
  return enrichInstitution(updated);
}

export async function mockDeleteInstitution(id: number): Promise<void> {
  await delay();
  institutionsStore = institutionsStore.filter((item) => item.id !== id);
}

export async function mockGetDashboardSummary(
  institutionId: GlobalInstitutionFilter = 'ALL',
): Promise<DashboardSummary> {
  await delay();
  const scopedInstitutions =
    institutionId === 'ALL'
      ? institutionsStore
      : institutionsStore.filter((inst) => inst.id === institutionId);

  const instMap = new Map(institutionsStore.map((inst) => [inst.id, inst]));
  const scopedInstIds = new Set(scopedInstitutions.map((inst) => inst.id));
  const scopedCourses = coursesStore.filter((c) => scopedInstIds.has(c.institution_id));
  const scopedCourseIds = new Set(scopedCourses.map((c) => c.id));
  const scopedSubjects = subjectsStore.filter((s) => scopedCourseIds.has(s.course_id));
  const scopedStudents = studentsStore.filter((st) => scopedCourseIds.has(st.course_id));

  const scopedDeliverables = deliverablesStore.filter(
    (d) => institutionId === 'ALL' || d.institution_id === institutionId || d.institution_id === null,
  );
  const pendingCount = scopedDeliverables.filter((d) => d.status !== 'ENTREGADO').length;
  const upcoming = [...scopedDeliverables]
    .filter((d) => d.status !== 'ENTREGADO')
    .sort((a, b) => a.due_date.localeCompare(b.due_date))
    .slice(0, 5)
    .map((d) => {
      const inst = d.institution_id !== null ? instMap.get(d.institution_id) : undefined;
      return {
        ...d,
        institution_name: inst?.name ?? 'General',
        institution_color: inst?.color_hex ?? '#5B4B8A',
      };
    });

  return {
    institutions_count: scopedInstitutions.length,
    classes_count: scopedSubjects.length,
    students_count: scopedStudents.length,
    pending_deliverables_count: pendingCount,
    today_attendance_rate: scopedStudents.length > 0 ? 94 : 0,
    upcoming_deliverables: upcoming,
  };
}
