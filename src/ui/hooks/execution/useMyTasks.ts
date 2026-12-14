import { useCallback, useEffect, useState } from 'react';
import { useScreenCache } from '../../../app/screenCache';
import { useServices } from '../../../app/servicesContext';
import type { AppErrorCode } from '../../../application/errors';
import type { Task } from '../../../domain';
import { TICK_MS, useNow } from './useNow';
import { toAppErrorCode } from './toAppErrorCode';

export type MyTasksState =
  | { status: 'loading' }
  | { status: 'error'; code: AppErrorCode }
  | { status: 'ready'; tasks: Task[] };

/**
 * Tareas del estudiante (R18.1) más la hora con la que se calcula todo. Se vuelven a pedir cada
 * 30 s en silencio (un compañero pudo confirmar o un administrador pudo reagendar) y `now`
 * avanza con ellas, así lo que vence con la pantalla abierta cambia de grupo solo (AC-E3-08).
 */
export function useMyTasks(): { state: MyTasksState; now: Date; reload: () => void } {
  const { tasks: repository } = useServices();
  const now = useNow();
  const cache = useScreenCache();
  // Lo último que se vio de esta lista se pinta al instante; el efecto pide lo fresco (spec 12).
  const [state, setState] = useState<MyTasksState>(() => {
    const cached = cache.get('my-tasks');
    return cached ? { status: 'ready', tasks: cached } : { status: 'loading' };
  });
  // Cambia al pulsar «Reintentar»: vuelve a correr el efecto, que es quien pide las tareas.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    let pending = false;
    const load = async (silent: boolean): Promise<void> => {
      // Una lectura lenta no debe competir con el siguiente refresco.
      if (pending) return;
      pending = true;
      // Antes de pedir: si mientras tanto alguien escribe, esta lectura ya no entra al caché.
      const since = cache.generation();
      try {
        const tasks = await repository.listMine();
        cache.set('my-tasks', tasks, since);
        if (active) setState({ status: 'ready', tasks });
      } catch (error) {
        // Un refresco en segundo plano que falla no debe tapar la lista que ya se ve.
        if (active && !silent) setState({ status: 'error', code: toAppErrorCode(error) });
      } finally {
        pending = false;
      }
    };
    void load(false);
    const id = setInterval(() => void load(true), TICK_MS);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [repository, cache, attempt]);

  const reload = useCallback((): void => {
    setState({ status: 'loading' });
    setAttempt((previous) => previous + 1);
  }, []);

  return { state, now, reload };
}
