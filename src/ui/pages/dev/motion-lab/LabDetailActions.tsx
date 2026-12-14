import { computeStatus, formatTime, relativeDay } from '../../../../domain';
import type { Task } from '../../../../domain';
import { Button } from '../../../components';
import { ConfirmDialog } from '../../../components/tasks-student/ConfirmDialog';
import { DetailActionBar } from '../../../components/tasks-student/DetailActionBar';
import { TASK_DETAIL } from '../../../copy/execution';

interface LabDetailActionsProps {
  /** La tarea con los pasos de la pantalla (sin guardar incluidos). */
  task: Task;
  now: Date;
  timeZone: string;
  /** Ya respondió «Aún no» con todo marcado: el primario pasa a «Confirmar ejecución». */
  confirming: boolean;
  /** Cambia en cada «Aún no»: vuelve a montar el botón y repite el destello. */
  pulseKey: number;
  dialogOpen: boolean;
  onSave: () => void;
  onOpenConfirm: () => void;
  onConfirm: () => void;
  onNotYet: () => void;
}

/**
 * Ayuda de la barra (L-01): mientras la tarea está abierta no cambia al marcar pasos. Vencida dice
 * a qué hora venció (R15.2) y completada dice quién confirmó (R11.4).
 */
function barHelp(task: Task, now: Date, timeZone: string): string {
  const status = computeStatus(task, now);
  if (status === 'completed' && task.confirmation) {
    const { by, at } = task.confirmation;
    return TASK_DETAIL.confirmedBy(by.name, relativeDay(at, now, timeZone), formatTime(at, timeZone));
  }
  if (status === 'overdue') return TASK_DETAIL.bar.overdue(formatTime(task.dueAt, timeZone));
  return TASK_DETAIL.bar.missing(task.steps.length);
}

/**
 * Barra de acción y diálogo «¿Confirmar la ejecución?» reales, con el flujo de la spec 08 (opción A):
 * guardar con todo marcado abre el diálogo; «Aún no» o Esc lo cierran, el primario pasa a
 * «Confirmar ejecución» y, 1 s después, destella dos veces. Ese botón vuelve a abrir el diálogo.
 */
export function LabDetailActions(props: LabDetailActionsProps) {
  const { task, now, timeZone, confirming, pulseKey, dialogOpen } = props;
  const completed = computeStatus(task, now) === 'completed';
  const help = barHelp(task, now, timeZone);
  if (completed) return <DetailActionBar help={help} />;

  return (
    <>
      <DetailActionBar help={help}>
        {confirming ? (
          <div className="lab-confirm-pulse" key={pulseKey}>
            {/* Con el diálogo abierto el primario pasa a contorno: un solo bloque morado (D-08). */}
            <Button variant={dialogOpen ? 'secondary' : 'primary'} icon="check" fullWidth onClick={props.onOpenConfirm}>
              {TASK_DETAIL.buttons.confirm}
            </Button>
          </div>
        ) : (
          <Button variant={dialogOpen ? 'secondary' : 'primary'} icon="save" fullWidth onClick={props.onSave}>
            {TASK_DETAIL.buttons.save}
          </Button>
        )}
      </DetailActionBar>
      <ConfirmDialog
        open={dialogOpen}
        assigneeNames={task.assignees.map((assignee) => assignee.name)}
        busy={false}
        onConfirm={props.onConfirm}
        onCancel={props.onNotYet}
      />
    </>
  );
}
