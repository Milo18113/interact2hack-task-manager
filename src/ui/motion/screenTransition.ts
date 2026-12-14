/**
 * Sentido de la transición entre la lista y el detalle de tarea (spec 12, L-02).
 *
 * Los enlaces que la usan llevan `viewTransition` (React Router envuelve la navegación en
 * `document.startViewTransition`) y, al hacer clic, dejan el sentido en `<html data-transicion>`.
 * El CSS de `styles/motion.css` lo lee: «adelante» entra el detalle desde la derecha; «atras» el
 * detalle sale hacia la derecha y vuelve la lista.
 */
export type TransitionDirection = 'adelante' | 'atras';

export function markTransition(direction: TransitionDirection): void {
  document.documentElement.dataset.transicion = direction;
}

/**
 * En táctil no se usan View Transitions: en Chrome para Android la lista ⇄ detalle no se veía.
 * Allí el deslizamiento es CSS normal (`styles/motion.css`, `pointer: coarse`).
 */
export function canUseViewTransitions(): boolean {
  return !window.matchMedia?.('(pointer: coarse)').matches;
}
