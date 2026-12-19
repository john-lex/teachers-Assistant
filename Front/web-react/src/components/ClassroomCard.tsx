import styles from '../pages/ClassroomsPage.module.css';
import type { Classroom } from '../types/academic';
import { EditIcon, TrashIcon, UserPlusIcon } from './Icons';

interface ClassroomCardProps {
  classroom: Classroom;
  isSelected: boolean;
  onSelect: (id: number) => void;
  onManageRoster: (classroom: Classroom) => void;
  onEdit: (classroom: Classroom) => void;
  onArchive: (classroom: Classroom) => void;
}

export function ClassroomCard({
  classroom,
  isSelected,
  onSelect,
  onManageRoster,
  onEdit,
  onArchive,
}: ClassroomCardProps) {
  return (
    <article
      className={`card fade-up ${styles.card}`}
      style={{ borderColor: isSelected ? 'var(--color-primary)' : undefined }}
    >
      <div className={`${styles.cardBar} ${!classroom.active ? styles.cardBarArchived : ''}`} />
      <div className={styles.cardBody}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.6rem' }}>
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>{classroom.name}</h2>
            <span
              className="badge"
              style={{ marginTop: '0.35rem', background: 'var(--color-primary-tint)', color: 'var(--color-primary)' }}
            >
              {classroom.grade}
            </span>
          </div>
          {!classroom.active ? (
            <span className="badge" style={{ background: 'var(--color-surface-subtle)', color: 'var(--color-text-muted)' }}>
              Archivada
            </span>
          ) : isSelected ? (
            <span className="badge" style={{ background: 'var(--color-success-bg)', color: 'var(--color-success-fg)' }}>
              Activa
            </span>
          ) : null}
        </div>

        <p className="field-hint" style={{ fontSize: '0.88rem' }}>
          {classroom.description ?? 'Sin descripción registrada.'}
        </p>

        <div className={styles.cardFooter}>
          {classroom.active ? (
            <>
              <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => onManageRoster(classroom)}>
                <UserPlusIcon />
                <span>Inscritos</span>
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => onSelect(classroom.id)}>
                {isSelected ? 'Enfocada' : 'Enfocar'}
              </button>
              <button type="button" className="btn btn-ghost" aria-label={`Editar ${classroom.name}`} onClick={() => onEdit(classroom)}>
                <EditIcon />
              </button>
              <button type="button" className="btn btn-danger" aria-label={`Archivar ${classroom.name}`} onClick={() => onArchive(classroom)}>
                <TrashIcon />
              </button>
            </>
          ) : (
            <button type="button" className="btn btn-ghost" style={{ width: '100%' }} onClick={() => onManageRoster(classroom)}>
              Ver inscritos
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
