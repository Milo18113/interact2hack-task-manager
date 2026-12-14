import { useCallback, useEffect, useState } from 'react';
import { useScreenCache } from '../../../app/screenCache';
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
 * Estudiantes del staff con sus estados de cuenta. El conteo de tareas se usa al dar de baja (R24.2).
 */
export function useStudentList() {
  const { users, tasks } = useServices();
  const cache = useScreenCache();
  // Lo último que se vio de la lista se pinta al instante; el efecto pide lo fresco (spec 12).
  const [state, setState] = useState<StudentListState>(
    () => {
      const cached = cache.get('students');
      return cached ? { status: 'ready', ...cached } : { status: 'loading' };
    },
  );
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    // Antes de pedir: si mientras tanto alguien escribe, esta lectura ya no entra al caché.
    const since = cache.generation();
    void (async () => {
      try {
        // En paralelo: el conteo de tareas solo se usa en el diálogo de baja, pero pedirlo ahora
        // evita una espera justo cuando el administrador ya decidió.
        const [students, board] = await Promise.all([users.listStudents({ activeOnly: false }), tasks.listForBoard()]);
        const ready: StudentListState = {
          status: 'ready',
          students: [...students].sort((a, b) => a.name.localeCompare(b.name, 'es')),
          taskCounts: countTasksByStudent(board),
        };
        // Se guarda aunque la pantalla ya no esté: así la próxima visita la pinta al instante.
        cache.set('students', { students: ready.students, taskCounts: ready.taskCounts }, since);
        if (!active || cache.generation() !== since) return;
        setState(ready);
      } catch (error) {
        if (active && cache.generation() === since) {
          setState({ status: 'error', code: isAppError(error) ? error.code : 'desconocido' });
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [users, tasks, cache, attempt]);

  const reload = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((value) => value + 1);
  }, []);

  /** Mueve a la sección de inactivos a quien acaba de darse de baja. */
  const markStudentInactive = useCallback((id: string) => {
    // El caché se invalidó en la baja. Al volver, se pide la lista con el estado actualizado.
    setState((previous) =>
      previous.status === 'ready'
        ? { ...previous, students: previous.students.map((student) => student.id === id ? { ...student, active: false } : student) }
        : previous,
    );
  }, []);

  return { state, reload, markStudentInactive };
}
