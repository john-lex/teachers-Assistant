import { Link } from 'react-router-dom';
import {
  BookIcon,
  CalendarIcon,
  CheckSquareIcon,
  FileBarChartIcon,
  FolderIcon,
  UsersIcon,
} from './Icons';

const SHORTCUTS = [
  { to: '/classrooms', label: 'Mis Clases', desc: 'Salones e inscritos', icon: BookIcon },
  { to: '/students', label: 'Estudiantes', desc: 'Directorio docente', icon: UsersIcon },
  { to: '/attendance', label: 'Asistencia', desc: 'Lista diaria por clase', icon: CheckSquareIcon },
  { to: '/materials', label: 'Material e IA', desc: 'Guías, enlaces e IA', icon: FolderIcon },
  { to: '/tasks', label: 'Tareas', desc: 'Agenda docente', icon: CalendarIcon },
  { to: '/reports', label: 'Reportes CSV', desc: 'Asistencia exportable', icon: FileBarChartIcon },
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
              key={item.label}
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
