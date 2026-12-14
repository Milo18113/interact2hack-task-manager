import { useState } from 'react';
import type { AnimationEvent } from 'react';

/**
 * `enter`: corre la animación de entrada. `idle`: ya entró y no queda ninguna animación aplicada.
 * `exit`: corre la de salida y, al terminar, se desmonta.
 */
export type PresencePhase = 'enter' | 'idle' | 'exit';

/**
 * Mantiene montado un elemento mientras corre su animación de salida. Sin esto, React lo quitaría
 * del DOM en el acto y la pantalla o el panel desaparecerían sin la animación inversa.
 *
 * El elemento se desmonta en `animationend`. Por eso, con el movimiento apagado o reducido, el CSS
 * del laboratorio usa duraciones de 1 ms en vez de `animation: none`: así el evento siempre llega.
 *
 * La fase `idle` existe por un bug que se vio en el laboratorio: una animación de `transform` que
 * se queda aplicada (fill-mode) convierte al elemento en el bloque contenedor de sus hijos
 * `position: fixed`. En el detalle, la barra de acción fija se desplazaba junto con el contenido.
 * Al terminar la entrada se quita la animación y la barra vuelve a anclarse al borde de la pantalla.
 */
export function usePresence(open: boolean) {
  const [mounted, setMounted] = useState(open);
  const [entered, setEntered] = useState(false);
  const [previousOpen, setPreviousOpen] = useState(open);

  // Estado derivado durante el render (patrón documentado de React): al cambiar `open` se reinicia
  // la entrada, y al abrir se monta de inmediato.
  if (open !== previousOpen) {
    setPreviousOpen(open);
    setEntered(false);
  }
  if (open && !mounted) setMounted(true);

  const phase: PresencePhase = open ? (entered ? 'idle' : 'enter') : 'exit';

  function onAnimationEnd(event: AnimationEvent<HTMLElement>) {
    // Las animaciones de los hijos (avisos escalonados, barridos) también burbujean hasta aquí.
    if (event.target !== event.currentTarget) return;
    if (open) setEntered(true);
    else setMounted(false);
  }

  return { mounted: mounted || open, phase, onAnimationEnd };
}
