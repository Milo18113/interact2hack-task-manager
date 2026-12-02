import { useId } from 'react';
import type { Progress } from '../../../domain';
import { TASK_DETAIL } from '../../copy/execution';
import { Button } from '../Button/Button';

interface ConfirmRowProps {
  progress: Progress;
  /** Hay pasos u observaciones sin guardar: confirmar espera a que se guarden (R12.1). */
  dirty: boolean;
  /** Lo guardado ya permite confirmar y no hay nada sin guardar. */
  canConfirmNow: boolean;
  onConfirm: () => void;
}

/**
 * El botón «Confirmar ejecución» (R11.1). Con pasos sin marcar queda deshabilitado, sigue enfocable y
 * dice por qué en texto enlazado con `aria-describedby` («Faltan 2 pasos por marcar», D-14, H-12).
 * Habilitado es secundario: el único botón primario de la pantalla es «Guardar avance» (D-08).
 */
export function ConfirmRow({ progress, dirty, canConfirmNow, onConfirm }: ConfirmRowProps) {
  const reasonId = useId();
  const missing = progress.total - progress.checked;
  const reason = missing > 0 ? TASK_DETAIL.reason.missing(missing) : dirty ? TASK_DETAIL.reason.saveFirst : null;

  return (
    <div className="confirm-row">
      <Button
        variant="secondary"
        disabled={!canConfirmNow}
        aria-describedby={canConfirmNow || reason === null ? undefined : reasonId}
        onClick={onConfirm}
      >
        {TASK_DETAIL.buttons.confirm}
      </Button>
      {!canConfirmNow && reason !== null ? (
        <p className="confirm-row__reason" id={reasonId}>
          {reason}
        </p>
      ) : null}
    </div>
  );
}
