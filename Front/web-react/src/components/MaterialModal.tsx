import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Material, MaterialInput } from '../types/academic';
import { validateMaterialInput } from '../utils/validators';
import styles from './Dialog.module.css';
import { CloseIcon } from './Icons';

interface MaterialModalProps {
  open: boolean;
  initialData: Material | null;
  onClose: () => void;
  onSave: (payload: MaterialInput) => Promise<void>;
}

export function MaterialModal({ open, initialData, onClose, onSave }: MaterialModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [url, setUrl] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(initialData ? initialData.title : '');
    setDescription(initialData?.description ?? '');
    setUrl(initialData?.url ?? '');
    setContent(initialData?.content ?? '');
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
    const validationError = validateMaterialInput(title, url, content);
    if (validationError) {
      setError(validationError);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave({
        title: title.trim(),
        description: description.trim() || null,
        url: url.trim() || null,
        content: content.trim() || null,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No fue posible guardar el material.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog ref={dialogRef} aria-labelledby="material-modal-title" onCancel={(e) => { e.preventDefault(); if (!saving) onClose(); }}>
      <form className={styles.modalPanel} onSubmit={(e) => void handleSubmit(e)} noValidate>
        <div className={styles.modalHeader}>
          <h1 id="material-modal-title" className={styles.modalTitle}>{initialData ? 'Editar material' : 'Nuevo material'}</h1>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving} aria-label="Cerrar"><CloseIcon /></button>
        </div>
        {error ? <div className="alert-error" role="alert">{error}</div> : null}
        <div className={styles.formGrid}>
          <div className="field-group">
            <label htmlFor="mat-title" className="field-label">Título</label>
            <input id="mat-title" className="field-input" type="text" required autoFocus value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="field-group">
            <label htmlFor="mat-desc" className="field-label">Descripción (opcional)</label>
            <input id="mat-desc" className="field-input" type="text" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="field-group">
            <label htmlFor="mat-url" className="field-label">Enlace externo (solo http:// o https://)</label>
            <input id="mat-url" className="field-input" type="url" placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} />
          </div>
          <div className="field-group">
            <label htmlFor="mat-content" className="field-label">Contenido / guía de estudio</label>
            <textarea id="mat-content" className="field-input" rows={4} value={content} onChange={(e) => setContent(e.target.value)} />
          </div>
        </div>
        <div className={styles.modalActions}>
          <button type="button" className="btn btn-ghost" disabled={saving} onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : 'Guardar material'}</button>
        </div>
      </form>
    </dialog>
  );
}
