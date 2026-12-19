import styles from '../pages/MaterialsPage.module.css';
import type { Material } from '../types/academic';
import { isSafeHttpUrl } from '../utils/validators';
import { EditIcon, ExternalLinkIcon, TrashIcon } from './Icons';

interface MaterialCardProps {
  material: Material;
  onEdit: (material: Material) => void;
  onDelete: (material: Material) => void;
}

export function MaterialCard({ material, onEdit, onDelete }: MaterialCardProps) {
  const hasSafeLink = Boolean(material.url && isSafeHttpUrl(material.url));

  return (
    <article className={`card fade-up ${styles.materialCard}`}>
      <div>
        <h2 style={{ fontSize: '1.08rem', fontWeight: 700 }}>{material.title}</h2>
        {material.description ? (
          <p className="field-hint" style={{ marginTop: '0.25rem' }}>{material.description}</p>
        ) : null}
      </div>

      {material.content ? (
        <div className={styles.contentPreview}>{material.content}</div>
      ) : null}

      <div className={styles.cardActions}>
        {hasSafeLink && material.url ? (
          <a
            href={material.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
            style={{ minHeight: '34px', fontSize: '0.82rem' }}
          >
            <ExternalLinkIcon />
            <span>Abrir recurso</span>
          </a>
        ) : (
          <span className="badge" style={{ background: 'var(--color-primary-tint)', color: 'var(--color-primary)' }}>
            Guía de texto
          </span>
        )}

        <div style={{ display: 'flex', gap: '0.35rem' }}>
          <button type="button" className="btn btn-ghost" style={{ minHeight: '34px', padding: '0.25rem 0.55rem' }} aria-label={`Editar ${material.title}`} onClick={() => onEdit(material)}>
            <EditIcon />
          </button>
          <button type="button" className="btn btn-danger" style={{ minHeight: '34px', padding: '0.25rem 0.55rem' }} aria-label={`Eliminar ${material.title}`} onClick={() => onDelete(material)}>
            <TrashIcon />
          </button>
        </div>
      </div>
    </article>
  );
}
