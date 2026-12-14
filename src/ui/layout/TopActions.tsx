import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

/**
 * Hueco del encabezado donde cada pantalla pone sus acciones de arriba (spec 12): «Crear tarea» en
 * el Tablero y «Nuevo» en Estudiantes; la Campana del estudiante la pone el marco al lado.
 * AppShell crea el hueco; el CSS lo ubica en la fila del logo hasta 1024 px y a la altura del
 * título desde 1025 px. Así las acciones están siempre arriba a la derecha, una sola vez en el DOM.
 */
export const TopActionsSlotContext = createContext<HTMLElement | null>(null);

/**
 * Manda sus hijos al hueco del encabezado con un portal: el botón sigue siendo de la pantalla
 * (su estado y su ciclo de vida), pero se dibuja arriba. Fuera del marco (pantallas probadas
 * sueltas) se dibuja en su sitio.
 */
export function TopActions({ children }: { children: ReactNode }) {
  const slot = useContext(TopActionsSlotContext);
  return slot ? createPortal(children, slot) : <>{children}</>;
}
