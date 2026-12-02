import type { ReactNode } from 'react';
import './PageHeading.css';

interface PageHeadingProps {
  /** Título de la pantalla: «Mis tareas», «Tablero»… Se escribe en tipo oración; el CSS lo pasa a mayúsculas. */
  title: string;
  /** Acciones a la derecha en escritorio, p. ej. el botón «Crear tarea» (el bloque morado de la pantalla). */
  actions?: ReactNode;
}

/** Título de pantalla en `--texto-pantalla` (DESIGN.md §5.3) con sus acciones. Es el `<h1>` de la página. */
export function PageHeading({ title, actions }: PageHeadingProps) {
  return (
    <div className="page-heading">
      <h1 className="page-heading__title">{title}</h1>
      {actions ? <div className="page-heading__actions">{actions}</div> : null}
    </div>
  );
}
