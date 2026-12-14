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
 * Estudiantes activos del staff con el número de tareas de cada uno (R24.2). Los dados de baja no
 * aparecen y no se pueden restaurar en esta versión (decisión de spec, spec 01 §5.4).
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
        const [students, board] = await Promise.all([users.listStudents({ activeOnly: true }), tasks.listForBoard()]);
        const ready: StudentListState = {
          status: 'ready',
          students: [...students].sort((a, b) => a.name.localeCompare(b.name, 'es')),
          taskCounts: countTasksByStudent(board),
        };
        // Se guarda aunque la pantalla ya no esté: así la próxima visita la pinta al instante.
        cache.set('students', { students: ready.students, taskCounts: ready.taskCounts }, since);
        if (!active) return;
        setState(ready);
      } catch (error) {
        if (active) setState({ status: 'error', code: isAppError(error) ? error.code : 'desconocido' });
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

  /** Quita de la lista a quien acaba de darse de baja, sin volver a pedir todo. */
  const removeStudent = useCallback((id: string) => {
    // El caché lo vació la baja (`clear`): al volver, la lista se pide de nuevo sin quien se fue.
    setState((previous) =>
      previous.status === 'ready'
        ? { ...previous, students: previous.students.filter((student) => student.id !== id) }
        : previous,
    );
  }, []);

  return { state, reload, removeStudent };
}
