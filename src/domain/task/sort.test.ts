import { describe, expect, it } from 'vitest';
import { countByStatus, groupForBoard } from './sort';
import { ANA, NOW, makeSteps, makeTask, minutesFrom } from '../__fixtures__/task';

/** Hora de hoy en Guayaquil: «10:00» → Date. */
function today(time: string): Date {
  return new Date(`2026-12-01T${time}:00-05:00`);
}

const completed = { by: ANA, at: NOW };

describe('groupForBoard (R19.3, R20, D-05)', () => {
  it('agrupa en el orden Vencidas, En ejecución, Pendientes, No asignadas, Completadas', () => {
    const tasks = [
      makeTask({ id: 'c', steps: makeSteps(2, 2), confirmation: completed }),
      makeTask({ id: 'u', assignees: [] }),
      makeTask({ id: 'p' }),
      makeTask({ id: 'e', steps: makeSteps(3, 1) }),
      makeTask({ id: 'v', dueAt: minutesFrom(NOW, -10) }),
    ];
    expect(groupForBoard(tasks, NOW).map((group) => group.status)).toEqual([
      'overdue',
      'in_progress',
      'pending',
      'unassigned',
      'completed',
    ]);
  });

  it('omite los grupos vacíos', () => {
    const groups = groupForBoard([makeTask({ id: 'p' })], NOW);
    expect(groups.map((group) => group.status)).toEqual(['pending']);
  });

  it('En ejecución: 10:00, 14:30 y mañana 09:00 con la hora 09:35 (AC-E4-04)', () => {
    const steps = makeSteps(3, 1);
    const tasks = [
      makeTask({ id: 'manana', dueAt: new Date('2026-12-02T09:00:00-05:00'), steps }),
      makeTask({ id: '1430', dueAt: today('14:30'), steps }),
      makeTask({ id: '1000', dueAt: today('10:00'), steps }),
    ];
    const [group] = groupForBoard(tasks, NOW);
    expect(group?.tasks.map((task) => task.id)).toEqual(['1000', '1430', 'manana']);
  });

  it('Vencidas: la de las 08:30 va antes que la de las 07:00 (AC-E4-05)', () => {
    const tasks = [
      makeTask({ id: '0700', dueAt: today('07:00') }),
      makeTask({ id: '0830', dueAt: today('08:30') }),
    ];
    const [group] = groupForBoard(tasks, NOW);
    expect(group?.tasks.map((task) => task.id)).toEqual(['0830', '0700']);
  });

  it('Completadas: la de hoy 09:00 va antes que la de ayer 18:00 (AC-E4-06)', () => {
    const tasks = [
      makeTask({ id: 'ayer', dueAt: new Date('2026-11-30T18:00:00-05:00'), confirmation: completed }),
      makeTask({ id: 'hoy', dueAt: today('09:00'), confirmation: completed }),
    ];
    const [group] = groupForBoard(tasks, NOW);
    expect(group?.tasks.map((task) => task.id)).toEqual(['hoy', 'ayer']);
  });

  it('a igual distancia desempata por título', () => {
    const dueAt = today('11:00');
    const tasks = [
      makeTask({ id: 'b', title: 'Repartir kits de bienvenida', dueAt }),
      makeTask({ id: 'a', title: 'Preparar sala de mentorías', dueAt }),
    ];
    const [group] = groupForBoard(tasks, NOW);
    expect(group?.tasks.map((task) => task.id)).toEqual(['a', 'b']);
  });

  it('descarta las archivadas (R17.2)', () => {
    const groups = groupForBoard([makeTask({ archivedAt: NOW })], NOW);
    expect(groups).toEqual([]);
  });
});

describe('countByStatus (R22, AC-E4-10)', () => {
  it('cuenta cada estado e incluye los que están en 0', () => {
    const tasks = [
      makeTask({ dueAt: minutesFrom(NOW, -10) }),
      makeTask({ steps: makeSteps(3, 1) }),
      makeTask({ steps: makeSteps(3, 2) }),
      makeTask(),
      makeTask({ archivedAt: NOW }),
    ];
    expect(countByStatus(tasks, NOW)).toEqual({
      overdue: 1,
      in_progress: 2,
      pending: 1,
      unassigned: 0,
      completed: 0,
    });
  });
});
