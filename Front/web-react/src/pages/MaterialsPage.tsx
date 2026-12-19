import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AiMaterialModal } from '../components/AiMaterialModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PlusIcon, SparklesIcon } from '../components/Icons';
import { MaterialCard } from '../components/MaterialCard';
import { MaterialModal } from '../components/MaterialModal';
import { EmptyView, ErrorView, LoadingView } from '../components/StateFeedback';
import { useClassrooms } from '../context/ClassroomContext';
import { materialsService } from '../services/materials.service';
import type { Material, MaterialInput } from '../types/academic';
import styles from './MaterialsPage.module.css';

export function MaterialsPage() {
  const { classrooms, activeClassroomId, activeClassroom, setActiveClassroomId } = useClassrooms();
  const navigate = useNavigate();

  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [modal, setModal] = useState<{ open: boolean; item: Material | null }>({ open: false, item: null });
  const [aiOpen, setAiOpen] = useState(false);
  const [deleting, setDeleting] = useState<Material | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async (classroomId: number, signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      setMaterials(await materialsService.listMaterials(classroomId, signal));
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'No fue posible cargar los materiales.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeClassroomId === null) { setMaterials([]); setLoading(false); return; }
    const controller = new AbortController();
    void loadData(activeClassroomId, controller.signal);
    return () => controller.abort();
  }, [activeClassroomId, loadData]);

  const handleSave = async (payload: MaterialInput) => {
    if (activeClassroomId === null) return;
    if (modal.item) await materialsService.updateMaterial(activeClassroomId, modal.item.id, payload);
    else await materialsService.createMaterial(activeClassroomId, payload);
    await loadData(activeClassroomId);
  };

  const handleConfirmDelete = async () => {
    if (!deleting || activeClassroomId === null) return;
    setIsDeleting(true);
    setActionError(null);
    try {
      await materialsService.deleteMaterial(activeClassroomId, deleting.id);
      setDeleting(null);
      await loadData(activeClassroomId);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'No fue posible eliminar el material.');
      setDeleting(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>Material de Estudio e IA</h1>
          <p className="field-hint">Recursos seguros (`http/https`) y borradores pedagógicos por clase.</p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className="btn btn-secondary" disabled={activeClassroomId === null} onClick={() => setAiOpen(true)}>
            <SparklesIcon /><span>Generar con IA</span>
          </button>
          <button type="button" className="btn btn-primary" disabled={activeClassroomId === null} onClick={() => setModal({ open: true, item: null })}>
            <PlusIcon /><span>Nuevo material</span>
          </button>
        </div>
      </div>

      <div className={`card ${styles.toolbar}`}>
        <select aria-label="Clase para materiales" className="field-input" value={activeClassroomId !== null ? String(activeClassroomId) : ''} onChange={(e) => setActiveClassroomId(Number(e.target.value))} disabled={classrooms.length === 0}>
          {classrooms.map((c) => <option key={c.id} value={String(c.id)}>{c.name} ({c.grade})</option>)}
        </select>
      </div>

      {actionError ? <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>{actionError}</div> : null}

      {loading ? <LoadingView message="Cargando biblioteca de materiales..." /> : error ? <ErrorView message={error} onRetry={() => { if (activeClassroomId !== null) void loadData(activeClassroomId); }} /> : activeClassroomId === null ? (
        <EmptyView title="Primero crea una clase" description="Cada material pertenece a una clase activa." actionLabel="Ir a Mis Clases" onAction={() => navigate('/classrooms')} />
      ) : materials.length === 0 ? (
        <EmptyView title="Sin materiales en esta clase" description="Agrega un enlace de recurso, una guía de texto o genera un borrador con IA." actionLabel="Agregar material" onAction={() => setModal({ open: true, item: null })} />
      ) : (
        <div className={styles.grid}>
          {materials.map((item) => (
            <MaterialCard key={item.id} material={item} onEdit={(m) => setModal({ open: true, item: m })} onDelete={setDeleting} />
          ))}
        </div>
      )}

      <MaterialModal open={modal.open} initialData={modal.item} onClose={() => setModal({ open: false, item: null })} onSave={handleSave} />
      <AiMaterialModal open={aiOpen} defaultGrade={activeClassroom?.grade ?? 'Secundaria'} onClose={() => setAiOpen(false)} onSaveDraft={handleSave} />
      <ConfirmDialog open={Boolean(deleting)} title="¿Eliminar material?" description={deleting ? `Se eliminará "${deleting.title}".` : ''} confirmLabel="Sí, eliminar" isSubmitting={isDeleting} onConfirm={() => void handleConfirmDelete()} onCancel={() => setDeleting(null)} />
    </section>
  );
}
