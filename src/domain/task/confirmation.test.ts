import { describe, expect, it } from 'vitest';
import { checkConfirmation, diffSteps, shouldAskToConfirmAfterSave, taskDetailAction } from './confirmation';
import { computeProgress } from './progress';
import { ANA, NOW, makeSteps, makeTask, minutesFrom } from '../__fixtures__/task';

describe('taskDetailAction (spec 08)', () => {
  it('ofrece confirmar solo si el checklist guardado está completo y no hay borrador', () => {
    const complete = makeTask({ steps: makeSteps(2, 2) });
    expect(taskDetailAction(complete, false)).toBe('confirm');
    expect(taskDetailAction(complete, true)).toBe('save');
    expect(taskDetailAction(makeTask({ steps: makeSteps(2, 1) }), false)).toBe('save');
  });
});

describe('checkConfirmation (R11.1)', () => {
  it('no deja confirmar con pasos sin marcar y dice cuántos faltan (AC-E3-21)', () => {
    expect(checkConfirmation(makeTask({ steps: makeSteps(5, 3) }))).toEqual({
      canConfirm: false,
      reason: 'missing_steps',
      missing: 2,
    });
  });

  it('deja confirmar con todos los pasos marcados', () => {
    expect(checkConfirmation(makeTask({ steps: makeSteps(5, 5) }))).toEqual({ canConfirm: true });
  });

  it('una Vencida con todos los pasos también se puede confirmar (R15.2)', () => {
    const task = makeTask({ dueAt: minutesFrom(NOW, -30), steps: makeSteps(3, 3) });
    expect(checkConfirmation(task).canConfirm).toBe(true);
  });

  it('no deja confirmar dos veces (R11.3)', () => {
    const task = makeTask({ steps: makeSteps(2, 2), confirmation: { by: ANA, at: NOW } });
    expect(checkConfirmation(task)).toEqual({ canConfirm: false, reason: 'already_confirmed' });
  });

  it('no deja confirmar una archivada', () => {
    const task = makeTask({ steps: makeSteps(2, 2), archivedAt: NOW });
    expect(checkConfirmation(task)).toEqual({ canConfirm: false, reason: 'archived' });
  });
});

describe('shouldAskToConfirmAfterSave (R12.2)', () => {
  it('pregunta solo si quedó todo marcado', () => {
    expect(shouldAskToConfirmAfterSave(makeTask({ steps: makeSteps(5, 5) }))).toBe(true);
    expect(shouldAskToConfirmAfterSave(makeTask({ steps: makeSteps(5, 4) }))).toBe(false);
  });
});

describe('diffSteps (R10)', () => {
  it('devuelve solo los pasos que el usuario cambió', () => {
    const original = makeTask({ steps: makeSteps(3, 1) });
    const edited = makeTask({
      steps: original.steps.map((step) => (step.order === 3 ? { ...step, checked: true } : step)),
    });
    expect(diffSteps(original, edited)).toEqual([{ stepId: 'paso-3', checked: true }]);
  });
});

describe('computeProgress (R21)', () => {
  it('cuenta pasos marcados y total: «2 de 5»', () => {
    expect(computeProgress(makeTask({ steps: makeSteps(5, 2) }))).toEqual({ checked: 2, total: 5 });
  });
});
