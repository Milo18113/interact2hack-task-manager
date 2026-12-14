import { TASK_DETAIL } from '../../copy/execution';
import { Button } from '../Button/Button';
import { Dialog } from '../Dialog/Dialog';

interface ConfirmDialogProps {
  open: boolean;
  /** Nombres de todos los responsables: la tarea queda completada para todos (R11.3). */
  assigneeNames: readonly string[];
  busy: boolean;
  onConfirm: () => void;
  /** «Aún no» y Esc: el avance ya está guardado, solo se cierra el diálogo (AC-E3-24). */
  onCancel: () => void;
  /** El diálogo ya se cerró del todo: el foco vuelve a la barra (D-15). */
  onClosed?: () => void;
}

/** Diálogo «¿Confirmar la ejecución?» (R12.2, D-15): dice a quiénes alcanza y que queda a tu nombre. */
export function ConfirmDialog({ open, assigneeNames, busy, onConfirm, onCancel, onClosed }: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      onClosed={onClosed}
      title={TASK_DETAIL.dialog.title}
      actions={
        <>
          <Button disabled={busy} onClick={onConfirm}>
            {TASK_DETAIL.dialog.confirm}
          </Button>
          <Button variant="secondary" onClick={onCancel}>
            {TASK_DETAIL.dialog.notYet}
          </Button>
        </>
      }
    >
      {TASK_DETAIL.dialog.text(assigneeNames)}
    </Dialog>
  );
}
