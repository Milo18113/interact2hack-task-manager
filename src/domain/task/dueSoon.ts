import type { Task, TaskStatus } from './Task';
import { computeStatus } from './status';

/** Umbral de «próxima a vencer» (R16.1, S-09). */
export const DUE_SOON_THRESHOLD_MS = 30 * 60 * 1000;

const MS_PER_MINUTE = 60 * 1000;

/** Solo lo que todavía se puede hacer a tiempo lleva la marca (R16.1). */
const DUE_SOON_STATUSES: ReadonlySet<TaskStatus> = new Set<TaskStatus>([
  'unassigned',
  'pending',
  'in_progress',
]);

/** Milisegundos hasta el vencimiento; negativo si ya pasó. */
export function msUntilDue(task: Task, now: Date): number {
  return task.dueAt.getTime() - now.getTime();
}

/**
 * «Próxima a vencer» (R16.1): faltan 30 minutos o menos y el plazo aún no venció.
 * El borde de 30 min exactos sí cuenta; un milisegundo más ya no.
 */
export function isDueSoon(task: Task, now: Date): boolean {
  if (!DUE_SOON_STATUSES.has(computeStatus(task, now))) return false;
  const remaining = msUntilDue(task, now);
  return remaining > 0 && remaining <= DUE_SOON_THRESHOLD_MS;
}

/**
 * Minutos que se muestran en «Próxima: n min». Se redondea hacia arriba para que
 * nunca diga «0 min» mientras la tarea no ha vencido (spec 00 §2).
 */
export function minutesUntilDue(task: Task, now: Date): number {
  return Math.ceil(msUntilDue(task, now) / MS_PER_MINUTE);
}
