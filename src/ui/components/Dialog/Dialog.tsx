import { useEffect, useId, useRef } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import { closeAfterExit } from './closeAfterExit';
import './Dialog.css';

interface DialogProps {
  open: boolean;
  /** Se llama al pulsar Esc; los botones de `actions` cierran por su cuenta cambiando `open`. */
  onClose: () => void;
  preventEscape?: boolean;
  dismissOnBackdrop?: boolean;
  className?: string;
  title: string;
  /** Texto del diálogo; se enlaza como descripción accesible. */
  children?: ReactNode;
  /** Botones de acción (primario o peligro, y secundario). */
  actions: ReactNode;
  /**
   * Se llama cuando el diálogo ya se cerró del todo (después de la salida animada). Es el momento
   * de devolver el foco: mientras el diálogo sigue modal, el resto de la página no lo acepta.
   */
  onClosed?: () => void;
}

function isBackdrop(event: MouseEvent<HTMLDialogElement>): boolean {
  if (event.target !== event.currentTarget) return false;
  const bounds = event.currentTarget.getBoundingClientRect();
  return event.clientX < bounds.left || event.clientX > bounds.right
    || event.clientY < bounds.top || event.clientY > bounds.bottom;
}

/**
 * Diálogo modal (DESIGN.md §7.6). Usa `<dialog>` nativo con `showModal()`: el navegador atrapa
 * el foco, inhabilita el resto de la página, cierra con Esc y devuelve el foco al control que
 * lo abrió. Es más fiable que reimplementarlo con un focus trap propio (H-01).
 */
export function Dialog({ open, onClose, preventEscape = false, dismissOnBackdrop = false, className, title, children, actions, onClosed }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const startedOnBackdrop = useRef(false);
  const openRef = useRef(open);
  const wasOpen = useRef(false);
  const onClosedRef = useRef(onClosed);

  useEffect(() => {
    onClosedRef.current = onClosed;
  }, [onClosed]);
  const titleId = useId();
  const textId = useId();

  useEffect(() => {
    openRef.current = open;
    const dialog = ref.current;
    if (!dialog) return;
    const closing = !open && wasOpen.current;
    wasOpen.current = open;
    if (open && !dialog.open) dialog.showModal();
    // Al cerrar, primero la salida animada y luego `close()` (spec 12, L-07); `onClosed` llega con
    // el evento `close`. Si el navegador ya lo había cerrado por su cuenta, se avisa ahora.
    if (closing && dialog.open) return closeAfterExit(dialog);
    if (closing) onClosedRef.current?.();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={className ? `dialog ${className}` : 'dialog'}
      onPointerDown={(event) => {
        startedOnBackdrop.current = dismissOnBackdrop && isBackdrop(event);
      }}
      onClick={(event) => {
        const shouldDismiss = startedOnBackdrop.current && isBackdrop(event);
        startedOnBackdrop.current = false;
        if (shouldDismiss && open && !preventEscape) onClose();
      }}
      aria-labelledby={titleId}
      aria-describedby={children ? textId : undefined}
      // Esc cierra el diálogo nativo y dispara `close`; avisamos al dueño solo si aún lo cree abierto
      // (si lo cerró él mismo con un botón, `open` ya es false y no hay nada que avisar).
      onCancel={(event) => {
        // Esc: en vez de dejar que el navegador lo cierre en seco, se le pide al dueño que lo cierre
        // (`open` → false) para que salga con su animación. `preventEscape` no deja cerrarlo.
        event.preventDefault();
        if (!preventEscape) onClose();
      }}
      onClose={() => {
        if (openRef.current) onClose();
        else onClosedRef.current?.();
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
