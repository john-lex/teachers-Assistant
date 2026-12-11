import { Link } from 'react-router-dom';
import {
  AwardIcon,
  BookIcon,
  CalendarIcon,
  CheckSquareIcon,
  SchoolIcon,
  UsersIcon,
} from './Icons';

const SHORTCUTS = [
  { to: '/institutions', label: 'Mis Colegios', desc: 'Escalas y jornadas', icon: SchoolIcon },
  { to: '/courses', label: 'Cursos y Materias', desc: 'Grupos por colegio', icon: BookIcon },
  { to: '/students', label: 'Estudiantes', desc: 'Fichas y acudientes', icon: UsersIcon },
  { to: '/attendance', label: 'Tomar Asistencia', desc: 'Registro por lote', icon: CheckSquareIcon },
  { to: '/grades', label: 'Calificaciones', desc: 'Planilla y SIE', icon: AwardIcon },
  { to: '/deliverables', label: 'Entregas', desc: 'Calendario docente', icon: CalendarIcon },
];

export function QuickActionsCard() {
  return (
    <section className="card fade-up" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <h2 style={{ fontSize: '1.08rem', fontWeight: 700 }}>Accesos rápidos</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.65rem' }}>
        {SHORTCUTS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              style={{
                padding: '0.85rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-surface)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.4rem',
              }}
            >
              <span style={{ color: 'var(--color-primary)' }}>
                <Icon />
              </span>
              <strong style={{ fontSize: '0.9rem' }}>{item.label}</strong>
              <span className="field-hint" style={{ fontSize: '0.78rem' }}>
                {item.desc}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
