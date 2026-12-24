import styles from '../pages/AttendancePage.module.css';
import type { AttendanceStatus, Student } from '../types/academic';
import { AttendanceRow } from './AttendanceRow';

export interface AttendanceDraftEntry {
  status: AttendanceStatus;
  notes: string;
}

function countDraftStatuses(
  students: Student[],
  draft: Record<number, AttendanceDraftEntry>,
): Record<AttendanceStatus, number> {
  const counts: Record<AttendanceStatus, number> = {
    PRESENT: 0,
    ABSENT: 0,
    LATE: 0,
    EXCUSED: 0,
  };
  for (const st of students) {
    const status = draft[st.id]?.status ?? 'PRESENT';
    counts[status] += 1;
  }
  return counts;
}

interface AttendanceSheetProps {
  students: Student[];
  draft: Record<number, AttendanceDraftEntry>;
  saving: boolean;
  onStatusChange: (studentId: number, status: AttendanceStatus) => void;
  onNotesChange: (studentId: number, notes: string) => void;
  onMarkAllPresent: () => void;
  onSave: () => void;
}

export function AttendanceSheet({
  students,
  draft,
  saving,
  onStatusChange,
  onNotesChange,
  onMarkAllPresent,
  onSave,
}: AttendanceSheetProps) {
  const counts = countDraftStatuses(students, draft);

  return (
    <div className="card fade-up">
      <div className={styles.toolbar}>
        <div className={styles.counters}>
          <span className="badge" style={{ background: 'var(--color-success-bg)', color: 'var(--color-success-fg)' }}>P: {counts.PRESENT}</span>
          <span className="badge" style={{ background: 'var(--color-danger-bg)', color: 'var(--color-danger-fg)' }}>A: {counts.ABSENT}</span>
          <span className="badge" style={{ background: 'var(--color-warning-bg)', color: 'var(--color-warning-fg)' }}>T: {counts.LATE}</span>
          <span className="badge" style={{ background: 'var(--color-info-bg)', color: 'var(--color-info-fg)' }}>E: {counts.EXCUSED}</span>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={onMarkAllPresent} disabled={saving}>
            Todos presentes
          </button>
          <button type="button" className="btn btn-primary" onClick={onSave} disabled={saving}>
            {saving ? 'Guardando...' : 'Guardar asistencia'}
          </button>
        </div>
      </div>

      <ul className={styles.rowsList}>
        {students.map((st) => (
          <AttendanceRow
            key={st.id}
            student={st}
            status={draft[st.id]?.status ?? 'PRESENT'}
            notes={draft[st.id]?.notes ?? ''}
            onStatusChange={onStatusChange}
            onNotesChange={onNotesChange}
          />
        ))}
      </ul>
    </div>
  );
}
