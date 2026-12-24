import {
  useEffect,
  useState,
  type FormEvent
} from 'react';

import {
  ArrowRight,
  CircleAlert,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
  UserRound,
} from 'lucide-react';

import { env } from '../config/env';

import {
  isValidEmail,
  isValidPassword
} from '../utils/validators';

import styles from './AuthCredentialsForm.module.css';

/* ==========================================
   TIPOS DE DATOS
========================================== */

export type AuthMode = 'login' | 'register';

export type Credentials = {
  fullName: string;
  email: string;
  password: string;
};

type Props = {
  mode: AuthMode;
  busy: boolean;
  onSubmit: (data: Credentials) => Promise<void>;
};

type Field = 'full-name' | 'email' | 'password';

type Issue = {
  field?: Field;
  message: string;
};

/* ==========================================
   VALIDACIONES
========================================== */

function validateAuthForm(
  mode: AuthMode,
  name: string,
  email: string,
  password: string
): Issue | null {

  if (mode === 'register' && name.length < 3) {
    return {
      field: 'full-name',
      message: 'Ingresa tu nombre completo (mínimo 3 caracteres).'
    };
  }

  if (!isValidEmail(email)) {
    return {
      field: 'email',
      message: 'Escribe un correo válido, por ejemplo, docente@colegio.edu.co.'
    };
  }

  if (!password) {
    return {
      field: 'password',
      message: 'Ingresa tu contraseña.'
    };
  }

  if (mode === 'register' && !isValidPassword(password)) {
    return {
      field: 'password',
      message: 'Revisa los requisitos de la contraseña.'
    };
  }

  return null;
}

/* ==========================================
   COMPONENTE PRINCIPAL
========================================== */

export function AuthCredentialsForm({
  mode,
  busy,
  onSubmit
}: Props) {

  const isRegister = mode === 'register';

  /* Estados del formulario */

  const [fullName, setFullName] = useState('');

  const [email, setEmail] = useState('');

  const [password, setPassword] = useState('');

  const [visible, setVisible] = useState(false);

  const [error, setError] = useState<Issue | null>(null);

  /* Limpiar contraseña y errores al cambiar de modo */

  useEffect(() => {

    setPassword('');

    setVisible(false);

    setError(null);

  }, [mode]);

  /* ==========================================
     CUENTA DE DEMOSTRACION
  ========================================== */

  function fillDemo() {

    if (!env.useMock || busy || isRegister) {
      return;
    }

    setEmail('docente@teacherassistant.edu.co');

    setPassword('Docente2026*');

    setVisible(false);

    setError(null);
  }

  /* ==========================================
     PROCESAMIENTO DEL FORMULARIO
  ========================================== */

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    if (busy) return;

    const data = {
      fullName: fullName.trim(),
      email: email.trim(),
      password
    };

    const issue = validateAuthForm(
      mode,
      data.fullName,
      data.email,
      password
    );

    setError(issue);

    if (issue) {

      if (issue.field) {
        document.getElementById(issue.field)?.focus();
      }

      return;
    }

    try {

      await onSubmit(data);

    } catch (err) {

      const fallback = isRegister
        ? 'No se pudo crear la cuenta.'
        : 'No se pudo iniciar sesión.';

      setError({
        message: err instanceof Error && err.message
          ? err.message
          : fallback
      });
    }
  }

  /* ==========================================
     PROPIEDADES REUTILIZABLES
     ACCESIBILIDAD DE LOS CAMPOS
  ========================================== */

  function fieldProps(id: Field) {

    const invalid = error?.field === id;

    const description = [

      id === 'password' && isRegister && 'pw-hint',

      invalid && 'auth-error',

    ].filter(Boolean).join(' ');

    return {

      id,

      required: true,

      disabled: busy,

      'aria-invalid': invalid,

      'aria-describedby': description || undefined,

    };
  }

  /* ==========================================
     INTERFAZ DEL FORMULARIO
  ========================================== */

  return (

    <form
      className={styles.form}
      noValidate
      onSubmit={handleSubmit}
      onChange={() => setError(null)}
      aria-busy={busy}
    >

      {/* NOMBRE COMPLETO */}

      {isRegister && (

        <div className={styles.field}>

          <label htmlFor="full-name">
            Nombre completo
          </label>

          <div className={styles.control}>

            <UserRound
              size={19}
              aria-hidden="true"
            />

            <input
              {...fieldProps('full-name')}
              name="full_name"
              type="text"
              autoComplete="name"
              enterKeyHint="next"
              placeholder="Laura Martínez"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
            />

          </div>

        </div>

      )}

      {/* CORREO ELECTRONICO */}

      <div className={styles.field}>

        <label htmlFor="email">
          Correo electrónico
        </label>

        <div className={styles.control}>

          <Mail
            size={19}
            aria-hidden="true"
          />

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
            onChange={e => setEmail(e.target.value)}
          />

        </div>

      </div>

      {/* CONTRASEÑA */}

      <div className={styles.field}>

        <label htmlFor="password">
          Contraseña
        </label>

        <div className={styles.control}>

          <LockKeyhole
            size={19}
            aria-hidden="true"
          />

          <input
            {...fieldProps('password')}
            name="password"
            type={visible ? 'text' : 'password'}
            autoComplete={
              isRegister
                ? 'new-password'
                : 'current-password'
            }
            enterKeyHint="done"
            placeholder={
              isRegister
                ? 'Crea una contraseña'
                : 'Ingresa tu contraseña'
            }
            value={password}
            onChange={e => setPassword(e.target.value)}
          />

          {/* Mostrar u ocultar contraseña */}

          <button
            type="button"
            className={styles.eye}
            disabled={busy}
            aria-label={
              visible
                ? 'Ocultar contraseña'
                : 'Mostrar contraseña'
            }
            onClick={() => setVisible(v => !v)}
          >

            {visible ? (

              <EyeOff
                size={19}
                aria-hidden="true"
              />

            ) : (

              <Eye
                size={19}
                aria-hidden="true"
              />

            )}

          </button>

        </div>

        {/* Requisitos de contraseña */}

        {isRegister && (

          <small id="pw-hint">

            Usa al menos 8 caracteres, una mayúscula,
            una minúscula, un número y un símbolo.

          </small>

        )}

      </div>

      {/* MENSAJES DE ERROR */}

      {error && (

        <div
          className={styles.error}
          role="alert"
          id="auth-error"
        >

          <CircleAlert
            size={18}
            aria-hidden="true"
          />

          {error.message}

        </div>

      )}

      {/* BOTON PRINCIPAL */}

      <button
        type="submit"
        className={styles.submit}
        disabled={busy}
      >

        {busy

          ? (isRegister
              ? 'Creando cuenta…'
              : 'Ingresando…')

          : (isRegister
              ? 'Crear cuenta'
              : 'Iniciar sesión')

        }

        {busy ? (

          <LoaderCircle
            className={styles.spin}
            size={20}
            aria-hidden="true"
          />

        ) : (

          <ArrowRight
            size={20}
            aria-hidden="true"
          />

        )}

      </button>

      {/* CUENTA DE DEMOSTRACION */}

      {env.useMock && !isRegister && (

        <div className={styles.demo}>

          <span>
            Cuenta de prueba con dos colegios
          </span>

          <button
            type="button"
            disabled={busy}
            onClick={fillDemo}
          >
            Usar demo
          </button>

        </div>

      )}

    </form>
  );
}