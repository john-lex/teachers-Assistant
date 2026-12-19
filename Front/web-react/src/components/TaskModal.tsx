import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Task, TaskInput } from '../types/academic';
import styles from './Dialog.module.css';
import { CloseIcon } from './Icons';

interface TaskModalProps {
  open: boolean;
  initialData: Task | null;
  onClose: () => void;
  onSave: (payload: TaskInput) => Promise<void>;
}

export function TaskModal({ open, initialData, onClose, onSave }: TaskModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(initialData ? initialData.title : '');
    setDueDate(initialData?.due_date ?? '');
    setCompleted(initialData?.completed ?? false);
    setError(null);
  }, [initialData, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || title.trim().length > 200) {
      setError('El título es obligatorio (máximo 200 caracteres).');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave({ title: title.trim(), due_date: dueDate || null, completed });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No fue posible guardar la tarea.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog ref={dialogRef} aria-labelledby="task-modal-title" onCancel={(e) => { e.preventDefault(); if (!saving) onClose(); }}>
      <form className={styles.modalPanel} onSubmit={(e) => void handleSubmit(e)} noValidate>
        <div className={styles.modalHeader}>
          <h1 id="task-modal-title" className={styles.modalTitle}>Editar tarea</h1>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving} aria-label="Cerrar"><CloseIcon /></button>
        </div>
        {error ? <div className="alert-error" role="alert">{error}</div> : null}
        <div className={styles.formGrid}>
          <div className="field-group">
            <label htmlFor="task-title" className="field-label">Título</label>
            <input id="task-title" className="field-input" type="text" required autoFocus value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="field-group">
            <label htmlFor="task-date" className="field-label">Fecha límite (opcional)</label>
            <input id="task-date" className="field-input" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
            <input type="checkbox" checked={completed} onChange={(e) => setCompleted(e.target.checked)} />
            <span>Marcar como completada</span>
          </label>
        </div>
        <div className={styles.modalActions}>
          <button type="button" className="btn btn-ghost" disabled={saving} onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : 'Guardar cambios'}</button>
        </div>
      </form>
    </dialog>
  );
}
