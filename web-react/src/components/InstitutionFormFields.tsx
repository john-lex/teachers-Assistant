import type { InstitutionShift } from '../types/institution';
import styles from './Dialog.module.css';

const INSTITUTION_COLORS = [
  '#5B4B8A',
  '#0F766E',
  '#1D4ED8',
  '#B45309',
  '#BE185D',
  '#4338CA',
];

export interface InstitutionFormValues {
  name: string;
  shift: InstitutionShift;
  scaleMin: string;
  scaleMax: string;
  passingScore: string;
  colorHex: string;
}

interface InstitutionFormFieldsProps {
  values: InstitutionFormValues;
  onChange: (patch: Partial<InstitutionFormValues>) => void;
}

export function InstitutionFormFields({ values, onChange }: InstitutionFormFieldsProps) {
  return (
    <div className={styles.formGrid}>
      <div className="field-group">
        <label htmlFor="inst-name" className="field-label">
          Nombre de la institución
        </label>
        <input
          id="inst-name"
          className="field-input"
          type="text"
          required
          autoFocus
          placeholder="Ej. Colegio San José"
          value={values.name}
          onChange={(e) => onChange({ name: e.target.value })}
        />
      </div>

      <div className="field-group">
        <label htmlFor="inst-shift" className="field-label">
          Jornada
        </label>
        <select
          id="inst-shift"
          className="field-input"
          value={values.shift}
          onChange={(e) => onChange({ shift: e.target.value as InstitutionShift })}
        >
          <option value="MANANA">Mañana</option>
          <option value="TARDE">Tarde</option>
          <option value="UNICA">Única</option>
        </select>
      </div>

      <div className={styles.threeCols}>
        <div className="field-group">
          <label htmlFor="inst-min" className="field-label">
            Nota mín.
          </label>
          <input
            id="inst-min"
            className="field-input"
            type="number"
            step="0.1"
            required
            value={values.scaleMin}
            onChange={(e) => onChange({ scaleMin: e.target.value })}
          />
        </div>
        <div className="field-group">
          <label htmlFor="inst-max" className="field-label">
            Nota máx.
          </label>
          <input
            id="inst-max"
            className="field-input"
            type="number"
            step="0.1"
            required
            value={values.scaleMax}
            onChange={(e) => onChange({ scaleMax: e.target.value })}
          />
        </div>
        <div className="field-group">
          <label htmlFor="inst-pass" className="field-label">
            Aprueba con
          </label>
          <input
            id="inst-pass"
            className="field-input"
            type="number"
            step="0.1"
            required
            value={values.passingScore}
            onChange={(e) => onChange({ passingScore: e.target.value })}
          />
        </div>
      </div>

      <div className="field-group">
        <span className="field-label">Color identificador</span>
        <div className={styles.swatches}>
          {INSTITUTION_COLORS.map((hex) => (
            <button
              key={hex}
              type="button"
              aria-label={`Color ${hex}`}
              aria-pressed={values.colorHex === hex}
              className={`${styles.swatch} ${values.colorHex === hex ? styles.swatchSelected : ''}`}
              style={{ backgroundColor: hex }}
              onClick={() => onChange({ colorHex: hex })}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
