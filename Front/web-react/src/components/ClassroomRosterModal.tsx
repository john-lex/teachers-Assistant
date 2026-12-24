import { useCallback, useEffect, useRef, useState } from 'react';
import pageStyles from '../pages/ClassroomsPage.module.css';
import { classroomsService } from '../services/classrooms.service';
import { studentsService } from '../services/students.service';
import type { Classroom, Student } from '../types/academic';
import dialogStyles from './Dialog.module.css';
import { CloseIcon } from './Icons';
import { ErrorView, LoadingView } from './StateFeedback';

interface ClassroomRosterModalProps {
  classroom: Classroom | null;
  onClose: () => void;
}

export function ClassroomRosterModal({ classroom, onClose }: ClassroomRosterModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [roster, setRoster] = useState<Student[]>([]);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadData = useCallback(async (classroomId: number, signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const [enrolledList, studentList] = await Promise.all([
        classroomsService.getRoster(classroomId, signal),
        studentsService.listStudents('', signal),
      ]);
      setRoster(enrolledList);
      setAllStudents(studentList);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'No fue posible cargar la lista de inscritos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (classroom && !dialog.open) dialog.showModal();
    else if (!classroom && dialog.open) dialog.close();
  }, [classroom]);

  useEffect(() => {
    if (!classroom) return;
    const controller = new AbortController();
    void loadData(classroom.id, controller.signal);
    return () => controller.abort();
  }, [classroom, loadData]);

  const toggleEnrollment = async (studentId: number, isEnrolled: boolean) => {
    if (!classroom || !classroom.active) return;
    setBusyId(studentId);
    setError(null);
    try {
      if (isEnrolled) await classroomsService.unenrollStudent(classroom.id, studentId);
      else await classroomsService.enrollStudent(classroom.id, studentId);
      await loadData(classroom.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No fue posible actualizar la inscripción.');
    } finally {
      setBusyId(null);
    }
  };

  const enrolledIds = new Set(roster.map((s) => s.id));

  return (
    <dialog ref={dialogRef} aria-labelledby="roster-modal-title" onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <div className={dialogStyles.modalPanel}>
        <div className={dialogStyles.modalHeader}>
          <h1 id="roster-modal-title" className={dialogStyles.modalTitle}>
            {classroom ? `Inscritos · ${classroom.name}` : 'Inscritos'}
          </h1>
          <button type="button" className="btn btn-ghost" autoFocus onClick={onClose} aria-label="Cerrar"><CloseIcon /></button>
        </div>
        {loading ? <LoadingView message="Cargando estudiantes..." /> : error ? <ErrorView message={error} onRetry={() => { if (classroom) void loadData(classroom.id); }} /> : allStudents.length === 0 ? (
          <p className="field-hint">Aún no tienes estudiantes registrados en tu cuenta.</p>
        ) : (
          <div className={pageStyles.rosterSection}>
            {allStudents.map((st) => {
              const enrolled = enrolledIds.has(st.id);
              return (
                <div key={st.id} className={pageStyles.rosterRow}>
                  <div>
                    <strong style={{ fontSize: '0.92rem' }}>{st.first_name} {st.last_name}</strong>
                    <div className="field-hint">{st.email}</div>
                  </div>
                  {classroom?.active ? (
                    <button
                      type="button"
                      className={`btn ${enrolled ? 'btn-danger' : 'btn-secondary'}`}
                      style={{ minHeight: '34px', fontSize: '0.82rem' }}
                      disabled={busyId === st.id}
                      onClick={() => void toggleEnrollment(st.id, enrolled)}
                    >
                      {busyId === st.id ? '...' : enrolled ? 'Retirar' : 'Inscribir'}
                    </button>
                  ) : (
                    <span className="badge">{enrolled ? 'Inscrito' : 'No inscrito'}</span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </dialog>
  );
}
