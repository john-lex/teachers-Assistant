import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EditIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { EmptyView, ErrorView, LoadingView } from '../components/StateFeedback';
import { TaskModal } from '../components/TaskModal';
import { tasksService } from '../services/tasks.service';
import type { Task, TaskInput } from '../types/academic';
import styles from './TasksPage.module.css';

type TaskFilter = 'ALL' | 'PENDING' | 'COMPLETED';

export function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<TaskFilter>('ALL');
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);
  const [busy, setBusy] = useState(false);

  const loadData = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    const completedParam = filter === 'ALL' ? undefined : filter === 'COMPLETED';
    try {
      setTasks(await tasksService.listTasks(completedParam, signal));
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'No fue posible cargar las tareas.');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    const controller = new AbortController();
    void loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  const handleQuickAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    try {
      await tasksService.createTask({ title: title.trim(), due_date: dueDate || null, completed: false });
      setTitle('');
      setDueDate('');
      await loadData();
    } finally {
      setBusy(false);
    }
  };

  const handleToggle = async (task: Task) => {
    await tasksService.updateTask(task.id, { title: task.title, due_date: task.due_date, completed: !task.completed });
    await loadData();
  };

  const handleSaveEdit = async (payload: TaskInput) => {
    if (!editing) return;
    await tasksService.updateTask(editing.id, payload);
    await loadData();
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await tasksService.deleteTask(deleting.id);
      setDeleting(null);
      await loadData();
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>Tareas y Pendientes</h1>
          <p className="field-hint">Agenda personal del docente sincronizada con el Dashboard.</p>
        </div>
      </div>

      <form className={`card ${styles.quickAdd}`} onSubmit={(e) => void handleQuickAdd(e)}>
        <input type="text" aria-label="Nueva tarea" className="field-input" placeholder="Ej. Revisar evaluaciones de 9A..." value={title} onChange={(e) => setTitle(e.target.value)} required />
        <input type="date" aria-label="Fecha límite" className="field-input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        <button type="submit" className="btn btn-primary" disabled={busy || !title.trim()}><PlusIcon /><span>Agregar</span></button>
      </form>

      <div className={styles.filterRow} role="group" aria-label="Filtrar tareas">
        {(['ALL', 'PENDING', 'COMPLETED'] as TaskFilter[]).map((key) => (
          <button key={key} type="button" className={`btn ${filter === key ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setFilter(key)}>
            {key === 'ALL' ? 'Todas' : key === 'PENDING' ? 'Pendientes' : 'Completadas'}
          </button>
        ))}
      </div>

      {loading ? <LoadingView message="Cargando tareas..." /> : error ? <ErrorView message={error} onRetry={() => void loadData()} /> : tasks.length === 0 ? (
        <EmptyView title="No hay tareas en esta vista" description="Agrega una nueva tarea arriba para organizar tus próximos pendientes." />
      ) : (
        <ul className={styles.taskList}>
          {tasks.map((task) => (
            <li key={task.id} className={`card fade-up ${styles.taskRow}`}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', cursor: 'pointer', flex: 1 }}>
                <input type="checkbox" checked={task.completed} onChange={() => void handleToggle(task)} />
                <span>
                  <strong className={task.completed ? styles.taskTitleDone : ''} style={{ display: 'block' }}>{task.title}</strong>
                  <span className="field-hint">{task.due_date ? `Vence ${task.due_date}` : 'Sin fecha límite'}</span>
                </span>
              </label>
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                <button type="button" className="btn btn-ghost" aria-label={`Editar ${task.title}`} onClick={() => setEditing(task)}><EditIcon /></button>
                <button type="button" className="btn btn-danger" aria-label={`Eliminar ${task.title}`} onClick={() => setDeleting(task)}><TrashIcon /></button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <TaskModal open={Boolean(editing)} initialData={editing} onClose={() => setEditing(null)} onSave={handleSaveEdit} />
      <ConfirmDialog open={Boolean(deleting)} title="¿Eliminar tarea?" description={deleting ? `Se eliminará "${deleting.title}".` : ''} confirmLabel="Sí, eliminar" isSubmitting={busy} onConfirm={() => void handleDelete()} onCancel={() => setDeleting(null)} />
    </section>
  );
}
