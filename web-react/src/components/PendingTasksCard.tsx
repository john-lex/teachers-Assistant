import { Link } from 'react-router-dom';
import type { Task } from '../types/academic';
import { CalendarIcon } from './Icons';

interface PendingTasksCardProps {
  tasks: Task[];
  togglingId: number | null;
  onToggleTask: (task: Task) => void;
}

export function PendingTasksCard({ tasks, togglingId, onToggleTask }: PendingTasksCardProps) {
  return (
    <section className="card fade-up" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <CalendarIcon style={{ color: 'var(--color-primary)' }} />
          <h2 style={{ fontSize: '1.08rem', fontWeight: 700 }}>Tareas pendientes</h2>
        </div>
        <Link to="/tasks" className="btn btn-ghost" style={{ minHeight: '32px', fontSize: '0.82rem' }}>
          Ver todas
        </Link>
      </div>

      {tasks.length === 0 ? (
        <p className="field-hint" style={{ padding: '0.75rem 0' }}>
          ¡No tienes tareas pendientes! Todo al día.
        </p>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {tasks.slice(0, 5).map((task) => (
            <li
              key={task.id}
              style={{
                padding: '0.75rem 0.9rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-surface-subtle)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
              }}
            >
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer', flex: 1 }}>
                <input
                  type="checkbox"
                  checked={task.completed}
                  disabled={togglingId === task.id}
                  onChange={() => onToggleTask(task)}
                />
                <span>
                  <strong style={{ display: 'block', fontSize: '0.92rem' }}>{task.title}</strong>
                  <span className="field-hint">
                    {task.due_date ? `Vence ${task.due_date}` : 'Sin fecha límite'}
                  </span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
