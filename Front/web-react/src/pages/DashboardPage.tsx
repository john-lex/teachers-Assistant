import { useCallback, useEffect, useState } from 'react';
import { BookIcon, CalendarIcon, UsersIcon } from '../components/Icons';
import { PendingTasksCard } from '../components/PendingTasksCard';
import { QuickActionsCard } from '../components/QuickActionsCard';
import { StatCard } from '../components/StatCard';
import { ErrorView, LoadingView } from '../components/StateFeedback';
import { useAuth } from '../context/AuthContext';
import { dashboardService } from '../services/dashboard.service';
import { tasksService } from '../services/tasks.service';
import type { DashboardStats, Task } from '../types/academic';
import styles from './DashboardPage.module.css';

export function DashboardPage() {
  const { teacher } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const loadData = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const [dashboardData, pendingTasks] = await Promise.all([
        dashboardService.getDashboard(signal),
        tasksService.listTasks(false, signal),
      ]);
      setStats(dashboardData);
      setTasks(pendingTasks);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'No fue posible cargar el resumen.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  const handleToggleTask = async (task: Task) => {
    setTogglingId(task.id);
    setActionError(null);
    try {
      await tasksService.updateTask(task.id, {
        title: task.title,
        due_date: task.due_date,
        completed: !task.completed,
      });
      await loadData();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'No fue posible actualizar la tarea.');
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <section>
      <div className={styles.header}>
        <div>
          <h1 className={styles.greeting}>Hola, {stats?.teacher_name ?? teacher?.name ?? 'Docente'}</h1>
          <p className="field-hint">Resumen operativo de tus clases, estudiantes y tareas.</p>
        </div>
      </div>

      {actionError ? <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>{actionError}</div> : null}

      {loading ? (
        <LoadingView message="Cargando resumen de tu jornada..." />
      ) : error ? (
        <ErrorView message={error} onRetry={() => void loadData()} />
      ) : stats ? (
        <>
          <div className={styles.kpiGrid} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))' }}>
            <StatCard label="Clases activas" value={stats.classes} helper="Salones habilitados" icon={<BookIcon />} />
            <StatCard label="Estudiantes" value={stats.students} helper="Registrados en tu cuenta" icon={<UsersIcon />} />
            <StatCard label="Tareas pendientes" value={stats.pending} helper="Por completar" icon={<CalendarIcon />} />
          </div>

          <div className={styles.lowerGrid}>
            <PendingTasksCard tasks={tasks} togglingId={togglingId} onToggleTask={(t) => void handleToggleTask(t)} />
            <QuickActionsCard />
          </div>
        </>
      ) : null}
    </section>
  );
}
