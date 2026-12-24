import styles from '../pages/AttendancePage.module.css';
import type { AttendanceStatus, Student } from '../types/academic';

const STATUS_OPTIONS: Array<{
  value: AttendanceStatus;
  short: string;
  label: string;
  activeClass: string;
}> = [
  { value: 'PRESENT', short: 'P', label: 'Presente', activeClass: styles.statusActiveP },
  { value: 'ABSENT', short: 'A', label: 'Ausente', activeClass: styles.statusActiveA },
  { value: 'LATE', short: 'T', label: 'Tarde', activeClass: styles.statusActiveT },
  { value: 'EXCUSED', short: 'E', label: 'Excusado', activeClass: styles.statusActiveE },
];

interface AttendanceRowProps {
  student: Student;
  status: AttendanceStatus;
  notes: string;
  onStatusChange: (studentId: number, status: AttendanceStatus) => void;
  onNotesChange: (studentId: number, notes: string) => void;
}

export function AttendanceRow({
  student,
  status,
  notes,
  onStatusChange,
  onNotesChange,
}: AttendanceRowProps) {
  const fullName = `${student.first_name} ${student.last_name}`;

  return (
    <li className={styles.rowCard}>
      <div>
        <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{fullName}</div>
        <div className="field-hint">{student.document_number ?? student.email}</div>
      </div>

      <div className={styles.statusGroup} role="group" aria-label={`Asistencia de ${fullName}`}>
        {STATUS_OPTIONS.map((opt) => {
          const isSelected = status === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              title={opt.label}
              aria-label={`${opt.label} para ${fullName}`}
              aria-pressed={isSelected}
              className={`${styles.statusBtn} ${isSelected ? opt.activeClass : ''}`}
              onClick={() => onStatusChange(student.id, opt.value)}
            >
              {opt.short}
            </button>
          );
        })}
      </div>

      <input
        type="text"
        aria-label={`Nota para ${fullName}`}
        className="field-input"
        placeholder="Novedad u observación (opcional)..."
        value={notes}
        onChange={(e) => onNotesChange(student.id, e.target.value)}
      />
    </li>
  );
}
