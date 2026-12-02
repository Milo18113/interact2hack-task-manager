import type { Task } from '../task/Task';
import { computeStatus } from '../task/status';
import { isDueSoon, minutesUntilDue } from '../task/dueSoon';
import type { Notice } from './Notice';
import { isUnread } from './Notice';

/**
 * Señal de urgencia (opción C, plan §2.1): reemplaza a la tarjeta de Novedades.
 * El domain decide qué frase toca y qué se cuenta; ui/copy redacta el texto.
 */
export type UrgencyPhrase = 'no_panic' | 'keep_going' | 'lets_go' | 'heads_up' | 'new';

export interface UrgencyCounts {
  /** V: tareas vencidas sin completar. */
  overdue: number;
  /** P: tareas próximas a vencer (≤ 30 min, R16.1). */
  dueSoon: number;
  /** Minutos de la más cercana; con 1 próxima se muestra «1 en 25 min». */
  dueSoonMinutes: number | null;
  /** N: tareas con el aviso «Nueva tarea» sin leer. */
  fresh: number;
}

export interface UrgencySignal extends UrgencyCounts {
  phrase: UrgencyPhrase;
}

/** Con 3 o más vencidas el tono cambia a «¡Sin pánico!». */
export const NO_PANIC_THRESHOLD = 3;

/**
 * Cuenta V, P y N sobre las tareas del estudiante.
 * Cada tarea cuenta una sola vez, en su tipo más urgente (vencida > próxima > nueva):
 * así la línea de detalle suma lo mismo que las tareas que el estudiante tiene que mirar.
 */
export function countUrgency(
  tasks: readonly Task[],
  notices: readonly Notice[],
  now: Date,
): UrgencyCounts {
  const unreadAssigned = new Set(
    notices
      .filter((notice) => notice.type === 'assigned' && isUnread(notice))
      .map((notice) => notice.taskId),
  );

  let overdue = 0;
  let dueSoon = 0;
  let dueSoonMinutes: number | null = null;
  let fresh = 0;

  for (const task of tasks) {
    if (task.archivedAt !== null) continue;
    const status = computeStatus(task, now);
    if (status === 'completed') continue;
    if (status === 'overdue') {
      overdue += 1;
    } else if (isDueSoon(task, now)) {
      dueSoon += 1;
      const minutes = minutesUntilDue(task, now);
      dueSoonMinutes = dueSoonMinutes === null ? minutes : Math.min(dueSoonMinutes, minutes);
    } else if (unreadAssigned.has(task.id)) {
      fresh += 1;
    }
  }

  return { overdue, dueSoon, dueSoonMinutes, fresh };
}

/**
 * Frase de la Señal; gana la primera condición que se cumpla (plan §2.1):
 * 1. V ≥ 3 → «¡Sin pánico!»  2. más de un tipo → «¡Sigamos!»  3. solo V → «¡Vamos!»
 * 4. solo P → «¡Pilas!»  5. solo N → «¡Nueva!» / «¡Nuevas!».
 * Devuelve null si no hay nada urgente: entonces la Señal no se muestra.
 */
export function pickUrgencyPhrase(counts: UrgencyCounts): UrgencyPhrase | null {
  const kinds = [counts.overdue, counts.dueSoon, counts.fresh].filter((n) => n > 0).length;
  if (kinds === 0) return null;
  if (counts.overdue >= NO_PANIC_THRESHOLD) return 'no_panic';
  if (kinds > 1) return 'keep_going';
  if (counts.overdue > 0) return 'lets_go';
  if (counts.dueSoon > 0) return 'heads_up';
  return 'new';
}

/** Señal completa para «Mis tareas», o null si no hay que mostrarla. */
export function computeUrgencySignal(
  tasks: readonly Task[],
  notices: readonly Notice[],
  now: Date,
): UrgencySignal | null {
  const counts = countUrgency(tasks, notices, now);
  const phrase = pickUrgencyPhrase(counts);
  return phrase === null ? null : { ...counts, phrase };
}
