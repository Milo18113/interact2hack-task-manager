import type { Task, TaskStatus } from './Task';
import { computeStatus } from './status';

/** Orden de los grupos del tablero y de la lista del estudiante (R19.3, R18.3). */
export const STATUS_ORDER: readonly TaskStatus[] = [
  'overdue',
  'in_progress',
  'pending',
  'unassigned',
  'completed',
];

export interface TaskGroup {
  status: TaskStatus;
  tasks: Task[];
}

/**
 * R20: dentro de cada grupo va primero la tarea cuyo vencimiento está más cerca del
 * momento actual, hacia atrás o hacia adelante (S-12). Empate: por título, para que el
 * orden sea estable entre recargas.
 */
function compareByClosenessToNow(now: Date) {
  return (a: Task, b: Task): number => {
    const distanceA = Math.abs(a.dueAt.getTime() - now.getTime());
    const distanceB = Math.abs(b.dueAt.getTime() - now.getTime());
    if (distanceA !== distanceB) return distanceA - distanceB;
    return a.title.localeCompare(b.title, 'es');
  };
}

/**
 * Agrupa por estado en el orden de R19.3 y ordena cada grupo según R20.
 * Solo devuelve los grupos con tareas: un grupo vacío no se muestra (DESIGN.md §7.15).
 * Las archivadas ya las filtra la base con RLS (R17.2); aquí se descartan por defensa.
 */
export function groupForBoard(tasks: readonly Task[], now: Date): TaskGroup[] {
  const visible = tasks.filter((task) => task.archivedAt === null);
  const sorter = compareByClosenessToNow(now);
  return STATUS_ORDER.map((status) => ({
    status,
    tasks: visible.filter((task) => computeStatus(task, now) === status).sort(sorter),
  })).filter((group) => group.tasks.length > 0);
}

/** Conteo por estado para el Indicador del tablero (R22). Incluye los estados en 0. */
export function countByStatus(tasks: readonly Task[], now: Date): Record<TaskStatus, number> {
  const counts: Record<TaskStatus, number> = {
    overdue: 0,
    in_progress: 0,
    pending: 0,
    unassigned: 0,
    completed: 0,
  };
  for (const task of tasks) {
    if (task.archivedAt !== null) continue;
    counts[computeStatus(task, now)] += 1;
  }
  return counts;
}
