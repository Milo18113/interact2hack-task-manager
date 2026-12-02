import { describe, expect, it } from 'vitest';
import { DEFAULT_EVENT_TIMEZONE, formatTime, relativeDay } from './relativeDay';

const TZ = DEFAULT_EVENT_TIMEZONE;
/** 1 de diciembre de 2026, 23:30 en Guayaquil: ya es 2 de diciembre en UTC. */
const LATE_NIGHT = new Date('2026-12-01T23:30:00-05:00');
const MORNING = new Date('2026-12-01T09:35:00-05:00');

function at(isoWithOffset: string): Date {
  return new Date(isoWithOffset);
}

describe('relativeDay (D-19, spec 00 §2.1)', () => {
  it('«Hoy», «Mañana», «En 3 días» (AC-E3-05)', () => {
    expect(relativeDay(at('2026-12-01T18:00:00-05:00'), MORNING, TZ)).toEqual({ kind: 'today' });
    expect(relativeDay(at('2026-12-02T07:30:00-05:00'), MORNING, TZ)).toEqual({ kind: 'tomorrow' });
    expect(relativeDay(at('2026-12-04T10:00:00-05:00'), MORNING, TZ)).toEqual({
      kind: 'inDays',
      days: 3,
    });
  });

  it('«Venció» cuando el estado es Vencida, sin importar el día', () => {
    expect(relativeDay(at('2026-12-01T08:00:00-05:00'), MORNING, TZ, 'overdue')).toEqual({
      kind: 'overdue',
    });
  });

  it('«Ayer» y «Hace n días» para completadas con fecha pasada', () => {
    expect(relativeDay(at('2026-11-30T18:00:00-05:00'), MORNING, TZ, 'completed')).toEqual({
      kind: 'yesterday',
    });
    expect(relativeDay(at('2026-11-28T18:00:00-05:00'), MORNING, TZ, 'completed')).toEqual({
      kind: 'daysAgo',
      days: 3,
    });
  });

  it('cuenta por día calendario en la zona del evento, no por bloques de 24 h ni en UTC', () => {
    // 23:30 del 1 dic → 00:15 del 2 dic: son 45 minutos, pero ya es «Mañana».
    expect(relativeDay(at('2026-12-02T00:15:00-05:00'), LATE_NIGHT, TZ)).toEqual({
      kind: 'tomorrow',
    });
    // 23:45 del mismo día local sigue siendo «Hoy» aunque en UTC ya sea otro día.
    expect(relativeDay(at('2026-12-01T23:45:00-05:00'), LATE_NIGHT, TZ)).toEqual({ kind: 'today' });
  });
});

describe('formatTime', () => {
  it('formatea en 24 h y en la zona del evento', () => {
    expect(formatTime(at('2026-12-01T14:30:00-05:00'), TZ)).toBe('14:30');
    expect(formatTime(at('2026-12-01T09:05:00-05:00'), TZ)).toBe('09:05');
    expect(formatTime(at('2026-12-02T00:15:00-05:00'), TZ)).toBe('00:15');
  });
});
