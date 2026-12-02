import { useCallback, useEffect, useState } from 'react';
import { isAppError } from '../../../application/errors';
import type { AppErrorCode } from '../../../application/errors';
import { useServices } from '../../../app/servicesContext';
import type { Task, UserProfile } from '../../../domain';

export type TaskFormData =
  | { status: 'loading' }
  | { status: 'error'; code: AppErrorCode; reload: () => void }
  | { status: 'notFound' }
  | { status: 'ready'; students: UserProfile[]; task: Task | null };

type Loaded = Exclude<TaskFormData, { status: 'loading' }>;

/**
 * Carga lo que necesita el formulario de tarea: los estudiantes activos para el Selector de
 * responsables (D-23) y, al editar, la tarea. Una tarea que no existe o está archivada se ve
 * como «no encontrada» (AC-E2-17): el port devuelve null y la pantalla no distingue por qué.
 */
export function useTaskFormData(taskId: string | undefined): TaskFormData {
  const { tasks, users } = useServices();
  const [attempt, setAttempt] = useState(0);
  // El resultado lleva la clave de la carga que lo produjo: si cambia la tarea o se reintenta,
  // el resultado viejo deja de valer y vuelve a verse «cargando» sin tocar el estado en el efecto.
  const [result, setResult] = useState<{ key: string; data: Loaded } | null>(null);
  const key = `${taskId ?? 'nueva'}:${attempt}`;

  const reload = useCallback(() => setAttempt((current) => current + 1), []);

  useEffect(() => {
    let cancelled = false;
    const load = async (): Promise<Loaded> => {
      try {
        const [students, task] = await Promise.all([
          users.listStudents({ activeOnly: true }),
          taskId === undefined ? Promise.resolve(null) : tasks.getById(taskId),
        ]);
        if (taskId !== undefined && task === null) return { status: 'notFound' };
        return { status: 'ready', students, task };
      } catch (error) {
        return { status: 'error', code: isAppError(error) ? error.code : 'desconocido', reload };
      }
    };
    void load().then((data) => {
      if (!cancelled) setResult({ key, data });
    });
    return () => {
      cancelled = true;
    };
  }, [key, taskId, tasks, users, reload]);

  return result !== null && result.key === key ? result.data : { status: 'loading' };
}
