import type { Student } from '../types/academic';
import { EmptyView, ErrorView, LoadingView } from './StateFeedback';
import { StudentTable } from './StudentTable';

interface StudentsBodyProps {
  loading: boolean;
  error: string | null;
  students: Student[];
  onRetry: () => void;
  onAddStudent: () => void;
  onEdit: (student: Student) => void;
  onDelete: (student: Student) => void;
}

export function StudentsBody({
  loading,
  error,
  students,
  onRetry,
  onAddStudent,
  onEdit,
  onDelete,
}: StudentsBodyProps) {
  if (loading) return <LoadingView message="Cargando directorio de estudiantes..." />;
  if (error) return <ErrorView message={error} onRetry={onRetry} />;
  if (students.length === 0) {
    return (
      <EmptyView
        title="No hay estudiantes registrados"
        description="Registra tus estudiantes y luego inscríbelos en cada clase desde Mis Clases."
        actionLabel="Registrar estudiante"
        onAction={onAddStudent}
      />
    );
  }
  return <StudentTable students={students} onEdit={onEdit} onDelete={onDelete} />;
}
