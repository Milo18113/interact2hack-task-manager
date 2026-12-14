import { useCallback, useEffect, useMemo, useState } from 'react';
import { useScreenCache } from '../../../app/screenCache';
import { useServices } from '../../../app/servicesContext';
import { isAppError } from '../../../application/errors';
import type { AppErrorCode } from '../../../application/errors';
import { confirmTask } from '../../../application/use-cases/confirmTask';
import { computeProgress, diffSteps, formatTime, shouldAskToConfirmAfterSave } from '../../../domain';
import { taskDetailAction } from '../../../domain/task/confirmation';
import type { Progress, Task } from '../../../domain';
import { genericErrorMessage } from '../../copy/common';
import { TASK_DETAIL } from '../../copy/execution';
import { toAppErrorCode } from './toAppErrorCode';

export type DetailPhase = 'loading' | 'error' | 'notFound' | 'ready';

/** Resultado de la última acción, listo para pintarse como Aviso (spec 01 §4.3). */
export interface DetailFeedback {
  kind: 'success' | 'error';
  title?: string;
  text: string;
  /** Qué vuelve a intentar el botón «Reintentar»; ausente = sin reintento. */
  retry?: 'save' | 'confirm';
}

type Busy = 'saving' | 'confirming' | null;

export interface TaskDetail {
  phase: DetailPhase;
  errorMessage: string;
  reload: () => void;
  /** La tarea tal como está guardada: de ella salen el estado, la confirmación y el vencimiento. */
  task: Task | null;
  /** Los pasos con lo que el usuario marcó sin guardar. */
  steps: Task['steps'];
  notes: string;
  /** Avance con lo marcado en pantalla («2 de 5 pasos»). */
  progress: Progress;
  /** Acción del detalle editable según el avance guardado y el borrador (spec 08). */
  primaryAction: 'save' | 'confirm';
  /** Archivada mientras estaba abierta: ya no se puede modificar. */
  locked: boolean;
  feedback: DetailFeedback | null;
  busy: Busy;
  confirmOpen: boolean;
  toggleStep: (stepId: string, checked: boolean) => void;
  setNotes: (notes: string) => void;
  save: () => void;
  confirm: () => void;
  retry: (action: 'save' | 'confirm') => void;
  openConfirm: () => void;
  closeConfirm: () => void;
}

/**
 * Estado y acciones del detalle de tarea (E3). Guarda la tarea tal como está en la base y, aparte,
 * lo que el usuario marcó sin guardar: «marcado y guardado» es lo que cuenta para el estado (R9),
 * y al guardar solo viajan los pasos que cambió, así dos responsables no se desmarcan entre sí (R10).
 */
