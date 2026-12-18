import { useEffect, useRef, useState, type FormEvent } from 'react';
import pageStyles from '../pages/MaterialsPage.module.css';
import { materialsService } from '../services/materials.service';
import type { AiMaterialResponse, MaterialInput } from '../types/academic';
import { validateAiMinutes } from '../utils/validators';
import dialogStyles from './Dialog.module.css';
import { CloseIcon, SparklesIcon } from './Icons';

interface AiMaterialModalProps {
  open: boolean;
  defaultGrade: string;
  onClose: () => void;
  onSaveDraft: (payload: MaterialInput) => Promise<void>;
}

export function AiMaterialModal({ open, defaultGrade, onClose, onSaveDraft }: AiMaterialModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [topic, setTopic] = useState('');
  const [grade, setGrade] = useState(defaultGrade);
  const [minutes, setMinutes] = useState('45');
  const [result, setResult] = useState<AiMaterialResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTopic('');
    setGrade(defaultGrade);
    setMinutes('45');
    setResult(null);
    setError(null);
  }, [defaultGrade, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || !grade.trim()) { setError('Tema y grado son obligatorios.'); return; }
    const minErr = validateAiMinutes(Number(minutes));
    if (minErr) { setError(minErr); return; }
    setGenerating(true);
    setError(null);
    try {
      setResult(await materialsService.generateWithAi({ topic: topic.trim(), grade: grade.trim(), minutes: Number(minutes) }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No fue posible generar el borrador con IA.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!result) return;
    setSaving(true);
    try {
      await onSaveDraft({ title: `Borrador IA: ${topic.trim()}`, description: `Generado para ${grade.trim()} (${minutes} min)`, url: null, content: result.content });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No fue posible guardar el material.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog ref={dialogRef} aria-labelledby="ai-modal-title" onCancel={(e) => { e.preventDefault(); if (!generating && !saving) onClose(); }}>
      <div className={dialogStyles.modalPanel}>
        <div className={dialogStyles.modalHeader}>
          <h1 id="ai-modal-title" className={dialogStyles.modalTitle}>Asistente docente IA</h1>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={generating || saving} aria-label="Cerrar"><CloseIcon /></button>
        </div>
        <p className="field-hint">Solo temas académicos. Nunca envíes nombres ni datos personales de estudiantes.</p>
        {error ? <div className="alert-error" role="alert">{error}</div> : null}
        <form className={dialogStyles.formGrid} onSubmit={(e) => void handleGenerate(e)} noValidate>
          <div className="field-group">
            <label htmlFor="ai-topic" className="field-label">Tema académico</label>
            <input id="ai-topic" className="field-input" type="text" required autoFocus placeholder="Ej. Fracciones equivalentes" value={topic} onChange={(e) => setTopic(e.target.value)} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: '0.75rem' }}>
            <div className="field-group">
              <label htmlFor="ai-grade" className="field-label">Grado</label>
              <input id="ai-grade" className="field-input" type="text" required value={grade} onChange={(e) => setGrade(e.target.value)} />
            </div>
            <div className="field-group">
              <label htmlFor="ai-min" className="field-label">Minutos</label>
              <input id="ai-min" className="field-input" type="number" min="15" max="180" required value={minutes} onChange={(e) => setMinutes(e.target.value)} />
            </div>
          </div>
          <button type="submit" className="btn btn-secondary" disabled={generating}>
            <SparklesIcon /><span>{generating ? 'Generando borrador...' : 'Generar borrador'}</span>
          </button>
        </form>
        {result ? (
          <>
            {result.requires_review ? <span className="badge" style={{ background: 'var(--color-warning-bg)', color: 'var(--color-warning-fg)', alignSelf: 'flex-start' }}>Requiere revisión docente antes de usar</span> : null}
            <div className={pageStyles.aiPreviewBox}>{result.content}</div>
            <div className={dialogStyles.modalActions}>
              <button type="button" className="btn btn-primary" disabled={saving} onClick={() => void handleSave()}>
                {saving ? 'Guardando...' : 'Guardar en esta clase'}
              </button>
            </div>
          </>
        ) : null}
      </div>
    </dialog>
  );
}
