import { useCallback, useEffect, useState } from 'react';
import { useServices } from '../../../app/servicesContext';
import { isAppError } from '../../../application/errors';
import type { AppErrorCode } from '../../../application/errors';
import type { UserProfile } from '../../../domain';
import { countTasksByStudent } from './countTasksByStudent';

export type StudentListState =
  | { status: 'loading' }
  | { status: 'error'; code: AppErrorCode }
  | { status: 'ready'; students: UserProfile[]; taskCounts: ReadonlyMap<string, number> };

/**
 * Estudiantes activos del staff con el número de tareas de cada uno (R24.2). Los dados de baja no
 * aparecen y no se pueden restaurar en esta versión (decisión de spec, spec 01 §5.4).
 */
export function useStudentList() {
  const { users, tasks } = useServices();
  const [state, setState] = useState<StudentListState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        // En paralelo: el conteo de tareas solo se usa en el diálogo de baja, pero pedirlo ahora
        // evita una espera justo cuando el administrador ya decidió.
        const [students, board] = await Promise.all([users.listStudents({ activeOnly: true }), tasks.listForBoard()]);
        if (!active) return;
        setState({
          status: 'ready',
          students: [...students].sort((a, b) => a.name.localeCompare(b.name, 'es')),
          taskCounts: countTasksByStudent(board),
        });
      } catch (error) {
        if (active) setState({ status: 'error', code: isAppError(error) ? error.code : 'desconocido' });
      }
    })();
    return () => {
      active = false;
    };
  }, [users, tasks, attempt]);

  const reload = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((value) => value + 1);
  }, []);

  /** Quita de la lista a quien acaba de darse de baja, sin volver a pedir todo. */
  const removeStudent = useCallback((id: string) => {
    setState((previous) =>
      previous.status === 'ready'
        ? { ...previous, students: previous.students.filter((student) => student.id !== id) }
        : previous,
    );
  }, []);

  return { state, reload, removeStudent };
}
