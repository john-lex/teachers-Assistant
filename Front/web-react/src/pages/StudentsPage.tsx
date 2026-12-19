import { useCallback, useEffect, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PlusIcon } from '../components/Icons';
import { StudentModal } from '../components/StudentModal';
import { StudentsBody } from '../components/StudentsBody';
import { studentsService } from '../services/students.service';
import type { Student, StudentInput } from '../types/academic';
import styles from './StudentsPage.module.css';

export function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const [modal, setModal] = useState<{ open: boolean; item: Student | null }>({ open: false, item: null });
  const [deleting, setDeleting] = useState<Student | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      setStudents(await studentsService.listStudents(debouncedSearch, signal));
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'No fue posible cargar los estudiantes.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch]);

  useEffect(() => {
    const controller = new AbortController();
    void loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  const handleSave = async (payload: StudentInput) => {
    if (modal.item) await studentsService.updateStudent(modal.item.id, payload);
    else await studentsService.createStudent(payload);
    await loadData();
  };

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    setIsDeleting(true);
    setActionError(null);
    try {
      await studentsService.deleteStudent(deleting.id);
      setDeleting(null);
      await loadData();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'No fue posible eliminar el estudiante.');
      setDeleting(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>Mis Estudiantes</h1>
          <p className="field-hint">Directorio único del docente. Inscríbelos por salón desde Mis Clases.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModal({ open: true, item: null })}>
          <PlusIcon /><span>Nuevo estudiante</span>
        </button>
      </div>

      <div className={`card ${styles.filtersBar}`} style={{ gridTemplateColumns: '1fr' }}>
        <input
          type="search"
          aria-label="Buscar estudiante"
          enterKeyHint="search"
          className="field-input"
          placeholder="Buscar por nombre o correo..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {actionError ? <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>{actionError}</div> : null}

      <StudentsBody
        loading={loading}
        error={error}
        students={students}
        onRetry={() => void loadData()}
        onAddStudent={() => setModal({ open: true, item: null })}
        onEdit={(st) => setModal({ open: true, item: st })}
        onDelete={setDeleting}
      />

      <StudentModal open={modal.open} initialData={modal.item} onClose={() => setModal({ open: false, item: null })} onSave={handleSave} />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="¿Eliminar estudiante?"
        description={deleting ? `Se eliminará a "${deleting.first_name} ${deleting.last_name}" y sus asistencias asociadas.` : ''}
        confirmLabel="Sí, eliminar"
        isSubmitting={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleting(null)}
      />
    </section>
  );
}
