import type { TaskInput } from '../../../application/ports';
import type { Task, TaskStatus } from '../../../domain';
import { MAX_TASK_DESCRIPTION_LENGTH, taskDescriptionLength } from '../../../domain/task/description';
import { STEPS_EDITOR, TASK_FORM } from '../../copy/taskForm';
import { createStepDraft } from './stepDraft';
import type { StepDraft } from './stepDraft';
import { dateToZonedLocal, zonedLocalToDate } from './zonedDateTime';

/**
 * Modelo del formulario de tarea (R6, R7, R14): valores, validación y paso a `TaskInput`.
 * Es lógica pura, sin React ni puertos, para probarla sin pintar la pantalla.
 */

export interface TaskFormValues {
  title: string;
  /** Fecha y hora locales separadas por T, en la zona del evento. */
  dueLocal: string;
  place: string;
  description: string;
  steps: StepDraft[];
  assigneeIds: string[];
}

export interface TaskFormErrors {
  title?: string;
  due?: string;
  place?: string;
  description?: string;
  /** Error de la lista entera: no hay pasos (D-22). */
  steps?: string;
  /** Error de cada paso con texto vacío, por `key`. */
  stepTexts: Record<string, string>;
}

/** Formulario vacío: un paso en blanco, para que el Editor muestre un campo desde el inicio. */
export function emptyTaskForm(): TaskFormValues {
  return { title: '', dueLocal: '', place: '', description: '', steps: [createStepDraft()], assigneeIds: [] };
}

export function valuesFromTask(task: Task, timeZone: string): TaskFormValues {
  return {
    title: task.title,
    dueLocal: dateToZonedLocal(task.dueAt, timeZone),
    place: task.place,
    description: task.description,
    steps: [...task.steps]
      .sort((a, b) => a.order - b.order)
      .map((step) => createStepDraft(step.text, step.id)),
    assigneeIds: task.assignees.map((assignee) => assignee.id),
  };
}

/** R6.2: título, fecha y hora, lugar y al menos un paso con texto son obligatorios; los responsables no. */
export function validateTaskForm(values: TaskFormValues, timeZone: string, stepsLocked: boolean): TaskFormErrors {
  const errors: TaskFormErrors = { stepTexts: {} };
  if (values.title.trim() === '') errors.title = TASK_FORM.errors.title;
  if (zonedLocalToDate(values.dueLocal, timeZone) === null) errors.due = TASK_FORM.errors.due;
  if (values.place.trim() === '') errors.place = TASK_FORM.errors.place;
  if (taskDescriptionLength(values.description) > MAX_TASK_DESCRIPTION_LENGTH) {
    errors.description = TASK_FORM.description.tooLong;
  }

  // Una tarea completada no cambia sus pasos (R14.2): no hay nada que validar ahí.
  if (!stepsLocked) {
    if (values.steps.length === 0) errors.steps = TASK_FORM.errors.noSteps;
    values.steps.forEach((step, index) => {
      if (step.text.trim() === '') errors.stepTexts[step.key] = STEPS_EDITOR.emptyStep(index + 1);
    });
  }
  return errors;
}

export function hasErrors(errors: TaskFormErrors): boolean {
  return (
    errors.title !== undefined ||
    errors.due !== undefined ||
    errors.place !== undefined ||
    errors.description !== undefined ||
    errors.steps !== undefined ||
    Object.keys(errors.stepTexts).length > 0
  );
}

/**
 * Valores ya validados → `TaskInput` del port. Si la hora no se tocó se conserva el instante
 * original: el campo solo llega hasta los minutos y, sin esto, guardar un cambio de título
 * movería el vencimiento unos segundos y avisaría a los responsables de un cambio de hora que
 * no hubo (R25.2, AC-E2-12).
 */
export function toTaskInput(values: TaskFormValues, timeZone: string, original: Task | null): TaskInput {
  const unchangedDue = original !== null && values.dueLocal === dateToZonedLocal(original.dueAt, timeZone);
  const dueAt = unchangedDue ? original.dueAt : zonedLocalToDate(values.dueLocal, timeZone);
  if (dueAt === null) throw new Error('toTaskInput se llamó con una fecha inválida; valida primero.');
  const originalSteps = new Map(original?.steps.map((step) => [step.id, step.text]));
  return {
    title: values.title === original?.title ? original.title : values.title.trim(),
    dueAt,
    place: values.place === original?.place ? original.place : values.place.trim(),
    description: values.description.trim(),
    steps: values.steps.map((step) => ({
      id: step.id,
      text: step.id !== undefined && originalSteps.get(step.id) === step.text ? step.text : step.text.trim(),
    })),
    assigneeIds: values.assigneeIds,
  };
}

/**
 * Ayuda bajo el campo de fecha y hora. Orden: una completada nunca pasa a vencida (R9); una fecha
 * ya pasada avisa que nacerá vencida (AC-E2-21); reagendar una vencida anticipa que se recalcula (R14.4).
 */
export function dueFieldHelp(params: {
  dueAt: Date | null;
  now: Date;
  originalStatus: TaskStatus | null;
}): string | undefined {
  const { dueAt, now, originalStatus } = params;
  if (originalStatus === 'completed') return TASK_FORM.dueHelp.rescheduleCompleted;
  if (dueAt !== null && now.getTime() >= dueAt.getTime()) return TASK_FORM.dueHelp.pastDate;
  if (originalStatus === 'overdue') return TASK_FORM.dueHelp.rescheduleOverdue;
  return undefined;
}

/** ¿Cambió la hora o el lugar y queda al menos un responsable que lo vea? Entonces recibe un aviso (R25.2). */
export function willNotifyTimeOrPlaceChange(
  original: Task,
  values: TaskFormValues,
  timeZone: string,
): boolean {
  const dueChanged = values.dueLocal !== dateToZonedLocal(original.dueAt, timeZone);
  const placeChanged = values.place !== original.place && values.place.trim() !== original.place;
  if (!dueChanged && !placeChanged) return false;
  return original.assignees.some((assignee) => values.assigneeIds.includes(assignee.id));
}
