import { useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PlusIcon } from '../components/Icons';
import { InstitutionCard } from '../components/InstitutionCard';
import { InstitutionModal } from '../components/InstitutionModal';
import { EmptyView, ErrorView, LoadingView } from '../components/StateFeedback';
import { useInstitutions } from '../context/InstitutionContext';
import type { Institution, InstitutionPayload } from '../types/institution';
import styles from './InstitutionsPage.module.css';

export function InstitutionsPage() {
  const {
    institutions,
    selectedInstitutionId,
    setSelectedInstitutionId,
    isLoading,
    error,
    reloadInstitutions,
    createInstitution,
    updateInstitution,
    deleteInstitution,
  } = useInstitutions();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Institution | null>(null);
  const [deleting, setDeleting] = useState<Institution | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setActionError(null);
    setModalOpen(true);
  };

  const openEdit = (institution: Institution) => {
    setEditing(institution);
    setActionError(null);
    setModalOpen(true);
  };

  const handleSave = async (payload: InstitutionPayload) => {
    if (editing) {
      await updateInstitution(editing.id, payload);
    } else {
      await createInstitution(payload);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    setIsDeleting(true);
    setActionError(null);
    try {
      await deleteInstitution(deleting.id);
      setDeleting(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'No fue posible eliminar el colegio.');
      setDeleting(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>Mis Colegios</h1>
          <p className="field-hint">
            Configura cada institución con su jornada, escala de calificación y color identificador.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <PlusIcon />
          <span>Nuevo colegio</span>
        </button>
      </div>

      {actionError ? (
        <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>
          {actionError}
        </div>
      ) : null}

      {isLoading ? (
        <LoadingView message="Cargando tus colegios..." />
      ) : error ? (
        <ErrorView message={error} onRetry={() => void reloadInstitutions()} />
      ) : institutions.length === 0 ? (
        <EmptyView
          title="Aún no tienes colegios registrados"
          description="Agrega tu primer colegio para configurar su escala numérica y empezar a organizar tus cursos."
          actionLabel="Agregar primer colegio"
          onAction={openCreate}
        />
      ) : (
        <div className={styles.grid}>
          {institutions.map((institution) => (
            <InstitutionCard
              key={institution.id}
              institution={institution}
              isGlobalSelected={selectedInstitutionId === institution.id}
              onSelectGlobal={(id) =>
                setSelectedInstitutionId(selectedInstitutionId === id ? 'ALL' : id)
              }
              onEdit={openEdit}
              onDelete={setDeleting}
            />
          ))}
        </div>
      )}

      <InstitutionModal
        open={modalOpen}
        initialData={editing}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="¿Eliminar colegio?"
        description={
          deleting
            ? `Se eliminará "${deleting.name}" de tu lista de instituciones activas. Esta acción no se puede deshacer.`
            : ''
        }
        confirmLabel="Sí, eliminar"
        isSubmitting={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleting(null)}
      />
    </section>
  );
}
