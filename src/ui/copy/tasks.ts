import type { Progress, RelativeDay, TaskStatus } from '../../domain';

/**
 * Textos de tareas, copiados de docs/specs/01-pantallas-y-textos.md (§4.1–§4.3, §5).
 * Si un texto cambia, se cambia primero en la spec (AGENTS.md §7).
 */

/** Insignia de estado (spec 01 §4.2). */
export const STATUS_LABEL: Record<TaskStatus, string> = {
  overdue: 'Vencida',
  in_progress: 'En ejecución',
  pending: 'Pendiente',
  unassigned: 'No asignada',
  completed: 'Completada',
};

/** Título de grupo sin el conteo: «Vencidas · {n}» (spec 01 §4.1, §5). */
export const GROUP_LABEL: Record<TaskStatus, string> = {
  overdue: 'Vencidas',
  in_progress: 'En ejecución',
  pending: 'Pendientes',
  unassigned: 'No asignadas',
  completed: 'Completadas',
};

export function groupTitle(status: TaskStatus, count: number): string {
  return `${GROUP_LABEL[status]} · ${count}`;
}

/** Marca «Próxima a vencer» en dos partes, que solo se separan entre sí (D-07). */
export function dueSoonParts(minutes: number): { label: string; time: string } {
  return { label: 'Próxima:', time: `${minutes} min` };
}

/** Fecha en palabras (DESIGN.md §4, D-19). */
export function relativeDayLabel(day: RelativeDay): string {
  switch (day.kind) {
    case 'overdue':
      return 'Venció';
    case 'today':
      return 'Hoy';
    case 'tomorrow':
      return 'Mañana';
    case 'inDays':
      return `En ${day.days} días`;
    case 'yesterday':
      return 'Ayer';
    case 'daysAgo':
      return `Hace ${day.days} días`;
  }
}

/** Vencimiento en el tablero con el avance: «Mañana (2 de 5)» (DESIGN.md §9). */
export function boardDueLabel(day: RelativeDay, progress: Progress): string {
  return `${relativeDayLabel(day)} (${progress.checked} de ${progress.total})`;
}

/** Avance del checklist en el detalle: «2 de 5 pasos» (spec 01 §4.3). */
export function progressLabel(progress: Progress): string {
  return `${progress.checked} de ${progress.total} pasos`;
}