export function useTaskDetail(taskId: string | undefined): TaskDetail {
  const { tasks: repository, clock, timeZone } = useServices();
  // Guardar o confirmar cambia las listas: el caché se vacía aunque falle, porque un conflicto
  // (otra persona ya confirmó, la tarea se archivó) también deja viejas las listas (spec 12).
  const screenCache = useScreenCache();
  const [phase, setPhase] = useState<DetailPhase>('loading');
  const [errorCode, setErrorCode] = useState<AppErrorCode>('desconocido');
  const [task, setTask] = useState<Task | null>(null);
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const [notesDraft, setNotesDraft] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<DetailFeedback | null>(null);
  const [busy, setBusy] = useState<Busy>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [locked, setLocked] = useState(false);

  /** Reemplaza la tarea guardada y descarta lo que había sin guardar (todo ya viajó o se recarga). */
  const adopt = useCallback((saved: Task): void => {
    setTask(saved);
    setOverrides({});
    setNotesDraft(null);
  }, []);

  // Cambia al pulsar «Reintentar»: vuelve a correr el efecto, que es quien pide la tarea.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (taskId === undefined) return;
    let active = true;
    void (async () => {
      try {
        const found = await repository.getById(taskId);
        if (!active) return;
        if (found === null) {
          setPhase('notFound');
          return;
        }
        adopt(found);
        setPhase('ready');
      } catch (error) {
        if (!active) return;
        setErrorCode(toAppErrorCode(error));
        setPhase('error');
      }
    })();
    return () => {
      active = false;
    };
  }, [repository, taskId, attempt, adopt]);

  const reload = useCallback((): void => {
    setPhase('loading');
    setAttempt((previous) => previous + 1);
  }, []);

  const steps = useMemo(
    () => (task ? task.steps.map((step) => ({ ...step, checked: overrides[step.id] ?? step.checked })) : []),
    [task, overrides],
  );
  const notes = notesDraft ?? task?.notes ?? '';
  const edited = useMemo(() => (task ? { ...task, steps } : null), [task, steps]);
  const changes = useMemo(() => (task && edited ? diffSteps(task, edited) : []), [task, edited]);
  const notesChange = notes !== (task?.notes ?? '') ? notes : null;
  const dirty = changes.length > 0 || notesChange !== null;
  const progress = useMemo<Progress>(() => (edited ? computeProgress(edited) : { checked: 0, total: 0 }), [edited]);
  const primaryAction = task ? taskDetailAction(task, dirty) : 'save';

  const toggleStep = useCallback(
    (stepId: string, checked: boolean): void => setOverrides((previous) => ({ ...previous, [stepId]: checked })),
    [],
  );

  /** Otro responsable cambió la tarea mientras estaba abierta: se vuelve a leer y se explica qué pasó. */
  const explain = useCallback(
    async (code: AppErrorCode, action: 'save' | 'confirm'): Promise<void> => {
      if (code === 'tarea_archivada') {
        setLocked(true);
        setFeedback({ kind: 'error', text: TASK_DETAIL.errors.archived });
        return;
      }
      if (code === 'ya_confirmada' || code === 'pasos_incompletos') {
        const fresh = taskId === undefined ? null : await repository.getById(taskId).catch(() => null);
        if (fresh !== null) adopt(fresh);
        if (code === 'ya_confirmada' && fresh?.confirmation) {
          setFeedback({
            kind: 'error',
            text: TASK_DETAIL.errors.alreadyConfirmed(fresh.confirmation.by.name, formatTime(fresh.confirmation.at, timeZone)),
          });
          return;
        }
        if (code === 'pasos_incompletos' && fresh !== null) {
          const missing = fresh.steps.filter((step) => !step.checked).length;
          setFeedback({ kind: 'error', text: TASK_DETAIL.errors.incompleteSteps(Math.max(missing, 1)) });
          return;
        }
      }
      setFeedback(
        action === 'save'
          ? { kind: 'error', ...TASK_DETAIL.errors.saveFailed, retry: 'save' }
          : {
              kind: 'error',
              title: TASK_DETAIL.errors.confirmFailed.title,
              text: genericErrorMessage(code),
              retry: 'confirm',
            },
      );
    },
    [repository, taskId, adopt, timeZone],
  );

  const save = useCallback((): void => {
    if (task === null || busy !== null || locked) return;
    setBusy('saving');
    setFeedback(null);
    void (async () => {
      try {
        const saved = await repository.saveProgress(task.id, changes, notesChange);
        adopt(saved);
        const { checked, total } = computeProgress(saved);
        setFeedback({
          kind: 'success',
          title: TASK_DETAIL.results.saved.title,
          text: TASK_DETAIL.results.saved.text(checked, total, formatTime(clock.now(), timeZone)),
        });
        // R12.2: guardar con todos los pasos marcados pregunta si se confirma la ejecución.
        if (shouldAskToConfirmAfterSave(saved)) setConfirmOpen(true);
      } catch (error) {
        await explain(isAppError(error) ? error.code : 'desconocido', 'save');
      } finally {
        screenCache.clear();
        setBusy(null);
      }
    })();
  }, [task, busy, locked, repository, changes, notesChange, adopt, clock, timeZone, explain, screenCache]);

  const confirm = useCallback((): void => {
    if (task === null || busy !== null || locked || dirty) return;
    setBusy('confirming');
    setFeedback(null);
    void (async () => {
      try {
        const done = await confirmTask(repository, task);
        adopt(done);
        setConfirmOpen(false);
        const at = done.confirmation?.at ?? clock.now();
        setFeedback({
          kind: 'success',
          title: TASK_DETAIL.results.confirmed.title,
          text: TASK_DETAIL.results.confirmed.text(done.title, formatTime(at, timeZone)),
        });
      } catch (error) {
        setConfirmOpen(false);
        await explain(isAppError(error) ? error.code : 'desconocido', 'confirm');
      } finally {
        screenCache.clear();
        setBusy(null);
      }
    })();
  }, [task, busy, locked, dirty, repository, adopt, clock, timeZone, explain, screenCache]);

  const retry = useCallback(
    (action: 'save' | 'confirm'): void => (action === 'save' ? save() : confirm()),
    [save, confirm],
  );

  return {
    phase: taskId === undefined ? 'notFound' : phase,
    errorMessage: genericErrorMessage(errorCode),
    reload,
    task,
    steps,
    notes,
    progress,
    primaryAction,
    locked,
    feedback: dirty && feedback?.retry === 'confirm' ? { ...feedback, retry: undefined } : feedback,
    busy,
    confirmOpen,
    toggleStep,
    setNotes: setNotesDraft,
    save,
    confirm,
    retry,
    openConfirm: () => setConfirmOpen(true),
    closeConfirm: () => setConfirmOpen(false),
  };
}
