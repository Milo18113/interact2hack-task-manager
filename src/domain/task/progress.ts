import type { Task } from './Task';

export interface Progress {
  checked: number;
  total: number;
}

/** Avance del checklist: «2 de 5 pasos» (R21). */
export function computeProgress(task: Task): Progress {
  return {
    checked: task.steps.filter((step) => step.checked).length,
    total: task.steps.length,
  };
}
