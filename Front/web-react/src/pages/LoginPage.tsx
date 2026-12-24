import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import { AuthHeroPanel } from '../components/AuthHeroPanel';

import {
  AuthCredentialsForm,
  type AuthMode,
  type Credentials,
} from '../components/AuthCredentialsForm';

import { useAuth } from '../context/AuthContext';

import styles from './LoginPage.module.css';

export function LoginPage() {

  // Contexto de autenticación
  const {
    isAuthenticated,
    login,
    register
  } = useAuth();

  // Navegación
  const location = useLocation();

  const from =
    (location.state as { from?: string } | null)?.from
    ?? '/dashboard';

  // Estados de la página
  const [mode, setMode] = useState<AuthMode>('login');

  const [busy, setBusy] = useState(false);

  const isRegister = mode === 'register';

  // Redireccionamiento si el usuario ya está autenticado
  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  // Comunicación con el contexto de autenticación
  async function submit({
    fullName,
    email,
    password
  }: Credentials) {

    setBusy(true);

    try {

      if (isRegister) {

        await register({
          full_name: fullName,
          email,
          password
        });

      } else {

        await login({
          email,
          password
        });

      }

    } finally {

      setBusy(false);

    }
  }

  return (
    <div className={styles.page}>

      {/* Panel izquierdo */}
      <AuthHeroPanel />

      {/* Panel derecho */}
      <section
        className={styles.column}
        aria-labelledby="auth-title"
      >

        <div className={styles.card}>

          {/* Título dinámico */}
          <h2 id="auth-title">

            {isRegister
              ? 'Crea tu cuenta docente'
              : 'Bienvenido de nuevo'}

          </h2>

          {/* Descripción */}
          <p className={styles.intro}>

            {isRegister
              ? 'Regístrate con tu correo institucional.'
              : 'Ingresa para consultar tus cursos y tu agenda.'}

          </p>

          {/* Selector de autenticación */}
          <div
            className={styles.modes}
            role="group"
            aria-label="Modo de acceso"
          >

            <button
              type="button"
              disabled={busy}
              aria-pressed={!isRegister}
              onClick={() => setMode('login')}
            >
              Iniciar sesión
            </button>

            <button
              type="button"
              disabled={busy}
              aria-pressed={isRegister}
              onClick={() => setMode('register')}
            >
              Registrarme
            </button>

          </div>

          {/* Componente independiente del formulario */}
          <AuthCredentialsForm
            mode={mode}
            busy={busy}
            onSubmit={submit}
          />

        </div>

      </section>

    </div>
  );
}