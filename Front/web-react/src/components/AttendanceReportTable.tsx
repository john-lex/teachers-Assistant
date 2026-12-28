import styles from '../pages/ReportsPage.module.css';
import type { AttendanceReportItem } from '../types/sprint3';

interface AttendanceReportTableProps {
  items: AttendanceReportItem[];
  classroomName: string;
}

export function AttendanceReportTable({ items, classroomName }: AttendanceReportTableProps) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby="attendance-report-caption"
      className={`card fade-up ${styles.tableRegion}`}
    >
      <table className={styles.table}>
        <caption id="attendance-report-caption" className="visually-hidden">
          Resumen de asistencia del salón {classroomName}
        </caption>
        <thead>
          <tr>
            <th>Estudiante</th>
            <th>Presente</th>
            <th>Ausente</th>
            <th>Tarde</th>
            <th>Excusado</th>
            <th>% Asistencia</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.student_id}>
              <th scope="row">
                <div>{item.student_name}</div>
                <div className="field-hint">{item.email}</div>
              </th>
              <td data-label="Presente">
                <span className="badge" style={{ background: 'var(--color-success-bg)', color: 'var(--color-success-fg)' }}>
                  {item.PRESENT}
                </span>
              </td>
              <td data-label="Ausente">
                <span className="badge" style={{ background: 'var(--color-danger-bg)', color: 'var(--color-danger-fg)' }}>
                  {item.ABSENT}
                </span>
              </td>
              <td data-label="Tarde">
                <span className="badge" style={{ background: 'var(--color-warning-bg)', color: 'var(--color-warning-fg)' }}>
                  {item.LATE}
                </span>
              </td>
              <td data-label="Excusado">
                <span className="badge" style={{ background: 'var(--color-info-bg)', color: 'var(--color-info-fg)' }}>
                  {item.EXCUSED}
                </span>
              </td>
              <td data-label="% Asistencia">
                <strong>{item.total > 0 ? `${item.attendance_rate}%` : 'Sin datos'}</strong>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
