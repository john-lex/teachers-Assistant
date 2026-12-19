import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AttendanceHistoryPanel } from '../components/AttendanceHistoryPanel';
import { AttendanceSheet, type AttendanceDraftEntry } from '../components/AttendanceSheet';
import { EmptyView, ErrorView, LoadingView } from '../components/StateFeedback';
import { useClassrooms } from '../context/ClassroomContext';
import { attendanceService } from '../services/attendance.service';
import { classroomsService } from '../services/classrooms.service';
import type { AttendanceRecord, Student } from '../types/academic';
import styles from './AttendancePage.module.css';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function buildDraftMap(students: Student[], existing: AttendanceRecord[]): Record<number, AttendanceDraftEntry> {
  const existingByStudent = new Map(existing.map((r) => [r.student_id, r]));
  const map: Record<number, AttendanceDraftEntry> = {};
  for (const st of students) {
    const rec = existingByStudent.get(st.id);
    map[st.id] = { status: rec?.status ?? 'PRESENT', notes: rec?.notes ?? '' };
  }
  return map;
}

export function AttendancePage() {
  const { classrooms, activeClassroomId, setActiveClassroomId } = useClassrooms();
  const navigate = useNavigate();

  const [day, setDay] = useState<string>(todayIso);
  const [students, setStudents] = useState<Student[]>([]);
  const [history, setHistory] = useState<AttendanceRecord[]>([]);
  const [draft, setDraft] = useState<Record<number, AttendanceDraftEntry>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadSheet = useCallback(async (classroomId: number, targetDay: string, signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const [roster, dayRecords, allRecords] = await Promise.all([
        classroomsService.getRoster(classroomId, signal),
        attendanceService.listAttendance(classroomId, targetDay, signal),
        attendanceService.listAttendance(classroomId, undefined, signal),
      ]);
      setStudents(roster);
      setDraft(buildDraftMap(roster, dayRecords));
      setHistory(allRecords);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'No fue posible cargar la planilla de asistencia.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeClassroomId === null) {
      setStudents([]);
      setHistory([]);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    void loadSheet(activeClassroomId, day, controller.signal);
    return () => controller.abort();
  }, [activeClassroomId, day, loadSheet]);

  const handleSave = async () => {
    if (activeClassroomId === null) return;
    setSaving(true);
    setFeedback(null);
    setError(null);
    try {
      await attendanceService.saveAttendance(activeClassroomId, {
        day,
        entries: students.map((st) => ({
          student_id: st.id,
          status: draft[st.id]?.status ?? 'PRESENT',
          notes: draft[st.id]?.notes.trim() || null,
        })),
      });
      setHistory(await attendanceService.listAttendance(activeClassroomId));
      setFeedback(`Asistencia guardada correctamente para el ${day}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar la asistencia.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>Control de Asistencia</h1>
          <p className="field-hint">Registro diario por clase (P/A/T/E), novedades e historial.</p>
        </div>
      </div>

      <div className={`card ${styles.controlsBar}`}>
        <select aria-label="Clase" className="field-input" value={activeClassroomId !== null ? String(activeClassroomId) : ''} onChange={(e) => { setFeedback(null); setActiveClassroomId(Number(e.target.value)); }} disabled={classrooms.length === 0}>
          {classrooms.map((c) => <option key={c.id} value={String(c.id)}>{c.name} ({c.grade})</option>)}
        </select>
        <input type="date" aria-label="Fecha de asistencia" className="field-input" value={day} onChange={(e) => { setFeedback(null); setDay(e.target.value); }} />
      </div>

      {feedback ? <div className={styles.successBanner} role="status">{feedback}</div> : null}

      {loading ? <LoadingView message="Cargando planilla de asistencia..." /> : error ? <ErrorView message={error} onRetry={() => { if (activeClassroomId !== null) void loadSheet(activeClassroomId, day); }} /> : activeClassroomId === null ? (
        <EmptyView title="No hay clases activas" description="Crea una clase primero para empezar a registrar asistencia." actionLabel="Ir a Mis Clases" onAction={() => navigate('/classrooms')} />
      ) : students.length === 0 ? (
        <EmptyView title="No hay estudiantes inscritos en esta clase" description="Inscribe estudiantes desde Mis Clases → Inscritos para poder tomar lista." actionLabel="Ir a Mis Clases" onAction={() => navigate('/classrooms')} />
      ) : (
        <div className={styles.layoutGrid}>
          <AttendanceSheet
            students={students}
            draft={draft}
            saving={saving}
            onStatusChange={(id, status) => setDraft((prev) => ({ ...prev, [id]: { ...prev[id], status } }))}
            onNotesChange={(id, notes) => setDraft((prev) => ({ ...prev, [id]: { ...prev[id], notes } }))}
            onMarkAllPresent={() => setDraft((prev) => Object.fromEntries(students.map((st) => [st.id, { status: 'PRESENT', notes: prev[st.id]?.notes ?? '' }])))}
            onSave={() => void handleSave()}
          />
          <AttendanceHistoryPanel records={history} activeDay={day} onSelectDay={(d) => { setFeedback(null); setDay(d); }} />
        </div>
      )}
    </section>
  );
}
