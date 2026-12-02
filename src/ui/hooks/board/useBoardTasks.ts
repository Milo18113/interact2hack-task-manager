import { useCallback, useEffect, useState } from 'react';
import { useServices } from '../../../app/servicesContext';
import { isAppError } from '../../../application/errors';
import type { AppErrorCode } from '../../../application/errors';
import type { Task } from '../../../domain';

/**
 * Cada cuánto se vuelve a pedir el tablero (AC-E4-12: «a más tardar en 30 s»). Los estados que
 * dependen de la hora (próxima a vencer, vencida) y los cambios de los estudiantes solo se ven
 * si se vuelve a calcular, y el tablero no tiene tiempo real (spec 00).
 */
export const BOARD_REFRESH_MS = 30_000;

export type BoardState =
  | { status: 'loading' }
  | { status: 'error'; code: AppErrorCode }
  | {
      status: 'ready';
      tasks: Task[];
      /** La hora con la que se calcula todo; se renueva en cada actualización. */
      now: Date;
      /** La última actualización automática falló: se muestran los datos anteriores. */
      refreshFailed: boolean;
    };

export interface UseBoardTasks {
  state: BoardState;
  /** Vuelve a la pantalla de carga y pide el tablero otra vez (botón «Reintentar»). */
  retry: () => void;
}

/**
 * Carga las tareas del tablero y las mantiene al día: al montar, cada `refreshMs` y cuando el
 * administrador vuelve a la pestaña. Un error en la primera carga es un error de pantalla; uno
 * en una actualización conserva lo último que se cargó y lo señala con `refreshFailed`.
 */
export function useBoardTasks(refreshMs: number = BOARD_REFRESH_MS): UseBoardTasks {
  const { tasks: repository, clock } = useServices();
  const [state, setState] = useState<BoardState>({ status: 'loading' });
  // «Reintentar» cambia este número para que el efecto vuelva a sincronizarse con el repositorio.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    // Una respuesta lenta no debe pisar a una más reciente, ni llegar después de desmontar.
    let latestRequest = 0;

    const refresh = async (): Promise<void> => {
      const request = ++latestRequest;
      try {
        const tasks = await repository.listForBoard();
        if (!active || request !== latestRequest) return;
        setState({ status: 'ready', tasks, now: clock.now(), refreshFailed: false });
      } catch (error) {
        if (!active || request !== latestRequest) return;
        const code: AppErrorCode = isAppError(error) ? error.code : 'desconocido';
        // `now` avanza aunque falle la red: los estados por tiempo se recalculan con los datos que hay.
        setState((previous) =>
          previous.status === 'ready'
            ? { ...previous, now: clock.now(), refreshFailed: true }
            : { status: 'error', code },
        );
      }
    };

    void refresh();
    const timer = setInterval(() => void refresh(), refreshMs);
    const refreshWhenVisible = (): void => {
      if (document.visibilityState === 'visible') void refresh();
    };
    document.addEventListener('visibilitychange', refreshWhenVisible);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
    };
  }, [repository, clock, refreshMs, attempt]);

  const retry = useCallback((): void => {
    setState({ status: 'loading' });
    setAttempt((current) => current + 1);
  }, []);

  return { state, retry };
}
