import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Student, StudentInput } from '../types/academic';
import { isValidEmail, validateDocumentNumber } from '../utils/validators';
import styles from './Dialog.module.css';
import { CloseIcon } from './Icons';
import { StudentFormFields, type StudentFormState } from './StudentFormFields';

interface StudentModalProps {
  open: boolean;
  initialData: Student | null;
  onClose: () => void;
  onSave: (payload: StudentInput) => Promise<void>;
}

function buildInitialStudent(initialData: Student | null): StudentFormState {
  if (!initialData) {
    return { firstName: '', lastName: '', email: '', documentNumber: '' };
  }
  return {
    firstName: initialData.first_name,
    lastName: initialData.last_name,
    email: initialData.email,
    documentNumber: initialData.document_number ?? '',
  };
}

function validateStudentForm(form: StudentFormState): string | null {
  if (!form.firstName.trim() || !form.lastName.trim()) {
    return 'Nombres y apellidos son obligatorios.';
  }
  if (!isValidEmail(form.email)) {
    return 'Ingresa un correo electrónico válido.';
  }
  return validateDocumentNumber(form.documentNumber);
}

export function StudentModal({ open, initialData, onClose, onSave }: StudentModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState<StudentFormState>(() => buildInitialStudent(initialData));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(buildInitialStudent(initialData));
      setError(null);
    }
  }, [initialData, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationError = validateStudentForm(form);
    if (validationError) {
      setError(validationError);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave({
        first_name: form.firstName.trim(),
        last_name: form.lastName.trim(),
        email: form.email.trim().toLowerCase(),
        document_number: form.documentNumber.trim() || null,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No fue posible guardar el estudiante.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog ref={dialogRef} aria-labelledby="student-modal-title" onCancel={(e) => { e.preventDefault(); if (!saving) onClose(); }}>
      <form className={styles.modalPanel} onSubmit={(e) => void handleSubmit(e)} noValidate>
        <div className={styles.modalHeader}>
          <h1 id="student-modal-title" className={styles.modalTitle}>{initialData ? 'Editar estudiante' : 'Nuevo estudiante'}</h1>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving} aria-label="Cerrar diálogo"><CloseIcon /></button>
        </div>
        {error ? <div className="alert-error" role="alert">{error}</div> : null}
        <StudentFormFields form={form} onChange={(patch) => setForm((prev) => ({ ...prev, ...patch }))} />
        <div className={styles.modalActions}>
          <button type="button" className="btn btn-ghost" disabled={saving} onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : initialData ? 'Guardar cambios' : 'Registrar estudiante'}</button>
        </div>
      </form>
    </dialog>
  );
}
