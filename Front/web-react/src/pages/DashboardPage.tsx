import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookIcon, CalendarIcon, SchoolIcon, UsersIcon } from '../components/Icons';
import { QuickActionsCard } from '../components/QuickActionsCard';
import { StatCard } from '../components/StatCard';
import { EmptyView, ErrorView, LoadingView } from '../components/StateFeedback';
import { UpcomingDeliverablesCard } from '../components/UpcomingDeliverablesCard';
import { useAuth } from '../context/AuthContext';
import { useInstitutions } from '../context/InstitutionContext';
import { dashboardService } from '../services/dashboard.service';
import type { DashboardSummary } from '../types/academic';
import styles from './DashboardPage.module.css';

interface DashboardBodyProps {
  loading: boolean;
  error: string | null;
  summary: DashboardSummary | null;
  totalInstitutions: number;
  hasSingleSchool: boolean;
  scopeColor: string;
  onRetry: () => void;
  onGoInstitutions: () => void;
}

function DashboardBody({
  loading,
  error,
  summary,
  totalInstitutions,
  hasSingleSchool,
  scopeColor,
  onRetry,
  onGoInstitutions,
}: DashboardBodyProps) {
  if (loading) return <LoadingView message="Calculando métricas de tu jornada..." />;
  if (error) return <ErrorView message={error} onRetry={onRetry} />;
  if (!summary || (summary.institutions_count === 0 && totalInstitutions === 0)) {
    return (
      <EmptyView
        title="Comienza registrando tu primer colegio"
        description="Una vez registres tus instituciones verás aquí tus clases, estudiantes y próximas entregas."
        actionLabel="Ir a Mis Colegios"
        onAction={onGoInstitutions}
      />
    );
  }

  const studentsHelper =
    summary.today_attendance_rate !== undefined
      ? `Asistencia hoy: ${summary.today_attendance_rate}%`
      : 'Matrícula registrada';

  return (
    <>
      <div className={styles.kpiGrid}>
        <StatCard label="Colegios" value={summary.institutions_count} helper={hasSingleSchool ? 'Filtro individual activo' : 'Instituciones activas'} icon={<SchoolIcon />} accentColor={scopeColor} />
        <StatCard label="Clases / Materias" value={summary.classes_count} helper="Asignaturas vinculadas" icon={<BookIcon />} />
        <StatCard label="Estudiantes" value={summary.students_count} helper={studentsHelper} icon={<UsersIcon />} />
        <StatCard label="Entregas pendientes" value={summary.pending_deliverables_count} helper="Compromisos por completar" icon={<CalendarIcon />} />
      </div>
      <div className={styles.lowerGrid}>
        <UpcomingDeliverablesCard deliverables={summary.upcoming_deliverables} />
        <QuickActionsCard />
      </div>
    </>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const { institutions, selectedInstitutionId, selectedInstitution } = useInstitutions();
  const navigate = useNavigate();

  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSummary = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        setSummary(await dashboardService.getDashboardSummary(selectedInstitutionId, signal));
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'No fue posible cargar el resumen diario.');
      } finally {
        setLoading(false);
      }
    },
    [selectedInstitutionId],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadSummary(controller.signal);
    return () => controller.abort();
  }, [loadSummary, institutions.length]);

  const scopeLabel = selectedInstitution?.name ?? 'Todos los colegios';
  const scopeColor = selectedInstitution?.color_hex ?? 'var(--color-primary)';

  return (
    <section>
      <div className={styles.header}>
        <div>
          <h1 className={styles.greeting}>Hola, {user?.full_name ?? 'Docente'}</h1>
          <p className="field-hint">Resumen operativo de tu jornada académica.</p>
        </div>
        <div className={styles.scopePill}>
          <span className={styles.dot} style={{ backgroundColor: scopeColor }} aria-hidden="true" />
          <span>{scopeLabel}</span>
        </div>
      </div>

      <DashboardBody
        loading={loading}
        error={error}
        summary={summary}
        totalInstitutions={institutions.length}
        hasSingleSchool={Boolean(selectedInstitution)}
        scopeColor={scopeColor}
        onRetry={() => void loadSummary()}
        onGoInstitutions={() => navigate('/institutions')}
      />
    </section>
  );
}
