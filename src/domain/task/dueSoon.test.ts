import { describe, expect, it } from 'vitest';
import { isDueSoon, minutesUntilDue } from './dueSoon';
import { ANA, MINUTE, NOW, makeSteps, makeTask, minutesFrom } from '../__fixtures__/task';

describe('isDueSoon (R16.1, D-06)', () => {
  it('marca una tarea a 25 min y no una a 45 min', () => {
    expect(isDueSoon(makeTask({ dueAt: minutesFrom(NOW, 25) }), NOW)).toBe(true);
    expect(isDueSoon(makeTask({ dueAt: minutesFrom(NOW, 45) }), NOW)).toBe(false);
  });

  it('a exactamente 30 min sí la marca; a 31 min no (AC-E3-07)', () => {
    expect(isDueSoon(makeTask({ dueAt: minutesFrom(NOW, 30) }), NOW)).toBe(true);
    expect(isDueSoon(makeTask({ dueAt: minutesFrom(NOW, 31) }), NOW)).toBe(false);
  });

  it('un milisegundo por encima de 30 min ya no la marca', () => {
    const task = makeTask({ dueAt: new Date(NOW.getTime() + 30 * MINUTE + 1) });
    expect(isDueSoon(task, NOW)).toBe(false);
  });

  it('justo al vencer no es «próxima»: ya es Vencida', () => {
    expect(isDueSoon(makeTask({ dueAt: NOW }), NOW)).toBe(false);
  });

  it('aplica a No asignada, Pendiente y En ejecución (R16.2)', () => {
    const dueAt = minutesFrom(NOW, 20);
    expect(isDueSoon(makeTask({ dueAt, assignees: [] }), NOW)).toBe(true);
    expect(isDueSoon(makeTask({ dueAt }), NOW)).toBe(true);
    expect(isDueSoon(makeTask({ dueAt, steps: makeSteps(3, 1) }), NOW)).toBe(true);
  });

  it('una Completada a 20 min no lleva la marca (AC-E4-09)', () => {
    const task = makeTask({
      dueAt: minutesFrom(NOW, 20),
      steps: makeSteps(3, 3),
      confirmation: { by: ANA, at: NOW },
    });
    expect(isDueSoon(task, NOW)).toBe(false);
  });
});

describe('minutesUntilDue', () => {
  it('redondea hacia arriba para no mostrar nunca «0 min»', () => {
    expect(minutesUntilDue(makeTask({ dueAt: new Date(NOW.getTime() + 10_000) }), NOW)).toBe(1);
    expect(minutesUntilDue(makeTask({ dueAt: minutesFrom(NOW, 25) }), NOW)).toBe(25);
  });
});
