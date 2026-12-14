import { useCallback, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { computeStatus, formatTime, relativeDay } from '../../../domain';
import type { Task } from '../../../domain';
import { TASK_DETAIL } from '../../copy/execution';
import type { TaskDetail } from '../../hooks/execution/useTaskDetail';
import { Button } from '../Button/Button';
import { FlashNotice } from '../FlashNotice/FlashNotice';
import { ChecklistSection } from './ChecklistSection';
import { ConfirmDialog } from './ConfirmDialog';
import { DetailActionBar } from './DetailActionBar';
import { FeedbackNotice } from './FeedbackNotice';
import { FeedbackToast } from './FeedbackToast';
import { NotesSection } from './NotesSection';
import { TaskDetailHeader } from './TaskDetailHeader';
import './TaskDetail.css';

import { ReopeningHistory } from './ReopeningHistory';

interface TaskDetailViewProps {
  detail: TaskDetail;
  task: Task;
  now: Date;
  timeZone: string;
  /** El administrador ve el detalle en solo lectura (R12.3, R19.4); el estudiante responsable ejecuta. */
  isAdmin: boolean;
  /** Botones «Editar» y «Archivar» del administrador; los escribe el agente de E2. */
  adminActions?: ReactNode;
  /** Ids de cuentas dadas de baja, para «(cuenta deshabilitada)» en la vista del administrador. */
  disabledAccountIds: ReadonlySet<string>;
}

/**
 * Detalle de tarea para los dos perfiles (spec 01 §4.3 y §5.2): encabezado, checklist compartido,
 * observaciones y, para el estudiante, la barra con la acción de la spec 08 y su diálogo.
 */
export function TaskDetailView({ detail, task, now, timeZone, isAdmin, adminActions, disabledAccountIds }: TaskDetailViewProps) {
  const completed = computeStatus(task, now) === 'completed';
  const readOnly = isAdmin || completed || detail.locked;
  const saving = detail.busy !== null;
  const confirming = detail.primaryAction === 'confirm';
  const actionTrigger = useRef<HTMLButtonElement | null>(null);

  // El diálogo ya terminó de salir: el foco vuelve a la barra, cuya acción pasa a «Confirmar
  // ejecución» (D-15). Si la tarea ya se confirmó, el botón no existe y no hay a dónde volver.
  const focusActionBar = useCallback(() => {
    if (actionTrigger.current?.isConnected) actionTrigger.current.focus();
  }, []);

  // Estado derivado de cambios (patrón «valor anterior» de React, sin efectos):
  // - `pulse` cuenta las veces que se cerró el diálogo sin confirmar; cada una hace destellar dos
  //   veces «Confirmar ejecución» (L-06, L-07).
  // - `celebrate` se enciende cuando la tarea pasa a Completada porque este estudiante la confirmó
  //   (spec 12, AC-12-06): no si otra persona ya la había confirmado (llega con un error) ni en la
  //   vista del administrador.
  const [pulse, setPulse] = useState(0);
  const [previousConfirmOpen, setPreviousConfirmOpen] = useState(detail.confirmOpen);
  if (detail.confirmOpen !== previousConfirmOpen) {
    setPreviousConfirmOpen(detail.confirmOpen);
    if (!detail.confirmOpen && confirming) setPulse(pulse + 1);
  }
  const [celebrate, setCelebrate] = useState(false);
  const [previousCompleted, setPreviousCompleted] = useState(completed);
  if (completed !== previousCompleted) {
    setPreviousCompleted(completed);
    setCelebrate(completed && !isAdmin && detail.feedback?.kind === 'success');
  }

  // Cada resultado bueno se monta con un `key` nuevo para repetir el barrido del aviso flotante.
  const success = detail.feedback?.kind === 'success' ? detail.feedback : null;
  const [toast, setToast] = useState<{ feedback: typeof success; key: number }>({ feedback: success, key: 0 });
  if (success !== toast.feedback) setToast({ feedback: success, key: toast.key + 1 });
  const back = isAdmin
    ? { to: '/tablero', label: TASK_DETAIL.backToBoard }
    : { to: '/mis-tareas', label: TASK_DETAIL.backToMyTasks };

  const confirmation = task.confirmation;
  const confirmedText = confirmation
    ? TASK_DETAIL.confirmedBy(
        confirmation.by.name,
        relativeDay(confirmation.at, now, timeZone),
        formatTime(confirmation.at, timeZone),
        disabledAccountIds.has(confirmation.by.id),
      )
    : null;

  // L-01: la ayuda no cambia al marcar pasos ni al guardar; distraía y confundía. Solo dicen otra
  // cosa la tarea archivada, la completada (quién confirmó) y la vencida (L-08, R15.2).
  let barHelp: string;
  if (detail.locked) barHelp = TASK_DETAIL.bar.archived;
  else if (confirmedText !== null) barHelp = confirmedText;
  else if (computeStatus(task, now) === 'overdue') barHelp = TASK_DETAIL.bar.overdue(formatTime(task.dueAt, timeZone));
  else barHelp = TASK_DETAIL.bar.missing(detail.progress.total);

  const classes = ['task-detail', isAdmin ? null : 'task-detail--with-bar', celebrate ? 'task-detail--celebrate' : null]
    .filter(Boolean)
    .join(' ');

  return (
    <article className={classes}>
      <FlashNotice />
      <TaskDetailHeader task={task} now={now} timeZone={timeZone} back={back} />
      {adminActions ? <div className="task-detail__admin-actions">{adminActions}</div> : null}
      {detail.feedback?.kind === 'error' ? <FeedbackNotice feedback={detail.feedback} onRetry={detail.retry} /> : null}
      {/* Con el diálogo abierto el aviso quedaría detrás del velo y gastaría sus 3,2 s sin verse:
          aparece al cerrarse («Aún no» o Esc). */}
      {toast.feedback && !detail.confirmOpen ? <FeedbackToast key={toast.key} feedback={toast.feedback} /> : null}
      {isAdmin && task.reopenings?.length ? <ReopeningHistory entries={task.reopenings} timeZone={timeZone} /> : null}
      {isAdmin && confirmedText !== null ? <p className="detail-confirmation">{confirmedText}</p> : null}
      <ChecklistSection steps={detail.steps} progress={detail.progress} readOnly={readOnly || saving} onToggle={detail.toggleStep} />
      <NotesSection value={detail.notes} onChange={detail.setNotes} readOnly={readOnly} saving={saving} />
      {!isAdmin && !readOnly ? (
        <>
          <DetailActionBar help={barHelp}>
            {/* Con el diálogo abierto el primario pasa a contorno: solo un bloque morado a la vez (D-08).
                `data-pulse` alterna entre dos animaciones iguales para repetir el destello sin volver a
                montar el botón (montarlo de nuevo perdería el foco que acaba de recibir). */}
            <div
              className="confirm-pulse"
              data-pulse={pulse === 0 || !confirming ? undefined : pulse % 2 === 1 ? 'a' : 'b'}
            >
              <Button
                variant={detail.confirmOpen ? 'secondary' : 'primary'}
                icon={confirming ? 'check' : 'save'}
                fullWidth
                disabled={detail.busy !== null}
                onClick={(event) => {
                  actionTrigger.current = event.currentTarget;
                  if (confirming) detail.openConfirm();
                  else detail.save();
                }}
              >
                {TASK_DETAIL.buttons[detail.primaryAction]}
              </Button>
            </div>
          </DetailActionBar>
          <ConfirmDialog
            open={detail.confirmOpen}
            assigneeNames={task.assignees.map((assignee) => assignee.name)}
            busy={detail.busy !== null}
            onConfirm={detail.confirm}
            onCancel={detail.closeConfirm}
            onClosed={focusActionBar}
          />
        </>
      ) : null}
      {!isAdmin && readOnly ? <DetailActionBar help={barHelp} /> : null}
    </article>
  );
}
