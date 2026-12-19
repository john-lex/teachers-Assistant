import { SchoolIcon } from './Icons';
import styles from './StateFeedback.module.css';

export function LoadingView({ message = 'Cargando información...' }: { message?: string }) {
  return (
    <div className={styles.stateBox} role="status" aria-live="polite">
      <div className={styles.spinner} aria-hidden="true" />
      <p className={styles.description}>{message}</p>
    </div>
  );
}

interface EmptyViewProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyView({ title, description, actionLabel, onAction }: EmptyViewProps) {
  return (
    <div className={styles.stateBox}>
      <span className={styles.iconCircle}>
        <SchoolIcon />
      </span>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.description}>{description}</p>
      {actionLabel && onAction ? (
        <button type="button" className="btn btn-primary" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

interface ErrorViewProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorView({ message, onRetry }: ErrorViewProps) {
  return (
    <div className={`${styles.stateBox} ${styles.errorBox}`} role="alert">
      <span className={`${styles.iconCircle} ${styles.errorIcon}`} aria-hidden="true">
        !
      </span>
      <h2 className={styles.title}>Ocurrió un problema</h2>
      <p className={styles.description}>{message}</p>
      {onRetry ? (
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          Reintentar
        </button>
      ) : null}
    </div>
  );
}
