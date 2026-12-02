import { describe, expect, it } from 'vitest';
import { computeStatus } from './status';
import { ANA, NOW, makeSteps, makeTask, minutesFrom } from '../__fixtures__/task';

describe('computeStatus (R9)', () => {
  it('Completada gana aunque la hora haya pasado (condición 1)', () => {
    const task = makeTask({
      dueAt: minutesFrom(NOW, -60),
      steps: makeSteps(3, 3),
      confirmation: { by: ANA, at: minutesFrom(NOW, -90) },
    });
    expect(computeStatus(task, NOW)).toBe('completed');
  });

  it('Vencida cuando pasó la hora sin confirmarse (condición 2, R15.1)', () => {
    expect(computeStatus(makeTask({ dueAt: minutesFrom(NOW, -1) }), NOW)).toBe('overdue');
  });

  it('justo al vencer ya es Vencida (now = dueAt)', () => {
    expect(computeStatus(makeTask({ dueAt: NOW }), NOW)).toBe('overdue');
  });

  it('una vencida sin responsables es Vencida, no No asignada', () => {
    const task = makeTask({ dueAt: minutesFrom(NOW, -5), assignees: [] });
    expect(computeStatus(task, NOW)).toBe('overdue');
  });

  it('No asignada cuando no tiene responsables (condición 3)', () => {
    expect(computeStatus(makeTask({ assignees: [] }), NOW)).toBe('unassigned');
  });

  it('En ejecución con al menos un paso marcado y guardado (condición 4)', () => {
    expect(computeStatus(makeTask({ steps: makeSteps(5, 1) }), NOW)).toBe('in_progress');
  });

  it('En ejecución también con todos los pasos marcados pero sin confirmar (R12.2)', () => {
    expect(computeStatus(makeTask({ steps: makeSteps(5, 5) }), NOW)).toBe('in_progress');
  });

  it('Pendiente con responsables y ningún paso marcado (condición 5)', () => {
    expect(computeStatus(makeTask(), NOW)).toBe('pending');
  });
});
