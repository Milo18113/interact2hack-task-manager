import type { Task, TaskStatus } from './Task';

/**
 * Estado de una tarea según R9: gana la primera condición que se cumpla.
 * El orden importa: una tarea confirmada nunca es Vencida aunque su hora haya pasado,
 * y una vencida sin responsables es Vencida, no No asignada.
 */
export function computeStatus(task: Task, now: Date): TaskStatus {
  if (task.confirmation !== null) return 'completed';
  if (now.getTime() >= task.dueAt.getTime()) return 'overdue';
  if (task.assignees.length === 0) return 'unassigned';
  if (task.steps.some((step) => step.checked)) return 'in_progress';
  return 'pending';
}
