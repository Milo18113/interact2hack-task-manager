import type { UserProfile } from '../../../domain';
import { Button, ButtonLink } from '../index';
import { STUDENTS } from '../../copy/students';
import './StudentRow.css';

interface StudentRowProps {
  student: UserProfile;
  onDisable: (student: UserProfile) => void;
}

/**
 * Fila de estudiante (DESIGN.md §7.14): nombre, correo y teléfono, con «Editar» y «Dar de baja».
 * Es un `<li>`: la lista que la envuelve la anuncia con su cantidad. En celular los botones bajan
 * debajo de los datos a ancho completo.
 */
export function StudentRow({ student, onDisable }: StudentRowProps) {
  return (
    <li className="student-row">
      <div className="student-row__info">
        <p className="student-row__name">{student.name}</p>
        <p className="student-row__contact">
          {student.email} · {student.phone}
        </p>
      </div>
      {student.active && <div className="student-row__actions">
        {/* El nombre accesible empieza con el texto visible y agrega a quién afecta. */}
        <ButtonLink variant="secondary" to={`/estudiantes/${student.id}/editar`} aria-label={STUDENTS.editLabel(student.name)}>
          {STUDENTS.edit}
        </ButtonLink>
        <Button variant="danger" aria-label={STUDENTS.disableLabel(student.name)} onClick={() => onDisable(student)}>
          {STUDENTS.disable}
        </Button>
      </div>}
    </li>
  );
}
