export interface Student {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  document_number: string | null;
  created_at: string;
}

export interface StudentInput {
  first_name: string;
  last_name: string;
  email: string;
  document_number: string | null;
}

export interface Classroom {
  id: number;
  name: string;
  grade: string;
  description: string | null;
  active: boolean;
}

export interface ClassroomInput {
  name: string;
  grade: string;
  description: string | null;
}

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';

export interface AttendanceEntry {
  student_id: number;
  status: AttendanceStatus;
  notes: string | null;
}

export interface AttendanceInput {
  day: string;
  entries: AttendanceEntry[];
}

export interface AttendanceRecord {
  id: number;
  classroom_id: number;
  student_id: number;
  day: string;
  status: AttendanceStatus;
  notes: string | null;
}

export interface Material {
  id: number;
  classroom_id: number;
  title: string;
  description: string | null;
  url: string | null;
  content: string | null;
  created_at: string;
}

export interface MaterialInput {
  title: string;
  description: string | null;
  url: string | null;
  content: string | null;
}

export interface Task {
  id: number;
  title: string;
  due_date: string | null;
  completed: boolean;
}

export interface TaskInput {
  title: string;
  due_date: string | null;
  completed: boolean;
}

export interface DashboardStats {
  teacher_name: string;
  classes: number;
  students: number;
  pending: number;
}

export interface AiMaterialRequest {
  topic: string;
  grade: string;
  minutes: number;
}

export interface AiMaterialResponse {
  content: string;
  requires_review: boolean;
}
