import type { Notice, UrgencySignal } from '../../domain';
import { formatTime, relativeDay } from '../../domain';
import { joinNames } from './execution';
import { relativeDayLabel } from './tasks';
import { describeUrgencySignal } from './urgencySignal';

/**
 * Textos de la Campana, el Panel de avisos y los avisos por tipo (E5), copiados de
 * docs/specs/01-pantallas-y-textos.md §4.4 a §4.6. Si un texto cambia, se cambia primero en la spec.
 */

export const NOTICES_PANEL = {
  title: 'Avisos',
  close: 'Cerrar avisos',
  empty: 'Todavía no tienes avisos.',
} as const;

/** Contador de la Campana: más de 9 se muestra «9+» (DESIGN.md §7.9). */
export function unreadCounterText(unread: number): string {
  return unread > 9 ? '9+' : String(unread);
}

/** Nombre accesible de la Campana (D-17). */
export function bellAccessibleName(unread: number): string {
  return unread > 0 ? `Avisos, ${unread} sin leer` : NOTICES_PANEL.title;
}

/** Hora de cada aviso en el Panel: «Hoy · 09:42», «Ayer · 18:10» (spec 01 §4.5). */
export function noticeTimeLabel(createdAt: Date, now: Date, timeZone: string): string {
  const day = relativeDay(createdAt, now, timeZone);
  return `${relativeDayLabel(day)} · ${formatTime(createdAt, timeZone)}`;
}

/** Título del aviso por tipo (spec 01 §4.6). */
export function noticeTitle(notice: Notice): string {
  switch (notice.type) {
    case 'reopened':
      return 'Tarea reabierta';
    case 'assigned':
      return 'Nueva tarea para ti';
    case 'due_soon':
      return 'Próxima a vencer';
    case 'overdue':
      return 'Tarea vencida';
    case 'completed_by_other':
      return 'Completada por otra persona';
    case 'removed':
    case 'archived':
      return 'Ya no es tuya';
    case 'time_or_place_changed':
      if (notice.data.changedField === 'place') return 'Cambió el lugar';
      if (notice.data.changedField === 'both') return 'Cambió la hora y el lugar';
      return 'Cambió la hora';
  }
}

const lowerFirst = (text: string): string => text.charAt(0).toLowerCase() + text.slice(1);

/** Texto del aviso por tipo (spec 01 §4.6). Los datos salen de la instantánea `notice.data`. */
export function noticeText(notice: Notice, now: Date, timeZone: string): string {
  const { data } = notice;
  const title = `«${data.title ?? 'Tarea'}»`;
  const dueTime = data.dueAt ? formatTime(data.dueAt, timeZone) : null;
  const dueDay = data.dueAt ? relativeDay(data.dueAt, now, timeZone) : null;

  switch (notice.type) {
    case 'assigned': {
      const parts = [title];
      if (data.place) parts.push(data.place);
      if (dueDay && dueTime) parts.push(`${relativeDayLabel(dueDay)} ${dueTime}`);
      return parts.join(' · ');
    }
    case 'due_soon': {
      // Los minutos se cuentan desde que se creó el aviso: «vence en 30 min» sigue siendo cierto al releerlo.
      const minutes = data.dueAt
        ? Math.max(1, Math.ceil((data.dueAt.getTime() - notice.createdAt.getTime()) / 60_000))
        : null;
      const head = minutes === null ? `${title} está por vencer` : `${title} vence en ${minutes} min`;
      const pending = data.pendingSteps;
      if (pending === undefined) return head;
      if (pending === 0) return `${head} · ya puedes confirmarla`;
      return `${head} · ${pending === 1 ? 'falta 1 paso' : `faltan ${pending} pasos`}`;
    }
    case 'overdue':
      return dueTime
        ? `${title} venció a las ${dueTime}. Todavía puedes completarla.`
        : `${title} venció. Todavía puedes completarla.`;
    case 'completed_by_other':
      return `${data.actorName ?? 'Otra persona'} completó ${title} · ${formatTime(notice.createdAt, timeZone)}`;
    case 'removed':
      return `Te retiraron de ${title}`;
    case 'reopened':
      return `Se reabrió ${title}`;
    case 'archived':
      return `Se archivó ${title}. Ya no aparece en tu lista.`;
    case 'time_or_place_changed': {
      const when = dueDay && dueTime ? `vence ${lowerFirst(relativeDayLabel(dueDay))} a las ${dueTime}` : null;
      const where = data.place ? `es en ${data.place}` : null;
      if (data.changedField === 'place') return `${title} ahora ${where ?? 'tiene otro lugar'}`;
      if (data.changedField === 'both') {
        return `${title} ahora ${when ?? 'tiene otra hora'}${data.place ? ` en ${data.place}` : ''}`;
      }
      return `${title} ahora ${when ?? 'tiene otra hora'}`;
    }
  }
}

/** Texto en palabras de cada segmento, para el nombre accesible de la Señal (spec 01 §4.4). */
function spokenSegments(signal: UrgencySignal): string[] {
  const parts: string[] = [];
  if (signal.overdue > 0) {
    parts.push(signal.overdue === 1 ? '1 tarea vencida' : `${signal.overdue} tareas vencidas`);
  }
  if (signal.dueSoon === 1 && signal.dueSoonMinutes !== null) {
    const minutes = signal.dueSoonMinutes;
    parts.push(`1 tarea vence en ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`);
  } else if (signal.dueSoon > 1) {
    parts.push(`${signal.dueSoon} tareas por vencer`);
  }
  if (signal.fresh > 0) {
    parts.push(signal.fresh === 1 ? '1 tarea nueva' : `${signal.fresh} tareas nuevas`);
  }
  return parts;
}

/** «¡Pilas! 1 tarea vence en 25 minutos. Abrir avisos»: nombre accesible del botón de la Señal. */
export function urgencySignalAccessibleName(signal: UrgencySignal): string {
  const { phrase } = describeUrgencySignal(signal);
  return `${phrase} ${joinNames(spokenSegments(signal))}. Abrir avisos`;
}
