import { useEffect, useRef } from 'react';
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
  const dialogWasOpen = useRef(false);

  useEffect(() => {
    if (dialogWasOpen.current && !detail.confirmOpen && actionTrigger.current?.isConnected) {
      actionTrigger.current.focus();
    }
    dialogWasOpen.current = detail.confirmOpen;
  }, [detail.confirmOpen]);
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

  let barHelp: string;
  if (detail.locked) barHelp = TASK_DETAIL.bar.archived;
  else if (confirmedText !== null) barHelp = confirmedText;
  else if (computeStatus(task, now) === 'overdue') barHelp = TASK_DETAIL.bar.overdue(formatTime(task.dueAt, timeZone));
  else if (confirming) barHelp = TASK_DETAIL.bar.readyToConfirm;
  else if (detail.progress.checked === detail.progress.total) barHelp = TASK_DETAIL.bar.allMarked;
  else barHelp = TASK_DETAIL.bar.missing(detail.progress.total);

  return (
    <article className={isAdmin ? 'task-detail' : 'task-detail task-detail--with-bar'}>
      <FlashNotice />
      <TaskDetailHeader task={task} now={now} timeZone={timeZone} back={back} />
      {adminActions ? <div className="task-detail__admin-actions">{adminActions}</div> : null}
      {detail.feedback ? <FeedbackNotice feedback={detail.feedback} onRetry={detail.retry} /> : null}
      {isAdmin && task.reopenings?.length ? <ReopeningHistory entries={task.reopenings} timeZone={timeZone} /> : null}
      {isAdmin && confirmedText !== null ? <p className="detail-confirmation">{confirmedText}</p> : null}
      <ChecklistSection steps={detail.steps} progress={detail.progress} readOnly={readOnly || saving} onToggle={detail.toggleStep} />
      <NotesSection value={detail.notes} onChange={detail.setNotes} readOnly={readOnly} saving={saving} />
      {!isAdmin && !readOnly ? (
        <>
          <DetailActionBar help={barHelp}>
            {/* Con el diálogo abierto el primario pasa a contorno: solo un bloque morado a la vez (D-08). */}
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
          </DetailActionBar>
          <ConfirmDialog
            open={detail.confirmOpen}
            assigneeNames={task.assignees.map((assignee) => assignee.name)}
            busy={detail.busy !== null}
            onConfirm={detail.confirm}
            onCancel={detail.closeConfirm}
          />
        </>
      ) : null}
      {!isAdmin && readOnly ? <DetailActionBar help={barHelp} /> : null}
    </article>
  );
}
