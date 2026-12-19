import styles from '../pages/StudentsPage.module.css';
import type { Student } from '../types/academic';
import { EditIcon, TrashIcon } from './Icons';

interface StudentTableProps {
  students: Student[];
  onEdit: (student: Student) => void;
  onDelete: (student: Student) => void;
}

export function StudentTable({ students, onEdit, onDelete }: StudentTableProps) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby="students-table-caption"
      className={`card fade-up ${styles.tableRegion}`}
    >
      <table className={styles.table}>
        <caption id="students-table-caption" className="visually-hidden">
          Directorio de estudiantes registrados
        </caption>
        <thead>
          <tr>
            <th>Estudiante</th>
            <th>Correo</th>
            <th>Documento</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student.id}>
              <th scope="row">{student.first_name} {student.last_name}</th>
              <td data-label="Correo">{student.email}</td>
              <td data-label="Documento">{student.document_number ?? '—'}</td>
              <td data-label="Acciones">
                <div className={styles.actionsCell}>
                  <button
                    type="button"
                    className={`btn btn-ghost ${styles.compactBtn}`}
                    aria-label={`Editar ${student.first_name} ${student.last_name}`}
                    onClick={() => onEdit(student)}
                  >
                    <EditIcon />
                  </button>
                  <button
                    type="button"
                    className={`btn btn-danger ${styles.compactBtn}`}
                    aria-label={`Eliminar ${student.first_name} ${student.last_name}`}
                    onClick={() => onDelete(student)}
                  >
                    <TrashIcon />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
