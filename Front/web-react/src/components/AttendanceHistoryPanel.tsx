import styles from '../pages/AttendancePage.module.css';
import type { AttendanceRecord } from '../types/academic';

interface DaySummary {
  day: string;
  present: number;
  absent: number;
  late: number;
  excused: number;
}

function summarizeByDay(records: AttendanceRecord[]): DaySummary[] {
  const grouped = new Map<string, DaySummary>();
  for (const rec of records) {
    const entry = grouped.get(rec.day) ?? { day: rec.day, present: 0, absent: 0, late: 0, excused: 0 };
    if (rec.status === 'PRESENT') entry.present += 1;
    else if (rec.status === 'ABSENT') entry.absent += 1;
    else if (rec.status === 'LATE') entry.late += 1;
    else entry.excused += 1;
    grouped.set(rec.day, entry);
  }
  return [...grouped.values()].sort((a, b) => b.day.localeCompare(a.day)).slice(0, 7);
}

interface AttendanceHistoryPanelProps {
  records: AttendanceRecord[];
  activeDay: string;
  onSelectDay: (day: string) => void;
}

export function AttendanceHistoryPanel({ records, activeDay, onSelectDay }: AttendanceHistoryPanelProps) {
  const summaries = summarizeByDay(records);

  return (
    <aside className="card fade-up" style={{ padding: '1.1rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      <div>
        <h2 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Historial reciente</h2>
        <p className="field-hint">Haz clic en una fecha para revisarla o corregirla.</p>
      </div>

      {summaries.length === 0 ? (
        <p className="field-hint">Aún no hay registros guardados para esta clase.</p>
      ) : (
        <ul className={styles.historyList}>
          {summaries.map((item) => (
            <li key={item.day}>
              <button
                type="button"
                className={`${styles.historyBtn} ${item.day === activeDay ? styles.historyBtnActive : ''}`}
                onClick={() => onSelectDay(item.day)}
              >
                <strong style={{ fontSize: '0.9rem' }}>{item.day}</strong>
                <span className="field-hint">
                  P: {item.present} · A: {item.absent} · T: {item.late} · E: {item.excused}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
