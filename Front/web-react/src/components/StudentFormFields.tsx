import styles from './Dialog.module.css';

export interface StudentFormState {
  firstName: string;
  lastName: string;
  email: string;
  documentNumber: string;
}

interface StudentFormFieldsProps {
  form: StudentFormState;
  onChange: (patch: Partial<StudentFormState>) => void;
}

export function StudentFormFields({ form, onChange }: StudentFormFieldsProps) {
  return (
    <div className={styles.formGrid}>
      <div className="field-group">
        <label htmlFor="st-first" className="field-label">Nombres</label>
        <input id="st-first" className="field-input" type="text" required autoFocus value={form.firstName} onChange={(e) => onChange({ firstName: e.target.value })} />
      </div>
      <div className="field-group">
        <label htmlFor="st-last" className="field-label">Apellidos</label>
        <input id="st-last" className="field-input" type="text" required value={form.lastName} onChange={(e) => onChange({ lastName: e.target.value })} />
      </div>
      <div className="field-group">
        <label htmlFor="st-email" className="field-label">Correo electrónico</label>
        <input id="st-email" className="field-input" type="email" spellCheck={false} required value={form.email} onChange={(e) => onChange({ email: e.target.value })} />
      </div>
      <div className="field-group">
        <label htmlFor="st-doc" className="field-label">Documento (opcional)</label>
        <input id="st-doc" className="field-input" type="text" value={form.documentNumber} onChange={(e) => onChange({ documentNumber: e.target.value })} />
      </div>
    </div>
  );
}
