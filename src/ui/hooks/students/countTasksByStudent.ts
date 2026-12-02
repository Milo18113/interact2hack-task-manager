import type { Task } from '../../../domain';

/**
 * Cuántas tareas no archivadas tiene cada estudiante como responsable. Es el «n» del diálogo de
 * baja: «se retirará de sus 3 tareas» (R24.2, AC-E1-21). Las archivadas no cuentan porque
 * `listForBoard` solo trae las visibles (R17.2).
 */
export function countTasksByStudent(tasks: readonly Task[]): ReadonlyMap<string, number> {
  const counts = new Map<string, number>();
  for (const task of tasks) {
    if (task.archivedAt !== null) continue;
    for (const assignee of task.assignees) {
      counts.set(assignee.id, (counts.get(assignee.id) ?? 0) + 1);
    }
  }
  return counts;
}
