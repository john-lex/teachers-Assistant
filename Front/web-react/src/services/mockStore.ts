import type { AttendanceRecord, Classroom, Material, Student, Task } from '../types/academic';
import type { Teacher } from '../types/auth';

export interface MockTeacherRecord {
  teacher: Teacher;
  password: string;
}

export interface MockEnrollment {
  classroom_id: number;
  student_id: number;
}

export function addDaysIso(daysFromToday: number): string {
  const target = new Date();
  target.setDate(target.getDate() + daysFromToday);
  return target.toISOString().slice(0, 10);
}

export function delay(ms = 140): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

const nowIso = new Date().toISOString();

export const mockStore = {
  activeTeacherId: 1,
  nextClassroomId: 5,
  nextStudentId: 8,
  nextAttendanceId: 7,
  nextMaterialId: 4,
  nextTaskId: 5,
  teachers: [
    {
      teacher: {
        id: 1,
        name: 'Prof. Laura Martínez',
        email: 'docente@teacherassistant.edu.co',
      },
      password: 'Docente2026*',
    },
  ] as MockTeacherRecord[],
  classrooms: [
    {
      id: 1,
      name: 'Matemáticas 5B',
      grade: '5° Primaria',
      description: 'Pensamiento numérico, fracciones y resolución de problemas.',
      active: true,
    },
    {
      id: 2,
      name: 'Álgebra 9A',
      grade: '9° Secundaria',
      description: 'Ecuaciones lineales, sistemas 2x2 y funciones.',
      active: true,
    },
    {
      id: 3,
      name: 'Física 10B',
      grade: '10° Secundaria',
      description: 'Cinemática, leyes de Newton y prácticas de laboratorio.',
      active: true,
    },
    {
      id: 4,
      name: 'Geometría 2025',
      grade: '6° Secundaria',
      description: 'Clase cerrada del periodo anterior.',
      active: false,
    },
  ] as Classroom[],
  students: [
    { id: 1, first_name: 'Sofía', last_name: 'Ramírez', email: 'sofia.ramirez@estudiantes.edu.co', document_number: '104501', created_at: nowIso },
    { id: 2, first_name: 'Mateo', last_name: 'Gómez', email: 'mateo.gomez@estudiantes.edu.co', document_number: '104502', created_at: nowIso },
    { id: 3, first_name: 'Valentina', last_name: 'Torres', email: 'valentina.torres@estudiantes.edu.co', document_number: '104503', created_at: nowIso },
    { id: 4, first_name: 'Santiago', last_name: 'Rojas', email: 'santiago.rojas@estudiantes.edu.co', document_number: '104504', created_at: nowIso },
    { id: 5, first_name: 'Camila', last_name: 'Herrera', email: 'camila.herrera@estudiantes.edu.co', document_number: '204501', created_at: nowIso },
    { id: 6, first_name: 'Nicolás', last_name: 'Vargas', email: 'nicolas.vargas@estudiantes.edu.co', document_number: '204502', created_at: nowIso },
    { id: 7, first_name: 'Isabella', last_name: 'Castro', email: 'isabella.castro@estudiantes.edu.co', document_number: null, created_at: nowIso },
  ] as Student[],
  enrollments: [
    { classroom_id: 1, student_id: 1 },
    { classroom_id: 1, student_id: 2 },
    { classroom_id: 1, student_id: 3 },
    { classroom_id: 2, student_id: 4 },
    { classroom_id: 2, student_id: 5 },
    { classroom_id: 2, student_id: 6 },
    { classroom_id: 3, student_id: 6 },
    { classroom_id: 3, student_id: 7 },
  ] as MockEnrollment[],
  attendance: [
    { id: 1, classroom_id: 1, student_id: 1, day: addDaysIso(-1), status: 'PRESENT', notes: null },
    { id: 2, classroom_id: 1, student_id: 2, day: addDaysIso(-1), status: 'LATE', notes: 'Llegó 10 min tarde' },
    { id: 3, classroom_id: 1, student_id: 3, day: addDaysIso(-1), status: 'PRESENT', notes: null },
    { id: 4, classroom_id: 1, student_id: 1, day: addDaysIso(0), status: 'PRESENT', notes: null },
    { id: 5, classroom_id: 1, student_id: 2, day: addDaysIso(0), status: 'EXCUSED', notes: 'Cita médica' },
    { id: 6, classroom_id: 2, student_id: 5, day: addDaysIso(-1), status: 'ABSENT', notes: 'Sin excusa' },
  ] as AttendanceRecord[],
  materials: [
    {
      id: 1,
      classroom_id: 1,
      title: 'Guía ilustrada de fracciones equivalentes',
      description: 'Ejercicios prácticos para trabajar en equipos de 3 estudiantes.',
      url: 'https://es.khanacademy.org/math/arithmetic/fraction-arithmetic',
      content: 'Objetivo: identificar fracciones equivalentes mediante representaciones visuales y recta numérica.',
      created_at: nowIso,
    },
    {
      id: 2,
      classroom_id: 2,
      title: 'Taller de sistemas lineales 2x2',
      description: 'Problemas aplicados a costos y mezclas.',
      url: null,
      content: '1. Resuelve por sustitución: 2x + y = 9; x - y = 3.\n2. Plantea el sistema para dos tarifas de transporte.',
      created_at: nowIso,
    },
    {
      id: 3,
      classroom_id: 3,
      title: 'Simulador interactivo de fuerzas y movimiento',
      description: 'Laboratorio virtual PhET sobre la segunda ley de Newton.',
      url: 'https://phet.colorado.edu/es/simulations/forces-and-motion-basics',
      content: null,
      created_at: nowIso,
    },
  ] as Material[],
  tasks: [
    { id: 1, title: 'Subir guía de fracciones para 5B', due_date: addDaysIso(2), completed: false },
    { id: 2, title: 'Revisar excusas médicas de asistencia', due_date: addDaysIso(1), completed: false },
    { id: 3, title: 'Preparar rúbrica de laboratorio de Física 10B', due_date: addDaysIso(5), completed: false },
    { id: 4, title: 'Cerrar acta de Geometría 2025', due_date: addDaysIso(-3), completed: true },
  ] as Task[],
};
