import type { TaskStatus } from '../task/Task';

/**
 * Fecha en palabras (DESIGN.md §4, spec 00 §2.1). El domain devuelve un descriptor y
 * ui/copy lo convierte en texto: así las reglas no dependen de cómo se redacta cada caso.
 */
export type RelativeDay =
  | { kind: 'overdue' }
  | { kind: 'today' }
  | { kind: 'tomorrow' }
  | { kind: 'inDays'; days: number }
  | { kind: 'yesterday' }
  | { kind: 'daysAgo'; days: number };

/** Zona horaria del evento por defecto (spec 00 §2.1). */
export const DEFAULT_EVENT_TIMEZONE = 'America/Guayaquil';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Intl.DateTimeFormat es caro de construir: se reutiliza uno por zona horaria.
const dayFormatters = new Map<string, Intl.DateTimeFormat>();
const timeFormatters = new Map<string, Intl.DateTimeFormat>();

function dayFormatter(timeZone: string): Intl.DateTimeFormat {
  let formatter = dayFormatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    dayFormatters.set(timeZone, formatter);
  }
  return formatter;
}

/** Día calendario de `date` en la zona del evento, como número de días desde 1970. */
function calendarDayNumber(date: Date, timeZone: string): number {
  const parts = dayFormatter(timeZone).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes): number =>
    Number(parts.find((part) => part.type === type)?.value);
  return Math.round(Date.UTC(value('year'), value('month') - 1, value('day')) / MS_PER_DAY);
}

/**
 * Diferencia en días calendario (no en bloques de 24 h): una tarea de mañana a las 07:30
 * es «Mañana» aunque falten menos de 24 h.
 */
export function calendarDayDiff(target: Date, now: Date, timeZone: string): number {
  return calendarDayNumber(target, timeZone) - calendarDayNumber(now, timeZone);
}

/**
 * Fecha en palabras de un vencimiento o de la hora de un aviso.
 * Con `status === 'overdue'` siempre es «Venció». «Ayer» y «Hace n días» aplican a tareas
 * completadas con fecha pasada y a la hora de los avisos (`[DECISIÓN DE SPEC]`).
 */
export function relativeDay(
  target: Date,
  now: Date,
  timeZone: string,
  status?: TaskStatus,
): RelativeDay {
  if (status === 'overdue') return { kind: 'overdue' };
  const diff = calendarDayDiff(target, now, timeZone);
  if (diff === 0) return { kind: 'today' };
  if (diff === 1) return { kind: 'tomorrow' };
  if (diff >= 2) return { kind: 'inDays', days: diff };
  if (diff === -1) return { kind: 'yesterday' };
  return { kind: 'daysAgo', days: -diff };
}

/** Hora en formato 24 h «hh:mm» en la zona del evento (DESIGN.md §7.4). */
export function formatTime(date: Date, timeZone: string): string {
  let formatter = timeFormatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('es-EC', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    });
    timeFormatters.set(timeZone, formatter);
  }
  return formatter.format(date);
}
