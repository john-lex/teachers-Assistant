import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthHeroPanel } from '../components/AuthHeroPanel';
import { env } from '../config/env';
import { useAuth } from '../context/AuthContext';
import { isValidEmail } from '../utils/validators';
import styles from './LoginPage.module.css';

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const fillDemoCredentials = () => {
    setEmail('docente@teacherassistant.edu.co');
    setPassword('Docente2026*');
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }
    if (!password) {
      setError('Ingresa tu contraseña para continuar.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await login({ email, password });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No fue posible iniciar sesión.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <AuthHeroPanel />
      <div className={styles.formColumn}>
        <div className={`card fade-up ${styles.authCard}`}>
          <div>
            <h2 style={{ fontSize: '1.45rem', fontWeight: 800 }}>Iniciar sesión</h2>
            <p className="field-hint">Accede con tu correo institucional habilitado.</p>
          </div>

          {error ? (
            <div className="alert-error" role="alert">
              {error}
            </div>
          ) : null}

          <form className={styles.form} onSubmit={(e) => void handleSubmit(e)}>
            <div className="field-group">
              <label htmlFor="email" className="field-label">Correo electrónico</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                spellCheck={false}
                enterKeyHint="next"
                required
                className="field-input"
                placeholder="docente@teacherassistant.edu.co"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label htmlFor="password" className="field-label">Contraseña</label>
              <div className={styles.passwordWrap}>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  enterKeyHint="done"
                  required
                  className={`field-input ${styles.passwordInput}`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className={styles.togglePwBtn}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Verificando...' : 'Iniciar sesión'}
            </button>
          </form>

          {env.useMock ? (
            <div className={styles.demoBox}>
              <span>Cuenta demo precargada (3 clases activas)</span>
              <button type="button" className="btn btn-secondary" onClick={fillDemoCredentials}>
                Usar demo
              </button>
            </div>
          ) : (
            <p className="field-hint">
              ¿Sin cuenta? Un administrador debe crearla desde <code>app.create_teacher</code>.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
