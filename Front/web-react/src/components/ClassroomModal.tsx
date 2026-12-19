import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Classroom, ClassroomInput } from '../types/academic';
import { validateClassroomInput } from '../utils/validators';
import styles from './Dialog.module.css';
import { CloseIcon } from './Icons';

interface ClassroomModalProps {
  open: boolean;
  initialData: Classroom | null;
  onClose: () => void;
  onSave: (payload: ClassroomInput) => Promise<void>;
}

export function ClassroomModal({ open, initialData, onClose, onSave }: ClassroomModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState('');
  const [grade, setGrade] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(initialData ? initialData.name : '');
    setGrade(initialData ? initialData.grade : '');
    setDescription(initialData?.description ?? '');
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
    const validationError = validateClassroomInput(name, grade);
    if (validationError) {
      setError(validationError);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave({ name: name.trim(), grade: grade.trim(), description: description.trim() || null });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No fue posible guardar la clase.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog ref={dialogRef} aria-labelledby="classroom-modal-title" onCancel={(e) => { e.preventDefault(); if (!saving) onClose(); }}>
      <form className={styles.modalPanel} onSubmit={(e) => void handleSubmit(e)} noValidate>
        <div className={styles.modalHeader}>
          <h1 id="classroom-modal-title" className={styles.modalTitle}>{initialData ? 'Editar clase' : 'Nueva clase'}</h1>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving} aria-label="Cerrar diálogo"><CloseIcon /></button>
        </div>
        {error ? <div className="alert-error" role="alert">{error}</div> : null}
        <div className={styles.formGrid}>
          <div className="field-group">
            <label htmlFor="cls-name" className="field-label">Nombre de la clase</label>
            <input id="cls-name" className="field-input" type="text" required autoFocus placeholder="Ej. Matemáticas 9A" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field-group">
            <label htmlFor="cls-grade" className="field-label">Grado / Nivel</label>
            <input id="cls-grade" className="field-input" type="text" required placeholder="Ej. 9° Secundaria" value={grade} onChange={(e) => setGrade(e.target.value)} />
          </div>
          <div className="field-group">
            <label htmlFor="cls-desc" className="field-label">Descripción (opcional)</label>
            <textarea id="cls-desc" className="field-input" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
        </div>
        <div className={styles.modalActions}>
          <button type="button" className="btn btn-ghost" disabled={saving} onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : initialData ? 'Guardar cambios' : 'Crear clase'}</button>
        </div>
      </form>
    </dialog>
  );
}
