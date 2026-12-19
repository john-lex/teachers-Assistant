import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthCredentialsForm, type Credentials } from '../components/AuthCredentialsForm';
import { AuthHeroPanel } from '../components/AuthHeroPanel';
import { BackendStatusBadge } from '../components/BackendStatusBadge';
import { env } from '../config/env';
import { useAuth } from '../context/AuthContext';
import styles from './LoginPage.module.css';

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard';
  const [busy, setBusy] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  async function submit({ email, password }: Credentials) {
    setBusy(true);
    try {
      await login({ email, password });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.page}>
      <AuthHeroPanel />
      <section className={styles.column} aria-labelledby="auth-title">
        <div className={styles.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <h2 id="auth-title" style={{ margin: 0 }}>Bienvenido de nuevo</h2>
            <BackendStatusBadge />
          </div>
          <p className={styles.intro}>Ingresa con tu correo institucional para gestionar tus clases y tareas.</p>
          <AuthCredentialsForm busy={busy} onSubmit={submit} />
          {!env.useMock ? (
            <p className={styles.intro}>
              ¿Sin cuenta? Un administrador debe crearla desde <code>app.create_teacher</code>.
            </p>
          ) : null}
        </div>
      </section>
    </div>
  );
}
