import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { institutionsService } from '../services/institutions.service';
import type {
  GlobalInstitutionFilter,
  Institution,
  InstitutionPayload,
} from '../types/institution';
import { useAuth } from './AuthContext';

interface InstitutionContextValue {
  institutions: Institution[];
  selectedInstitutionId: GlobalInstitutionFilter;
  selectedInstitution: Institution | null;
  isLoading: boolean;
  error: string | null;
  setSelectedInstitutionId: (id: GlobalInstitutionFilter) => void;
  reloadInstitutions: () => Promise<void>;
  createInstitution: (payload: InstitutionPayload) => Promise<Institution>;
  updateInstitution: (id: number, payload: InstitutionPayload) => Promise<Institution>;
  deleteInstitution: (id: number) => Promise<void>;
}

const InstitutionContext = createContext<InstitutionContextValue | null>(null);

export function InstitutionProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [selectedInstitutionId, setSelectedInstitutionId] =
    useState<GlobalInstitutionFilter>('ALL');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadInstitutions = useCallback(async (signal?: AbortSignal) => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await institutionsService.getInstitutions(signal);
      setInstitutions(list);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      const message =
        err instanceof Error ? err.message : 'No fue posible cargar tus colegios.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setInstitutions([]);
      setSelectedInstitutionId('ALL');
      setError(null);
      return;
    }
    const controller = new AbortController();
    void loadInstitutions(controller.signal);
    return () => controller.abort();
  }, [isAuthenticated, loadInstitutions]);

  const reloadInstitutions = useCallback(async () => {
    await loadInstitutions();
  }, [loadInstitutions]);

  const createInstitution = useCallback(async (payload: InstitutionPayload) => {
    const created = await institutionsService.createInstitution(payload);
    setInstitutions((prev) => [...prev, created]);
    return created;
  }, []);

  const updateInstitution = useCallback(async (id: number, payload: InstitutionPayload) => {
    const updated = await institutionsService.updateInstitution(id, payload);
    setInstitutions((prev) => prev.map((item) => (item.id === id ? updated : item)));
    return updated;
  }, []);

  const deleteInstitution = useCallback(async (id: number) => {
    await institutionsService.deleteInstitution(id);
    setInstitutions((prev) => prev.filter((item) => item.id !== id));
    setSelectedInstitutionId((current) => (current === id ? 'ALL' : current));
  }, []);

  const selectedInstitution = useMemo(
    () =>
      selectedInstitutionId === 'ALL'
        ? null
        : institutions.find((item) => item.id === selectedInstitutionId) ?? null,
    [institutions, selectedInstitutionId],
  );

  const value = useMemo<InstitutionContextValue>(
    () => ({
      institutions,
      selectedInstitutionId,
      selectedInstitution,
      isLoading,
      error,
      setSelectedInstitutionId,
      reloadInstitutions,
      createInstitution,
      updateInstitution,
      deleteInstitution,
    }),
    [
      createInstitution,
      deleteInstitution,
      error,
      institutions,
      isLoading,
      reloadInstitutions,
      selectedInstitution,
      selectedInstitutionId,
      updateInstitution,
    ],
  );

  return <InstitutionContext.Provider value={value}>{children}</InstitutionContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useInstitutions(): InstitutionContextValue {
  const ctx = useContext(InstitutionContext);
  if (!ctx) {
    throw new Error('useInstitutions debe utilizarse dentro de un InstitutionProvider.');
  }
  return ctx;
}
