import type { Task } from './Task';
import { computeProgress } from './progress';

export type ConfirmCheck =
  | { canConfirm: true }
  | { canConfirm: false; reason: 'missing_steps'; missing: number }
  | { canConfirm: false; reason: 'already_confirmed' }
  | { canConfirm: false; reason: 'archived' };

/**
 * R11.1: una tarea solo se confirma con todos sus pasos marcados.
 * La UI usa este resultado para habilitar el botón; la RPC `confirmar_tarea` lo vuelve
 * a validar en la base, porque la UI no es la única barrera (AGENTS.md §7).
 */
export function checkConfirmation(task: Task): ConfirmCheck {
  if (task.archivedAt !== null) return { canConfirm: false, reason: 'archived' };
  if (task.confirmation !== null) return { canConfirm: false, reason: 'already_confirmed' };
  const { checked, total } = computeProgress(task);
  if (checked < total) {
    return { canConfirm: false, reason: 'missing_steps', missing: total - checked };
  }
  return { canConfirm: true };
}

/**
 * R12.2: si el responsable guarda con todos los pasos marcados, se le pregunta si quiere
 * confirmar la ejecución. Recibe la tarea tal como quedó guardada.
 */
export function shouldAskToConfirmAfterSave(savedTask: Task): boolean {
  return checkConfirmation(savedTask).canConfirm;
}

/** La confirmación necesita una lista completa ya guardada, incluidas las observaciones. */
export function taskDetailAction(savedTask: Task, hasDraft: boolean): 'save' | 'confirm' {
  return !hasDraft && checkConfirmation(savedTask).canConfirm ? 'confirm' : 'save';
}

export interface StepChange {
  stepId: string;
  checked: boolean;
}

/**
 * Solo los pasos que el usuario cambió (spec 00 §4): si dos responsables guardan a la vez,
 * ninguno desmarca lo que marcó el otro (R10).
 */
export function diffSteps(original: Task, edited: Task): StepChange[] {
  const originalById = new Map(original.steps.map((step) => [step.id, step.checked]));
  return edited.steps
    .filter((step) => originalById.has(step.id) && originalById.get(step.id) !== step.checked)
    .map((step) => ({ stepId: step.id, checked: step.checked }));
}
