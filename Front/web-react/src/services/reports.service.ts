import { env } from '../config/env';
import type { AttendanceRecord, Student } from '../types/academic';
import type { AttendanceReportItem, AttendanceReportResponse } from '../types/sprint3';
import { apiRequest, apiRequestText } from './apiClient';
import { attendanceService } from './attendance.service';
import { classroomsService } from './classrooms.service';

function isWithinDateRange(day: string, fromDate?: string, toDate?: string): boolean {
  if (fromDate && day < fromDate) return false;
  if (toDate && day > toDate) return false;
  return true;
}

function buildReportQuery(fromDate?: string, toDate?: string): string {
  const params = new URLSearchParams();
  if (fromDate) params.set('from_date', fromDate);
  if (toDate) params.set('to_date', toDate);
  const query = params.toString();
  return query ? `?${query}` : '';
}

function buildStudentReportItem(student: Student, records: AttendanceRecord[]): AttendanceReportItem {
  const counts = { PRESENT: 0, ABSENT: 0, LATE: 0, EXCUSED: 0 };
  for (const rec of records) {
    if (rec.student_id === student.id) {
      counts[rec.status] += 1;
    }
  }
  const total = counts.PRESENT + counts.ABSENT + counts.LATE + counts.EXCUSED;
  const attended = counts.PRESENT + counts.LATE + counts.EXCUSED;
  const rate = total > 0 ? Math.round((attended / total) * 100) : 0;

  return {
    student_id: student.id,
    student_name: `${student.first_name} ${student.last_name}`,
    email: student.email,
    ...counts,
    total,
    attendance_rate: rate,
  };
}

function escapeCsvCell(raw: string | number): string {
  const str = String(raw);
  // ISO 27001: prevent CSV formula injection in spreadsheet apps
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildAttendanceCsv(report: AttendanceReportResponse): string {
  const header = ['Estudiante', 'Correo', 'PRESENT', 'ABSENT', 'LATE', 'EXCUSED', 'Total', '% Asistencia'];
  const lines = [header.join(',')];
  for (const item of report.items) {
    lines.push(
      [
        escapeCsvCell(item.student_name),
        escapeCsvCell(item.email),
        item.PRESENT,
        item.ABSENT,
        item.LATE,
        item.EXCUSED,
        item.total,
        `${item.attendance_rate}%`,
      ].join(','),
    );
  }
  return `\uFEFF${lines.join('\r\n')}`;
}

function triggerCsvDownload(csv: string, classroomId: number): void {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const objectUrl = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = `asistencia_salon_${classroomId}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export const reportsService = {
  async getClassroomAttendanceReport(
    classroomId: number,
    classroomName: string,
    fromDate?: string,
    toDate?: string,
    signal?: AbortSignal,
  ): Promise<AttendanceReportResponse> {
    if (!env.useMock) {
      const query = buildReportQuery(fromDate, toDate);
      return apiRequest<AttendanceReportResponse>(
        `/api/classrooms/${classroomId}/reports/attendance${query}`,
        { signal },
      );
    }

    const [roster, allAttendance] = await Promise.all([
      classroomsService.getRoster(classroomId, signal),
      attendanceService.listAttendance(classroomId, undefined, signal),
    ]);

    const filtered = allAttendance.filter((rec) => isWithinDateRange(rec.day, fromDate, toDate));
    const items = roster.map((student) => buildStudentReportItem(student, filtered));

    return {
      classroom_id: classroomId,
      classroom_name: classroomName,
      from_date: fromDate || null,
      to_date: toDate || null,
      total_records: filtered.length,
      items,
    };
  },

  async downloadClassroomAttendanceCsv(
    classroomId: number,
    classroomName: string,
    fromDate?: string,
    toDate?: string,
  ): Promise<void> {
    if (!env.useMock) {
      const query = buildReportQuery(fromDate, toDate);
      const csv = await apiRequestText(
        `/api/classrooms/${classroomId}/reports/attendance/csv${query}`,
      );
      triggerCsvDownload(csv, classroomId);
      return;
    }

    const report = await reportsService.getClassroomAttendanceReport(
      classroomId,
      classroomName,
      fromDate,
      toDate,
    );
    triggerCsvDownload(buildAttendanceCsv(report), classroomId);
  },
};
