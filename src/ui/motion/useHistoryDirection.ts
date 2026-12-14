import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { markTransition } from './screenTransition';
import type { TransitionDirection } from './screenTransition';

/**
 * Sentido de la transición cuando la navegación viene del historial: el botón atrás del mouse,
 * el gesto o botón atrás de Android, o «adelante» del navegador (spec 12, L-02).
 *
 * React Router repite la view transition al volver por el historial a una pantalla que la tuvo,
 * pero `<html data-transicion>` se queda con el sentido del último clic («adelante» al abrir el
 * detalle), y el detalle salía por la izquierda. Aquí se lee el índice que React Router guarda en
 * `history.state.idx`: si el nuevo es menor, se volvió atrás.
 */
export function useHistoryDirection(): void {
  const location = useLocation();
  const indexRef = useRef<number | null>(null);

  // Los push y replace no disparan popstate: el índice actual se toma tras cada cambio de ruta.
  useEffect(() => {
    indexRef.current = readHistoryIndex(window.history.state);
  }, [location]);

  useEffect(() => {
    function onPopState(event: PopStateEvent): void {
      const direction = historyDirection(indexRef.current, readHistoryIndex(event.state));
      if (direction) markTransition(direction);
    }
    // En captura, para dejar el sentido antes de que el router procese el popstate.
    window.addEventListener('popstate', onPopState, { capture: true });
    return () => window.removeEventListener('popstate', onPopState, { capture: true });
  }, []);
}

export function historyDirection(
  previous: number | null,
  next: number | null,
): TransitionDirection | null {
  if (previous === null || next === null || previous === next) return null;
  return next < previous ? 'atras' : 'adelante';
}

function readHistoryIndex(state: unknown): number | null {
  if (typeof state !== 'object' || state === null || !('idx' in state)) return null;
  const { idx } = state as { idx: unknown };
  return typeof idx === 'number' ? idx : null;
}
