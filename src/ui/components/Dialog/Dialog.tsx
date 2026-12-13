import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import './Dialog.css';

interface DialogProps {
  open: boolean;
  /** Se llama al pulsar Esc; los botones de `actions` cierran por su cuenta cambiando `open`. */
  onClose: () => void;
  preventEscape?: boolean;
  title: string;
  /** Texto del diálogo; se enlaza como descripción accesible. */
  children?: ReactNode;
  /** Botones de acción (primario o peligro, y secundario). */
  actions: ReactNode;
}

/**
 * Diálogo modal (DESIGN.md §7.6). Usa `<dialog>` nativo con `showModal()`: el navegador atrapa
 * el foco, inhabilita el resto de la página, cierra con Esc y devuelve el foco al control que
 * lo abrió. Es más fiable que reimplementarlo con un focus trap propio (H-01).
 */
export function Dialog({ open, onClose, preventEscape = false, title, children, actions }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const openRef = useRef(open);
  const titleId = useId();
  const textId = useId();

  useEffect(() => {
    openRef.current = open;
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={titleId}
      aria-describedby={children ? textId : undefined}
      // Esc cierra el diálogo nativo y dispara `close`; avisamos al dueño solo si aún lo cree abierto
      // (si lo cerró él mismo con un botón, `open` ya es false y no hay nada que avisar).
      onCancel={(event) => {
        if (preventEscape) event.preventDefault();
      }}
      onClose={() => {
        if (openRef.current) onClose();
      }}
    >
      <h2 className="dialog__title" id={titleId}>
        {title}
      </h2>
      {children ? (
        <div className="dialog__text" id={textId}>
          {children}
        </div>
      ) : null}
      <div className="dialog__actions">{actions}</div>
    </dialog>
  );
}
