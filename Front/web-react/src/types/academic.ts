import type { Deliverable } from './deliverable';

export type CourseLevel = 'PRIMARIA' | 'SECUNDARIA';

export interface Course {
  id: number;
  institution_id: number;
  name: string;
  level: CourseLevel;
  academic_year: number;
}

export interface Subject {
  id: number;
  course_id: number;
  teacher_id?: number;
  name: string;
  weekly_hours: number;
}

export interface Student {
  id: number;
  course_id: number;
  document_number: string;
  full_name: string;
  guardian_name: string;
  guardian_phone: string;
  notes?: string;
}

export type AttendanceStatus = 'PRESENTE' | 'AUSENTE' | 'TARDE' | 'EXCUSADO';

export interface AttendanceRecord {
  id: number;
  student_id: number;
  subject_id: number;
  attendance_date: string;
  status: AttendanceStatus;
  observation?: string;
}

export type PerformanceLevel = 'BAJO' | 'BASICO' | 'ALTO' | 'SUPERIOR';

export interface GradeRecord {
  id: number;
  student_id: number;
  subject_id: number;
  period: 1 | 2 | 3 | 4;
  score: number;
  performance_level: PerformanceLevel;
  updated_at?: string;
}

export interface StudyMaterial {
  id: number;
  subject_id: number;
  title: string;
  description?: string;
  resource_url: string;
  created_at?: string;
}

export interface DashboardSummary {
  institutions_count: number;
  classes_count: number;
  students_count: number;
  pending_deliverables_count: number;
  today_attendance_rate?: number;
  upcoming_deliverables: Deliverable[];
}
