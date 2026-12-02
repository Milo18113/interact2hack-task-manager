import type { ReactNode } from 'react';

interface DetailActionBarProps {
  /** Ayuda arriba del botón: lo que falta, o quién confirmó la tarea (spec 01 §4.3). */
  help: string;
  children?: ReactNode;
}

/**
 * Barra inferior fija del detalle (DESIGN.md §7.6, H-19): la ayuda y la acción principal a ancho
 * completo en celular. Está fija al borde de la pantalla mientras se recorre el checklist.
 */
export function DetailActionBar({ help, children }: DetailActionBarProps) {
  return (
    <div className="action-bar">
      <div className="action-bar__inner">
        <p className="action-bar__help">{help}</p>
        {children}
      </div>
    </div>
  );
}
