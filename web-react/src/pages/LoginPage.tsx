import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthHeroPanel } from '../components/AuthHeroPanel';
import { env } from '../config/env';
import { useAuth } from '../context/AuthContext';
import { isValidEmail, isValidPassword } from '../utils/validators';
import styles from './LoginPage.module.css';

type AuthMode = 'login' | 'register';

function validateAuthForm(mode: AuthMode, fullName: string, email: string, password: string): string | null {
  if (mode === 'register' && fullName.trim().length < 3) return 'Ingresa tu nombre completo (mínimo 3 caracteres).';
  if (!isValidEmail(email)) return 'Ingresa un correo electrónico válido (ej. docente@colegio.edu.co).';
  if (mode === 'register' && !isValidPassword(password)) return 'La contraseña debe tener 8+ caracteres, mayúscula, minúscula, número y símbolo.';
  if (!password) return 'Ingresa tu contraseña para continuar.';
  return null;
}

interface AuthCredentialsFormProps {
  mode: AuthMode;
  fullName: string;
  email: string;
  password: string;
  submitting: boolean;
  onFullNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
}

function AuthCredentialsForm({
  mode,
  fullName,
  email,
  password,
  submitting,
  onFullNameChange,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}: AuthCredentialsFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isRegister = mode === 'register';
  const submitText = isRegister ? 'Crear cuenta' : 'Iniciar sesión';

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      {isRegister ? (
        <div className="field-group">
          <label htmlFor="full-name" className="field-label">Nombre completo</label>
          <input id="full-name" name="full_name" type="text" autoComplete="name" enterKeyHint="next" required className="field-input" placeholder="Ej. Prof. Laura Martínez" value={fullName} onChange={(e) => onFullNameChange(e.target.value)} />
        </div>
      ) : null}
      <div className="field-group">
        <label htmlFor="email" className="field-label">Correo electrónico</label>
        <input id="email" name="email" type="email" autoComplete="username" spellCheck={false} enterKeyHint="next" required className="field-input" placeholder="docente@teacherassistant.edu.co" value={email} onChange={(e) => onEmailChange(e.target.value)} />
      </div>
      <div className="field-group">
        <label htmlFor="password" className="field-label">Contraseña</label>
        {isRegister ? <span id="pw-hint" className="field-hint">Mínimo 8 caracteres, mayúscula, minúscula, número y símbolo.</span> : null}
        <div className={styles.passwordWrap}>
          <input id="password" name="password" type={showPassword ? 'text' : 'password'} autoComplete={isRegister ? 'new-password' : 'current-password'} enterKeyHint="done" required aria-describedby={isRegister ? 'pw-hint' : undefined} className={`field-input ${styles.passwordInput}`} value={password} onChange={(e) => onPasswordChange(e.target.value)} />
          <button type="button" className={styles.togglePwBtn} onClick={() => setShowPassword((prev) => !prev)}>
            {showPassword ? 'Ocultar' : 'Mostrar'}
          </button>
        </div>
      </div>
      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? 'Verificando...' : submitText}
      </button>
    </form>
  );
}

export function LoginPage() {
  const { isAuthenticated, login, register } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard';

  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to={from} replace />;

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
  };

  const fillDemoCredentials = () => {
    setMode('login');
    setEmail('docente@teacherassistant.edu.co');
    setPassword('Docente2026*');
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationError = validateAuthForm(mode, fullName, email, password);
    if (validationError) {
      setError(validationError);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await (mode === 'login' ? login({ email, password }) : register({ full_name: fullName, email, password }));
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
            <h2 style={{ fontSize: '1.45rem', fontWeight: 800 }}>{mode === 'login' ? 'Bienvenido de nuevo' : 'Crear cuenta docente'}</h2>
            <p className="field-hint">{mode === 'login' ? 'Accede con tu correo institucional.' : 'Configura tu perfil para comenzar.'}</p>
          </div>
          <div className={styles.tabRow} role="tablist" aria-label="Modo de autenticación">
            <button type="button" role="tab" aria-selected={mode === 'login'} className={`${styles.tabBtn} ${mode === 'login' ? styles.tabBtnActive : ''}`} onClick={() => switchMode('login')}>Iniciar sesión</button>
            <button type="button" role="tab" aria-selected={mode === 'register'} className={`${styles.tabBtn} ${mode === 'register' ? styles.tabBtnActive : ''}`} onClick={() => switchMode('register')}>Registrarme</button>
          </div>
          {error ? <div className="alert-error" role="alert">{error}</div> : null}
          <AuthCredentialsForm mode={mode} fullName={fullName} email={email} password={password} submitting={submitting} onFullNameChange={setFullName} onEmailChange={setEmail} onPasswordChange={setPassword} onSubmit={(e) => void handleSubmit(e)} />
          {env.useMock ? (
            <div className={styles.demoBox}>
              <span>Cuenta demo precargada (2 colegios)</span>
              <button type="button" className="btn btn-secondary" onClick={fillDemoCredentials}>Usar demo</button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
