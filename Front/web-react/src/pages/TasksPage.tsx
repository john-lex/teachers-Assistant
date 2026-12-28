import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PlusIcon } from '../components/Icons';
import { EmptyView, ErrorView, LoadingView } from '../components/StateFeedback';
import { TaskItemRow } from '../components/TaskItemRow';
import { TaskModal } from '../components/TaskModal';
import { tasksService } from '../services/tasks.service';
import type { Task, TaskInput } from '../types/academic';
import { isRequiredText } from '../utils/validators';
import styles from './TasksPage.module.css';

type TaskFilter = 'ALL' | 'PENDING' | 'COMPLETED';

function sortTasksByDueDate(list: Task[]): Task[] {
  return [...list].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (a.due_date && b.due_date) return a.due_date.localeCompare(b.due_date);
    if (a.due_date) return -1;
    if (b.due_date) return 1;
    return b.id - a.id;
  });
}

export function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<TaskFilter>('ALL');
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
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

  const sortedTasks = useMemo(() => sortTasksByDueDate(tasks), [tasks]);
  const todayIso = new Date().toISOString().slice(0, 10);

  const handleQuickAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!isRequiredText(title)) return;
    setBusy(true);
    setActionError(null);
    try {
      await tasksService.createTask({ title: title.trim(), due_date: dueDate || null, completed: false });
      setTitle('');
      setDueDate('');
      await loadData();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'No fue posible crear la tarea.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggle = async (task: Task) => {
    setActionError(null);
    try {
      await tasksService.updateTask(task.id, { title: task.title, due_date: task.due_date, completed: !task.completed });
      await loadData();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'No fue posible actualizar la tarea.');
    }
  };

  const handleSaveEdit = async (payload: TaskInput) => {
    if (!editing) return;
    await tasksService.updateTask(editing.id, payload);
    await loadData();
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    setActionError(null);
    try {
      await tasksService.deleteTask(deleting.id);
      setDeleting(null);
      await loadData();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'No fue posible eliminar la tarea.');
      setDeleting(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>Tareas y Pendientes</h1>
          <p className="field-hint">Agenda ordenada por fecha límite con alertas de vencimiento.</p>
        </div>
      </div>

      <form className={`card ${styles.quickAdd}`} onSubmit={(e) => void handleQuickAdd(e)}>
        <input type="text" aria-label="Nueva tarea" className="field-input" placeholder="Ej. Revisar evaluaciones de 9A..." value={title} onChange={(e) => setTitle(e.target.value)} required />
        <input type="date" aria-label="Fecha límite" className="field-input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        <button type="submit" className="btn btn-primary" disabled={busy || !isRequiredText(title)}><PlusIcon /><span>Agregar</span></button>
      </form>

      <div className={styles.filterRow} role="group" aria-label="Filtrar tareas">
        {(['ALL', 'PENDING', 'COMPLETED'] as TaskFilter[]).map((key) => (
          <button key={key} type="button" className={`btn ${filter === key ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setFilter(key)}>
            {key === 'ALL' ? 'Todas' : key === 'PENDING' ? 'Pendientes' : 'Completadas'}
          </button>
        ))}
      </div>

      {actionError ? <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>{actionError}</div> : null}

      {loading ? <LoadingView message="Cargando tareas..." /> : error ? <ErrorView message={error} onRetry={() => void loadData()} /> : sortedTasks.length === 0 ? (
        <EmptyView title="No hay tareas en esta vista" description="Agrega una nueva tarea arriba para organizar tus próximos pendientes." />
      ) : (
        <ul className={styles.taskList}>
          {sortedTasks.map((task) => (
            <TaskItemRow key={task.id} task={task} todayIso={todayIso} onToggle={(t) => void handleToggle(t)} onEdit={setEditing} onDelete={setDeleting} />
          ))}
        </ul>
      )}

      <TaskModal open={Boolean(editing)} initialData={editing} onClose={() => setEditing(null)} onSave={handleSaveEdit} />
      <ConfirmDialog open={Boolean(deleting)} title="¿Eliminar tarea?" description={deleting ? `Se eliminará "${deleting.title}".` : ''} confirmLabel="Sí, eliminar" isSubmitting={busy} onConfirm={() => void handleDelete()} onCancel={() => setDeleting(null)} />
    </section>
  );
}
