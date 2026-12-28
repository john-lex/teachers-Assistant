import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AttendanceReportTable } from '../components/AttendanceReportTable';
import { DownloadIcon } from '../components/Icons';
import { EmptyView, ErrorView, LoadingView } from '../components/StateFeedback';
import { useClassrooms } from '../context/ClassroomContext';
import { reportsService } from '../services/reports.service';
import type { Classroom } from '../types/academic';
import type { AttendanceReportResponse } from '../types/sprint3';
import styles from './ReportsPage.module.css';

function sumTotals(report: AttendanceReportResponse) {
  return report.items.reduce(
    (acc, item) => ({
      present: acc.present + item.PRESENT,
      absent: acc.absent + item.ABSENT,
      late: acc.late + item.LATE,
      excused: acc.excused + item.EXCUSED,
    }),
    { present: 0, absent: 0, late: 0, excused: 0 },
  );
}

interface ReportsFiltersBarProps {
  classrooms: Classroom[];
  activeClassroomId: number | null;
  fromDate: string;
  toDate: string;
  onClassroomChange: (id: number) => void;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
  onClear: () => void;
}

function ReportsFiltersBar({ classrooms, activeClassroomId, fromDate, toDate, onClassroomChange, onFromChange, onToChange, onClear }: ReportsFiltersBarProps) {
  return (
    <div className={`card ${styles.filtersBar}`}>
      <div className="field-group">
        <label htmlFor="rep-class" className="field-label">Salón / Clase</label>
        <select id="rep-class" className="field-input" value={activeClassroomId !== null ? String(activeClassroomId) : ''} onChange={(e) => onClassroomChange(Number(e.target.value))} disabled={classrooms.length === 0}>
          {classrooms.map((c) => <option key={c.id} value={String(c.id)}>{c.name} ({c.grade})</option>)}
        </select>
      </div>
      <div className="field-group">
        <label htmlFor="rep-from" className="field-label">Desde</label>
        <input id="rep-from" type="date" className="field-input" value={fromDate} onChange={(e) => onFromChange(e.target.value)} />
      </div>
      <div className="field-group">
        <label htmlFor="rep-to" className="field-label">Hasta</label>
        <input id="rep-to" type="date" className="field-input" value={toDate} onChange={(e) => onToChange(e.target.value)} />
      </div>
      <button type="button" className="btn btn-ghost" onClick={onClear} disabled={!fromDate && !toDate}>Limpiar</button>
    </div>
  );
}

interface ReportsBodyProps {
  loading: boolean;
  error: string | null;
  activeClassroomId: number | null;
  report: AttendanceReportResponse | null;
  onRetry: () => void;
  onGoClassrooms: () => void;
}

function ReportsBody({ loading, error, activeClassroomId, report, onRetry, onGoClassrooms }: ReportsBodyProps) {
  if (loading) return <LoadingView message="Calculando reporte de asistencia..." />;
  if (error) return <ErrorView message={error} onRetry={onRetry} />;
  if (activeClassroomId === null) {
    return <EmptyView title="No hay clases activas" description="Crea una clase e inscribe estudiantes para generar reportes." actionLabel="Ir a Mis Clases" onAction={onGoClassrooms} />;
  }
  if (!report || report.items.length === 0) {
    return <EmptyView title="Este salón no tiene estudiantes inscritos" description="Inscribe estudiantes desde Mis Clases para visualizar el consolidado." actionLabel="Ir a Mis Clases" onAction={onGoClassrooms} />;
  }
  const totals = sumTotals(report);
  return (
    <>
      <div className={styles.summaryStrip}>
        <div className={`card ${styles.summaryBox}`}><span className="field-hint">Registros</span><strong className={styles.summaryNumber}>{report.total_records}</strong></div>
        <div className={`card ${styles.summaryBox}`}><span className="field-hint">Presentes</span><strong className={styles.summaryNumber} style={{ color: 'var(--color-success-fg)' }}>{totals.present}</strong></div>
        <div className={`card ${styles.summaryBox}`}><span className="field-hint">Ausentes</span><strong className={styles.summaryNumber} style={{ color: 'var(--color-danger-fg)' }}>{totals.absent}</strong></div>
        <div className={`card ${styles.summaryBox}`}><span className="field-hint">Tarde / Excusa</span><strong className={styles.summaryNumber} style={{ color: 'var(--color-warning-fg)' }}>{totals.late + totals.excused}</strong></div>
      </div>
      <AttendanceReportTable items={report.items} classroomName={report.classroom_name} />
    </>
  );
}

function isRangeInvalid(fromDate: string, toDate: string): boolean {
  return fromDate !== '' && toDate !== '' && fromDate > toDate;
}

function canDownloadReport(
  downloading: boolean,
  rangeInvalid: boolean,
  report: AttendanceReportResponse | null,
): boolean {
  return !downloading && !rangeInvalid && (report?.items.length ?? 0) > 0;
}

function getBannerMessage(rangeInvalid: boolean, downloadError: string | null): string | null {
  return rangeInvalid ? 'La fecha "Desde" no puede ser mayor que "Hasta".' : downloadError;
}

export function ReportsPage() {
  const { classrooms, activeClassroomId, activeClassroom, setActiveClassroomId } = useClassrooms();
  const navigate = useNavigate();

  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [report, setReport] = useState<AttendanceReportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const rangeInvalid = isRangeInvalid(fromDate, toDate);
  const activeName = activeClassroom ? activeClassroom.name : 'Salón';

  const loadReport = useCallback(async (classroomId: number, name: string, signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      setReport(await reportsService.getClassroomAttendanceReport(classroomId, name, fromDate || undefined, toDate || undefined, signal));
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'No fue posible generar el reporte.');
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate]);

  useEffect(() => {
    if (activeClassroomId === null || rangeInvalid) { setReport(null); setLoading(false); return; }
    const controller = new AbortController();
    void loadReport(activeClassroomId, activeName, controller.signal);
    return () => controller.abort();
  }, [activeClassroomId, activeName, loadReport, rangeInvalid]);

  const handleDownload = async () => {
    if (activeClassroomId === null || rangeInvalid) return;
    setDownloading(true);
    setDownloadError(null);
    try {
      await reportsService.downloadClassroomAttendanceCsv(activeClassroomId, activeName, fromDate || undefined, toDate || undefined);
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : 'No fue posible exportar el archivo CSV.');
    } finally {
      setDownloading(false);
    }
  };

  const bannerMessage = getBannerMessage(rangeInvalid, downloadError);
  const canDownload = canDownloadReport(downloading, rangeInvalid, report);

  return (
    <section>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>Reportes de Asistencia</h1>
          <p className="field-hint">Consolidado por salón y rango de fechas listo para exportar a CSV.</p>
        </div>
        <button type="button" className="btn btn-primary" disabled={!canDownload} onClick={() => void handleDownload()}>
          <DownloadIcon /><span>{downloading ? 'Exportando CSV...' : 'Descargar CSV'}</span>
        </button>
      </div>
      <ReportsFiltersBar classrooms={classrooms} activeClassroomId={activeClassroomId} fromDate={fromDate} toDate={toDate} onClassroomChange={setActiveClassroomId} onFromChange={setFromDate} onToChange={setToDate} onClear={() => { setFromDate(''); setToDate(''); }} />
      {bannerMessage ? <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>{bannerMessage}</div> : null}
      <ReportsBody loading={loading} error={error} activeClassroomId={activeClassroomId} report={report} onRetry={() => { if (activeClassroomId !== null) void loadReport(activeClassroomId, activeName); }} onGoClassrooms={() => navigate('/classrooms')} />
    </section>
  );
}
