import styles from '../pages/TasksPage.module.css';
import type { Task } from '../types/academic';
import { EditIcon, TrashIcon } from './Icons';

interface UrgencyBadge {
  label: string;
  bg: string;
  fg: string;
}

function getUrgencyBadge(task: Task, todayIso: string): UrgencyBadge | null {
  if (task.completed || !task.due_date) return null;
  if (task.due_date < todayIso) {
    return { label: 'Vencida', bg: 'var(--color-danger-bg)', fg: 'var(--color-danger-fg)' };
  }
  if (task.due_date === todayIso) {
    return { label: 'Vence hoy', bg: 'var(--color-warning-bg)', fg: 'var(--color-warning-fg)' };
  }
  const diffDays = Math.ceil(
    (Date.parse(`${task.due_date}T00:00:00Z`) - Date.parse(`${todayIso}T00:00:00Z`)) / 86400000,
  );
  if (diffDays <= 3) {
    return { label: `En ${diffDays} día${diffDays === 1 ? '' : 's'}`, bg: 'var(--color-warning-bg)', fg: 'var(--color-warning-fg)' };
  }
  return null;
}

interface TaskItemRowProps {
  task: Task;
  todayIso: string;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskItemRow({ task, todayIso, onToggle, onEdit, onDelete }: TaskItemRowProps) {
  const urgency = getUrgencyBadge(task, todayIso);

  return (
    <li className={`card fade-up ${styles.taskRow}`}>
      <label style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', cursor: 'pointer', flex: 1 }}>
        <input type="checkbox" checked={task.completed} onChange={() => onToggle(task)} />
        <span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <strong className={task.completed ? styles.taskTitleDone : ''}>{task.title}</strong>
            {urgency ? (
              <span className="badge" style={{ background: urgency.bg, color: urgency.fg }}>
                {urgency.label}
              </span>
            ) : null}
          </span>
          <span className="field-hint">{task.due_date ? `Vence ${task.due_date}` : 'Sin fecha límite'}</span>
        </span>
      </label>
      <div style={{ display: 'flex', gap: '0.35rem' }}>
        <button type="button" className="btn btn-ghost" aria-label={`Editar ${task.title}`} onClick={() => onEdit(task)}>
          <EditIcon />
        </button>
        <button type="button" className="btn btn-danger" aria-label={`Eliminar ${task.title}`} onClick={() => onDelete(task)}>
          <TrashIcon />
        </button>
      </div>
    </li>
  );
}
