import { useEffect, useRef } from 'react';
import styles from './Dialog.module.css';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  isSubmitting?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Eliminar',
  isSubmitting = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!isSubmitting) onCancel();
      }}
    >
      <div className={styles.modalPanel}>
        <h1 id="confirm-dialog-title" className={styles.modalTitle}>
          {title}
        </h1>
        <p className="field-hint" style={{ fontSize: '0.94rem' }}>
          {description}
        </p>
        <div className={styles.modalActions}>
          <button
            type="button"
            className="btn btn-ghost"
            autoFocus
            disabled={isSubmitting}
            onClick={onCancel}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="btn btn-danger"
            disabled={isSubmitting}
            onClick={onConfirm}
          >
            {isSubmitting ? 'Procesando...' : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
