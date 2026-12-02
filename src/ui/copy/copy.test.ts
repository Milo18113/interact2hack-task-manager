import { describe, expect, it } from 'vitest';
import { boardDueLabel, dueSoonParts, groupTitle, relativeDayLabel } from './tasks';
import { describeUrgencySignal } from './urgencySignal';
import type { UrgencySignal } from '../../domain';

describe('textos de fecha (D-19)', () => {
  it('redacta cada caso de fecha en palabras', () => {
    expect(relativeDayLabel({ kind: 'today' })).toBe('Hoy');
    expect(relativeDayLabel({ kind: 'tomorrow' })).toBe('Mañana');
    expect(relativeDayLabel({ kind: 'inDays', days: 3 })).toBe('En 3 días');
    expect(relativeDayLabel({ kind: 'overdue' })).toBe('Venció');
    expect(relativeDayLabel({ kind: 'yesterday' })).toBe('Ayer');
    expect(relativeDayLabel({ kind: 'daysAgo', days: 4 })).toBe('Hace 4 días');
  });

  it('tablero: «Mañana (2 de 5)»', () => {
    expect(boardDueLabel({ kind: 'tomorrow' }, { checked: 2, total: 5 })).toBe('Mañana (2 de 5)');
  });

  it('grupo y marca próxima', () => {
    expect(groupTitle('overdue', 1)).toBe('Vencidas · 1');
    expect(dueSoonParts(25)).toEqual({ label: 'Próxima:', time: '25 min' });
  });
});

describe('describeUrgencySignal (plan §2.1)', () => {
  const signal = (overrides: Partial<UrgencySignal>): UrgencySignal => ({
    phrase: 'keep_going',
    overdue: 0,
    dueSoon: 0,
    dueSoonMinutes: null,
    fresh: 0,
    ...overrides,
  });

  it('mixto: «¡Sigamos!» con «1 vencida · 1 en 25 min · 2 nuevas»', () => {
    const copy = describeUrgencySignal(
      signal({ phrase: 'keep_going', overdue: 1, dueSoon: 1, dueSoonMinutes: 25, fresh: 2 }),
    );
    expect(copy.phrase).toBe('¡Sigamos!');
    expect(copy.detail).toBe('1 vencida · 1 en 25 min · 2 nuevas');
    expect(copy.accessibleName).toBe('¡Sigamos! 1 vencida · 1 en 25 min · 2 nuevas. Ver avisos');
  });

  it('«¡Sin pánico!» con 3 vencidas', () => {
    const copy = describeUrgencySignal(signal({ phrase: 'no_panic', overdue: 3 }));
    expect(copy).toMatchObject({ phrase: '¡Sin pánico!', detail: '3 vencidas' });
  });

  it('«¡Vamos!» solo con vencidas', () => {
    expect(describeUrgencySignal(signal({ phrase: 'lets_go', overdue: 1 })).phrase).toBe('¡Vamos!');
  });

  it('«¡Pilas!» y «2 por vencer» con dos próximas', () => {
    const copy = describeUrgencySignal(signal({ phrase: 'heads_up', dueSoon: 2, dueSoonMinutes: 12 }));
    expect(copy).toMatchObject({ phrase: '¡Pilas!', detail: '2 por vencer' });
  });

  it('«¡Nueva!» con una y «¡Nuevas!» con varias', () => {
    expect(describeUrgencySignal(signal({ phrase: 'new', fresh: 1 }))).toMatchObject({
      phrase: '¡Nueva!',
      detail: '1 nueva',
    });
    expect(describeUrgencySignal(signal({ phrase: 'new', fresh: 2 }))).toMatchObject({
      phrase: '¡Nuevas!',
      detail: '2 nuevas',
    });
  });
});
