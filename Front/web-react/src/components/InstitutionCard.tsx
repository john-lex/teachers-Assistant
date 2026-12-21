import type { Institution } from '../types/institution';
import { EditIcon, TrashIcon } from './Icons';

const SHIFT_TEXT: Record<Institution['shift'], string> = {
  MANANA: 'Jornada Mañana',
  TARDE: 'Jornada Tarde',
  UNICA: 'Jornada Única',
};

interface InstitutionCardProps {
  institution: Institution;
  isGlobalSelected: boolean;
  onSelectGlobal: (id: number) => void;
  onEdit: (institution: Institution) => void;
  onDelete: (institution: Institution) => void;
}

export function InstitutionCard({
  institution,
  isGlobalSelected,
  onSelectGlobal,
  onEdit,
  onDelete,
}: InstitutionCardProps) {
  return (
    <article
      className="card fade-up"
      style={{
        overflow: 'hidden',
        borderColor: isGlobalSelected ? institution.color_hex : undefined,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ height: '6px', backgroundColor: institution.color_hex }} />
      <div style={{ padding: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.9rem', flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{institution.name}</h2>
            <span
              className="badge"
              style={{
                marginTop: '0.35rem',
                backgroundColor: 'var(--color-primary-tint)',
                color: 'var(--color-primary)',
              }}
            >
              {SHIFT_TEXT[institution.shift]}
            </span>
          </div>
          {isGlobalSelected ? (
            <span
              className="badge"
              style={{ backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success-fg)' }}
            >
              Activo
            </span>
          ) : null}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '0.6rem',
            padding: '0.75rem',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--color-surface-subtle)',
            fontSize: '0.86rem',
          }}
        >
          <div>
            <div className="field-hint">Escala</div>
            <strong>
              {institution.scale_min.toFixed(1)} – {institution.scale_max.toFixed(1)}
            </strong>
          </div>
          <div>
            <div className="field-hint">Aprueba con</div>
            <strong>{institution.passing_score.toFixed(1)}</strong>
          </div>
          <div>
            <div className="field-hint">Cursos</div>
            <strong>{institution.courses_count ?? 0}</strong>
          </div>
          <div>
            <div className="field-hint">Estudiantes</div>
            <strong>{institution.students_count ?? 0}</strong>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ flex: 1 }}
            onClick={() => onSelectGlobal(institution.id)}
          >
            {isGlobalSelected ? 'Filtrado aquí' : 'Enfocar colegio'}
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            aria-label={`Editar ${institution.name}`}
            onClick={() => onEdit(institution)}
          >
            <EditIcon />
          </button>
          <button
            type="button"
            className="btn btn-danger"
            aria-label={`Eliminar ${institution.name}`}
            onClick={() => onDelete(institution)}
          >
            <TrashIcon />
          </button>
        </div>
      </div>
    </article>
  );
}
