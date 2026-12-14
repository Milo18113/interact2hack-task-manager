import { useState } from 'react';
import type { MouseEvent } from 'react';
import { computeProgress, computeStatus, formatTime } from '../../../../domain';
import type { Task } from '../../../../domain';
import { ChecklistSection } from '../../../components/tasks-student/ChecklistSection';
import { TaskDetailHeader } from '../../../components/tasks-student/TaskDetailHeader';
import { TASK_DETAIL } from '../../../copy/execution';
import { LabDetailActions } from './LabDetailActions';
import { LabDetailSkeleton } from './LabDetailSkeleton';
import { LabToast } from './LabToast';
import type { LabFeedback } from './LabToast';
import { useSimulatedLoad } from './useSimulatedLoad';

/** Lo que tarda en «llegar» el detalle (antes de la cámara lenta): se ve mientras entra la pantalla. */
const LOAD_MS = 700;

interface LabTaskDetailProps {
  task: Task;
  now: Date;
  timeZone: string;
  toastPlacement: 'flotante' | 'arriba';
  /** Multiplicador de la cámara lenta: también estira el tiempo que el aviso queda en pantalla. */
  slowMotion: number;
  onBack: () => void;
  onTaskChange: (task: Task) => void;
}

/**
 * Detalle de tarea con los componentes reales: encabezado, checklist, barra de acción fija y
 * diálogo de confirmación. El estado vive aquí; la barra y el diálogo, en `LabDetailActions`.
 */
export function LabTaskDetail({ task, now, timeZone, toastPlacement, slowMotion, onBack, onTaskChange }: LabTaskDetailProps) {
  const [steps, setSteps] = useState(task.steps);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);
  const [feedback, setFeedback] = useState<LabFeedback | null>(null);
  const [celebrating, setCelebrating] = useState(false);
  const loading = useSimulatedLoad(LOAD_MS * slowMotion);

  const current: Task = { ...task, steps };
  const progress = computeProgress(current);
  const completed = computeStatus(task, now) === 'completed';
  const time = formatTime(now, timeZone);

  function notify(title: string, text: string) {
    setFeedback((previous) => ({ key: (previous?.key ?? 0) + 1, tone: 'lime', title, text }));
  }

  function toggle(stepId: string, checked: boolean) {
    setSteps((previous) => previous.map((step) => (step.id === stepId ? { ...step, checked } : step)));
    setConfirming(false);
  }

  function save() {
    onTaskChange(current);
    notify(TASK_DETAIL.results.saved.title, TASK_DETAIL.results.saved.text(progress.checked, progress.total, time));
    if (progress.checked === progress.total) setDialogOpen(true);
  }

  function notYet() {
    setDialogOpen(false);
    setConfirming(true);
    setPulseKey((key) => key + 1);
  }

  function confirm() {
    setDialogOpen(false);
    onTaskChange({ ...current, confirmation: { by: { id: 'ana', name: 'Ana Torres' }, at: now } });
    setCelebrating(true);
    notify(TASK_DETAIL.results.confirmed.title, TASK_DETAIL.results.confirmed.text(task.title, time));
  }

  function interceptBack(event: MouseEvent<HTMLDivElement>) {
    if (!(event.target as HTMLElement).closest('.detail-header__back')) return;
    event.preventDefault();
    onBack();
  }

  if (loading) return <LabDetailSkeleton steps={task.steps.length} />;

  const toast = feedback ? (
    <LabToast feedback={feedback} placement={toastPlacement} slowMotion={slowMotion} onDone={() => setFeedback(null)} />
  ) : null;

  return (
    <div
      className={`task-detail task-detail--with-bar lab-detail${celebrating ? ' lab-detail--celebrate' : ''}`}
      onClickCapture={interceptBack}
    >
      <TaskDetailHeader task={current} now={now} timeZone={timeZone} back={{ to: '/mis-tareas', label: TASK_DETAIL.backToMyTasks }} />
      {toastPlacement === 'arriba' ? toast : null}
      <ChecklistSection steps={steps} progress={progress} readOnly={completed} onToggle={toggle} />
      {toastPlacement === 'flotante' ? toast : null}
      <LabDetailActions
        task={current}
        now={now}
        timeZone={timeZone}
        confirming={confirming}
        pulseKey={pulseKey}
        dialogOpen={dialogOpen}
        onSave={save}
        onOpenConfirm={() => setDialogOpen(true)}
        onConfirm={confirm}
        onNotYet={notYet}
      />
    </div>
  );
}
