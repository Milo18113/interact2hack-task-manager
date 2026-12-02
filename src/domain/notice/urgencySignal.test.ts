import { describe, expect, it } from 'vitest';
import { computeUrgencySignal, countUrgency, pickUrgencyPhrase } from './urgencySignal';
import { ANA, NOW, makeNotice, makeSteps, makeTask, minutesFrom } from '../__fixtures__/task';

const overdueTask = (id: string) => makeTask({ id, dueAt: minutesFrom(NOW, -15) });
const dueSoonTask = (id: string, minutes = 25) => makeTask({ id, dueAt: minutesFrom(NOW, minutes) });
const laterTask = (id: string) => makeTask({ id, dueAt: minutesFrom(NOW, 180) });
const newNotice = (taskId: string) => makeNotice({ id: `aviso-${taskId}`, taskId, type: 'assigned' });

describe('pickUrgencyPhrase (plan §2.1): un caso por frase', () => {
  const counts = (overdue: number, dueSoon: number, fresh: number) => ({
    overdue,
    dueSoon,
    dueSoonMinutes: dueSoon > 0 ? 25 : null,
    fresh,
  });

  it('nada urgente → null (la Señal no se muestra)', () => {
    expect(pickUrgencyPhrase(counts(0, 0, 0))).toBeNull();
  });

  it('3 o más vencidas → «¡Sin pánico!», aunque haya otros tipos', () => {
    expect(pickUrgencyPhrase(counts(3, 0, 0))).toBe('no_panic');
    expect(pickUrgencyPhrase(counts(4, 1, 2))).toBe('no_panic');
  });

  it('más de un tipo → «¡Sigamos!»', () => {
    expect(pickUrgencyPhrase(counts(1, 1, 0))).toBe('keep_going');
    expect(pickUrgencyPhrase(counts(0, 1, 2))).toBe('keep_going');
    expect(pickUrgencyPhrase(counts(2, 0, 1))).toBe('keep_going');
  });

  it('solo vencidas (1 o 2) → «¡Vamos!»', () => {
    expect(pickUrgencyPhrase(counts(2, 0, 0))).toBe('lets_go');
  });

  it('solo próximas → «¡Pilas!»', () => {
    expect(pickUrgencyPhrase(counts(0, 2, 0))).toBe('heads_up');
  });

  it('solo nuevas → «¡Nueva!» / «¡Nuevas!»', () => {
    expect(pickUrgencyPhrase(counts(0, 0, 1))).toBe('new');
  });
});

describe('countUrgency', () => {
  it('cuenta V, P y N y guarda los minutos de la próxima más cercana', () => {
    const tasks = [overdueTask('v'), dueSoonTask('p1', 25), dueSoonTask('p2', 12), laterTask('n')];
    expect(countUrgency(tasks, [newNotice('n')], NOW)).toEqual({
      overdue: 1,
      dueSoon: 2,
      dueSoonMinutes: 12,
      fresh: 1,
    });
  });

  it('cada tarea cuenta una sola vez, en su tipo más urgente', () => {
    // Nueva y además próxima a vencer: cuenta como próxima, no como nueva.
    const counts = countUrgency([dueSoonTask('p')], [newNotice('p')], NOW);
    expect(counts.dueSoon).toBe(1);
    expect(counts.fresh).toBe(0);
  });

  it('un aviso «Nueva tarea» ya leído no cuenta (al abrir el panel N vuelve a 0)', () => {
    const read = makeNotice({ taskId: 'n', type: 'assigned', readAt: NOW });
    expect(countUrgency([laterTask('n')], [read], NOW).fresh).toBe(0);
  });

  it('ignora completadas, archivadas y avisos de otros tipos', () => {
    const tasks = [
      makeTask({ id: 'c', dueAt: minutesFrom(NOW, -5), steps: makeSteps(2, 2), confirmation: { by: ANA, at: NOW } }),
      makeTask({ id: 'a', dueAt: minutesFrom(NOW, -5), archivedAt: NOW }),
      laterTask('x'),
    ];
    const notices = [makeNotice({ taskId: 'x', type: 'time_or_place_changed' })];
    expect(countUrgency(tasks, notices, NOW)).toEqual({
      overdue: 0,
      dueSoon: 0,
      dueSoonMinutes: null,
      fresh: 0,
    });
  });
});

describe('computeUrgencySignal', () => {
  it('devuelve null sin urgencias', () => {
    expect(computeUrgencySignal([laterTask('x')], [], NOW)).toBeNull();
  });

  it('devuelve la frase con los conteos', () => {
    expect(computeUrgencySignal([dueSoonTask('p')], [], NOW)).toEqual({
      phrase: 'heads_up',
      overdue: 0,
      dueSoon: 1,
      dueSoonMinutes: 25,
      fresh: 0,
    });
  });
});
