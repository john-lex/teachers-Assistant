import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { classroomsService } from '../services/classrooms.service';
import type { Classroom } from '../types/academic';
import { useAuth } from './AuthContext';

interface ClassroomContextValue {
  classrooms: Classroom[];
  activeClassroomId: number | null;
  activeClassroom: Classroom | null;
  isLoading: boolean;
  error: string | null;
  setActiveClassroomId: (id: number | null) => void;
  reloadClassrooms: () => Promise<void>;
}

const ClassroomContext = createContext<ClassroomContextValue | null>(null);

export function ClassroomProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [activeClassroomId, setActiveClassroomId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadClassrooms = useCallback(async (signal?: AbortSignal) => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await classroomsService.listClassrooms(false, signal);
      setClassrooms(list);
      setActiveClassroomId((prev) =>
        prev !== null && list.some((c) => c.id === prev) ? prev : list[0]?.id ?? null,
      );
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'No fue posible cargar tus clases.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setClassrooms([]);
      setActiveClassroomId(null);
      setError(null);
      return;
    }
    const controller = new AbortController();
    void loadClassrooms(controller.signal);
    return () => controller.abort();
  }, [isAuthenticated, loadClassrooms]);

  const reloadClassrooms = useCallback(async () => {
    await loadClassrooms();
  }, [loadClassrooms]);

  const activeClassroom = useMemo(
    () => classrooms.find((c) => c.id === activeClassroomId) ?? null,
    [activeClassroomId, classrooms],
  );

  const value = useMemo<ClassroomContextValue>(
    () => ({
      classrooms,
      activeClassroomId,
      activeClassroom,
      isLoading,
      error,
      setActiveClassroomId,
      reloadClassrooms,
    }),
    [activeClassroom, activeClassroomId, classrooms, error, isLoading, reloadClassrooms],
  );

  return <ClassroomContext.Provider value={value}>{children}</ClassroomContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useClassrooms(): ClassroomContextValue {
  const ctx = useContext(ClassroomContext);
  if (!ctx) {
    throw new Error('useClassrooms debe utilizarse dentro de un ClassroomProvider.');
  }
  return ctx;
}
