import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CircleAlert,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
} from 'lucide-react';
import { env } from '../config/env';
import { isValidEmail } from '../utils/validators';
import styles from './AuthCredentialsForm.module.css';

export type Credentials = {
  email: string;
  password: string;
};

type Props = {
  busy: boolean;
  onSubmit: (data: Credentials) => Promise<void>;
};

type Field = 'email' | 'password';

type Issue = {
  field?: Field;
  message: string;
};

function validateLoginForm(email: string, password: string): Issue | null {
  if (!isValidEmail(email)) {
    return { field: 'email', message: 'Escribe un correo válido, por ejemplo, docente@colegio.edu.co.' };
  }
  if (!password) {
    return { field: 'password', message: 'Ingresa tu contraseña.' };
  }
  return null;
}

export function AuthCredentialsForm({ busy, onSubmit }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState<Issue | null>(null);

  function fillDemo() {
    if (!env.useMock || busy) return;
    setEmail('docente@teacherassistant.edu.co');
    setPassword('Docente2026*');
    setVisible(false);
    setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = { email: email.trim(), password };
    const issue = validateLoginForm(data.email, data.password);
    setError(issue);
    if (issue) {
      if (issue.field) document.getElementById(issue.field)?.focus();
      return;
    }
    try {
      await onSubmit(data);
    } catch (err) {
      setError({ message: err instanceof Error && err.message ? err.message : 'No se pudo iniciar sesión.' });
    }
  }

  function fieldProps(id: Field) {
    const invalid = error?.field === id;
    return {
      id,
      required: true,
      disabled: busy,
      'aria-invalid': invalid,
      'aria-describedby': invalid ? 'auth-error' : undefined,
    };
  }

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit} onChange={() => setError(null)} aria-busy={busy}>
      <div className={styles.field}>
        <label htmlFor="email">Correo electrónico</label>
        <div className={styles.control}>
          <Mail size={19} aria-hidden="true" />
          <input
            {...fieldProps('email')}
            name="email"
            type="email"
            autoComplete="username"
            enterKeyHint="next"
            spellCheck={false}
            autoCapitalize="none"
            placeholder="docente@colegio.edu.co"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="password">Contraseña</label>
        <div className={styles.control}>
          <LockKeyhole size={19} aria-hidden="true" />
          <input
            {...fieldProps('password')}
            name="password"
            type={visible ? 'text' : 'password'}
            autoComplete="current-password"
            enterKeyHint="done"
            placeholder="Ingresa tu contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            className={styles.eye}
            disabled={busy}
            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            onClick={() => setVisible((v) => !v)}
          >
            {visible ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {error ? (
        <div className={styles.error} role="alert" id="auth-error">
          <CircleAlert size={18} aria-hidden="true" />
          {error.message}
        </div>
      ) : null}

      <button type="submit" className={styles.submit} disabled={busy}>
        {busy ? 'Ingresando…' : 'Iniciar sesión'}
        {busy ? <LoaderCircle className={styles.spin} size={20} aria-hidden="true" /> : <ArrowRight size={20} aria-hidden="true" />}
      </button>

      {env.useMock ? (
        <div className={styles.demo}>
          <span>Cuenta demo precargada (3 clases activas)</span>
          <button type="button" disabled={busy} onClick={fillDemo}>Usar demo</button>
        </div>
      ) : null}
    </form>
  );
}
