import { useCallback, useEffect, useState } from 'react';
import { ClassroomCard } from '../components/ClassroomCard';
import { ClassroomModal } from '../components/ClassroomModal';
import { ClassroomRosterModal } from '../components/ClassroomRosterModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PlusIcon } from '../components/Icons';
import { EmptyView, ErrorView, LoadingView } from '../components/StateFeedback';
import { useClassrooms } from '../context/ClassroomContext';
import { classroomsService } from '../services/classrooms.service';
import type { Classroom, ClassroomInput } from '../types/academic';
import styles from './ClassroomsPage.module.css';

export function ClassroomsPage() {
  const { activeClassroomId, setActiveClassroomId, reloadClassrooms } = useClassrooms();
  const [items, setItems] = useState<Classroom[]>([]);
  const [includeArchived, setIncludeArchived] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [modal, setModal] = useState<{ open: boolean; item: Classroom | null }>({ open: false, item: null });
  const [rosterTarget, setRosterTarget] = useState<Classroom | null>(null);
  const [archiving, setArchiving] = useState<Classroom | null>(null);
  const [isArchiving, setIsArchiving] = useState(false);

  const loadData = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      setItems(await classroomsService.listClassrooms(includeArchived, signal));
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'No fue posible cargar tus clases.');
    } finally {
      setLoading(false);
    }
  }, [includeArchived]);

  useEffect(() => {
    const controller = new AbortController();
    void loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  const handleSave = async (payload: ClassroomInput) => {
    if (modal.item) await classroomsService.updateClassroom(modal.item.id, payload);
    else await classroomsService.createClassroom(payload);
    await Promise.all([loadData(), reloadClassrooms()]);
  };

  const handleConfirmArchive = async () => {
    if (!archiving) return;
    setIsArchiving(true);
    setActionError(null);
    try {
      await classroomsService.archiveClassroom(archiving.id);
      setArchiving(null);
      await Promise.all([loadData(), reloadClassrooms()]);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'No fue posible archivar la clase.');
      setArchiving(null);
    } finally {
      setIsArchiving(false);
    }
  };

  return (
    <section>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>Mis Clases</h1>
          <p className="field-hint">Crea tus salones, gestiona inscripciones y archiva periodos cerrados.</p>
        </div>
        <div className={styles.headerActions}>
          <label className={styles.toggleLabel}>
            <input type="checkbox" checked={includeArchived} onChange={(e) => setIncludeArchived(e.target.checked)} />
            <span>Incluir archivadas</span>
          </label>
          <button type="button" className="btn btn-primary" onClick={() => setModal({ open: true, item: null })}>
            <PlusIcon /><span>Nueva clase</span>
          </button>
        </div>
      </div>

      {actionError ? <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>{actionError}</div> : null}

      {loading ? (
        <LoadingView message="Cargando tus clases..." />
      ) : error ? (
        <ErrorView message={error} onRetry={() => void loadData()} />
      ) : items.length === 0 ? (
        <EmptyView title="Aún no tienes clases creadas" description="Crea tu primer salón para inscribir estudiantes, tomar asistencia y subir material." actionLabel="Crear primera clase" onAction={() => setModal({ open: true, item: null })} />
      ) : (
        <div className={styles.grid}>
          {items.map((item) => (
            <ClassroomCard
              key={item.id}
              classroom={item}
              isSelected={activeClassroomId === item.id}
              onSelect={setActiveClassroomId}
              onManageRoster={setRosterTarget}
              onEdit={(c) => setModal({ open: true, item: c })}
              onArchive={setArchiving}
            />
          ))}
        </div>
      )}

      <ClassroomModal open={modal.open} initialData={modal.item} onClose={() => setModal({ open: false, item: null })} onSave={handleSave} />
      <ClassroomRosterModal classroom={rosterTarget} onClose={() => setRosterTarget(null)} />
      <ConfirmDialog open={Boolean(archiving)} title="¿Archivar clase?" description={archiving ? `Se archivará "${archiving.name}". Podrás consultarla activando "Incluir archivadas".` : ''} confirmLabel="Sí, archivar" isSubmitting={isArchiving} onConfirm={() => void handleConfirmArchive()} onCancel={() => setArchiving(null)} />
    </section>
  );
}
