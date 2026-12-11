import { Link } from 'react-router-dom';
import type { Deliverable, DeliverablePriority } from '../types/deliverable';
import { CalendarIcon } from './Icons';

const PRIORITY_STYLE: Record<DeliverablePriority, { bg: string; fg: string; label: string }> = {
  ALTA: { bg: 'var(--color-danger-bg)', fg: 'var(--color-danger-fg)', label: 'Alta' },
  MEDIA: { bg: 'var(--color-warning-bg)', fg: 'var(--color-warning-fg)', label: 'Media' },
  BAJA: { bg: 'var(--color-info-bg)', fg: 'var(--color-info-fg)', label: 'Baja' },
};

export function UpcomingDeliverablesCard({ deliverables }: { deliverables: Deliverable[] }) {
  return (
    <section className="card fade-up" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <CalendarIcon style={{ color: 'var(--color-primary)' }} />
          <h2 style={{ fontSize: '1.08rem', fontWeight: 700 }}>Próximas entregas</h2>
        </div>
        <Link to="/deliverables" className="btn btn-ghost" style={{ minHeight: '32px', fontSize: '0.82rem' }}>
          Ver agenda
        </Link>
      </div>

      {deliverables.length === 0 ? (
        <p className="field-hint" style={{ padding: '1rem 0' }}>
          No tienes entregas pendientes para el filtro seleccionado. ¡Todo al día!
        </p>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          {deliverables.map((item) => {
            const pStyle = PRIORITY_STYLE[item.priority];
            return (
              <li
                key={item.id}
                style={{
                  padding: '0.85rem 0.95rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--color-surface-subtle)',
                  borderLeft: `4px solid ${item.institution_color ?? 'var(--color-primary)'}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  <strong style={{ fontSize: '0.94rem' }}>{item.title}</strong>
                  <span className="field-hint">
                    {item.institution_name ?? 'General'} · Vence {item.due_date}
                  </span>
                </div>
                <span className="badge" style={{ backgroundColor: pStyle.bg, color: pStyle.fg, flexShrink: 0 }}>
                  {pStyle.label}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
