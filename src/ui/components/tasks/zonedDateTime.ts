/**
 * Conversión entre el valor de `<input type="datetime-local">` («2026-12-01T10:00») y un instante,
 * siempre en la zona horaria del evento. El navegador del administrador puede estar en otra zona
 * (viajando, o con la hora mal puesta): el vencimiento se escribe y se lee como hora del campus,
 * igual que la fecha en palabras de las listas (spec 00 §2.1).
 */

const LOCAL_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatter(timeZone: string): Intl.DateTimeFormat {
  let found = formatters.get(timeZone);
  if (!found) {
    found = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    formatters.set(timeZone, found);
  }
  return found;
}

function partsOf(date: Date, timeZone: string): Record<Intl.DateTimeFormatPartTypes, string> {
  const parts = {} as Record<Intl.DateTimeFormatPartTypes, string>;
  for (const part of formatter(timeZone).formatToParts(date)) parts[part.type] = part.value;
  return parts;
}

/** Cuánto se adelanta (o atrasa) la hora de pared de `timeZone` respecto de UTC en ese instante. */
function offsetMs(instant: number, timeZone: string): number {
  const p = partsOf(new Date(instant), timeZone);
  const wallAsUtc = Date.UTC(
    Number(p.year),
    Number(p.month) - 1,
    Number(p.day),
    Number(p.hour),
    Number(p.minute),
    Number(p.second),
  );
  // Se descartan los milisegundos: la hora de pared no los trae.
  return wallAsUtc - Math.floor(instant / 1000) * 1000;
}

/** «2026-12-01T10:00» en la zona del evento → instante. `null` si el texto no es una fecha y hora válidas. */
export function zonedLocalToDate(local: string, timeZone: string): Date | null {
  const match = LOCAL_PATTERN.exec(local.trim());
  if (!match) return null;
  const [year, month, day, hour, minute] = match.slice(1).map(Number) as [number, number, number, number, number];
  const wall = Date.UTC(year, month - 1, day, hour, minute);
  const check = new Date(wall);
  // Date.UTC acepta «31 de febrero»; si se desbordó, el valor no es una fecha real.
  if (check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return null;

  // Dos pasadas: el desfase puede cambiar justo en un cambio de hora (la zona del campus no tiene,
  // pero la zona es configurable).
  const first = wall - offsetMs(wall, timeZone);
  const second = wall - offsetMs(first, timeZone);
  return new Date(second);
}

/** Instante → «2026-12-01T10:00» en la zona del evento, el formato de `datetime-local`. */
export function dateToZonedLocal(date: Date, timeZone: string): string {
  const p = partsOf(date, timeZone);
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
