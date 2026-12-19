import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { setAccessToken, setUnauthorizedHandler } from '../services/apiClient';
import { authService } from '../services/auth.service';
import type { LoginRequest, Teacher } from '../types/auth';

interface AuthContextValue {
  teacher: Teacher | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (payload: LoginRequest) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // ISO 27001: JWT stored strictly in React state + module memory, never in Web Storage
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setToken(null);
    setTeacher(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(clearSession);
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  const login = useCallback(async (payload: LoginRequest) => {
    const auth = await authService.login(payload);
    setAccessToken(auth.access_token);
    setToken(auth.access_token);
    setTeacher(auth.teacher);
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      teacher,
      token,
      isAuthenticated: Boolean(token && teacher),
      login,
      logout,
    }),
    [login, logout, teacher, token],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe utilizarse dentro de un AuthProvider.');
  }
  return ctx;
}
