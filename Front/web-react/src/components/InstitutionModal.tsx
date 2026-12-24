import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Institution, InstitutionPayload } from '../types/institution';
import { validateInstitutionScale } from '../utils/validators';
import styles from './Dialog.module.css';
import { CloseIcon } from './Icons';
import {
  InstitutionFormFields,
  type InstitutionFormValues,
} from './InstitutionFormFields';

interface InstitutionModalProps {
  open: boolean;
  initialData: Institution | null;
  onClose: () => void;
  onSave: (payload: InstitutionPayload) => Promise<void>;
}

function buildInitialValues(initialData: Institution | null): InstitutionFormValues {
  if (!initialData) {
    return {
      name: '',
      shift: 'MANANA',
      scaleMin: '1.0',
      scaleMax: '5.0',
      passingScore: '3.0',
      colorHex: '#5B4B8A',
    };
  }
  return {
    name: initialData.name,
    shift: initialData.shift,
    scaleMin: String(initialData.scale_min),
    scaleMax: String(initialData.scale_max),
    passingScore: String(initialData.passing_score),
    colorHex: initialData.color_hex,
  };
}

export function InstitutionModal({ open, initialData, onClose, onSave }: InstitutionModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [values, setValues] = useState<InstitutionFormValues>(() => buildInitialValues(initialData));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setValues(buildInitialValues(initialData));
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
    const min = Number(values.scaleMin);
    const max = Number(values.scaleMax);
    const pass = Number(values.passingScore);
    if (!values.name.trim()) {
      setError('El nombre del colegio es obligatorio.');
      return;
    }
    const scaleError = validateInstitutionScale(min, max, pass);
    if (scaleError) {
      setError(scaleError);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave({
        name: values.name.trim(),
        shift: values.shift,
        scale_min: min,
        scale_max: max,
        passing_score: pass,
        color_hex: values.colorHex,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No fue posible guardar el colegio.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="institution-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!saving) onClose();
      }}
    >
      <form className={styles.modalPanel} onSubmit={(e) => void handleSubmit(e)} noValidate>
        <div className={styles.modalHeader}>
          <h1 id="institution-modal-title" className={styles.modalTitle}>
            {initialData ? 'Editar colegio' : 'Nuevo colegio'}
          </h1>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onClose}
            disabled={saving}
            aria-label="Cerrar diálogo"
          >
            <CloseIcon />
          </button>
        </div>

        {error ? (
          <div className="alert-error" role="alert">
            {error}
          </div>
        ) : null}

        <InstitutionFormFields
          values={values}
          onChange={(patch) => setValues((prev) => ({ ...prev, ...patch }))}
        />

        <div className={styles.modalActions}>
          <button type="button" className="btn btn-ghost" disabled={saving} onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Guardando...' : initialData ? 'Guardar cambios' : 'Crear colegio'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
