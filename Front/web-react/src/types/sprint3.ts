import type { AttendanceStatus, Material, MaterialInput, Task, TaskInput } from './academic';

export type { AttendanceStatus, Material, Task };
export type MaterialPayload = MaterialInput;
export type TaskPayload = TaskInput;
export type TaskUpdatePayload = TaskInput;

export interface AttendanceReportItem {
  student_id: number;
  student_name: string;
  email: string;
  PRESENT: number;
  ABSENT: number;
  LATE: number;
  EXCUSED: number;
  total: number;
  attendance_rate: number;
}

export interface AttendanceReportResponse {
  classroom_id: number;
  classroom_name: string;
  from_date: string | null;
  to_date: string | null;
  total_records: number;
  items: AttendanceReportItem[];
}
