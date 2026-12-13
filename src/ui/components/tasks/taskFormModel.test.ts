import { describe, expect, it } from 'vitest';
import { ANA, LUIS, NOW, makeSteps, makeTask, minutesFrom } from '../../../domain/__fixtures__/task';
import { createStepDraft } from './stepDraft';
import {
  dueFieldHelp,
  emptyTaskForm,
  hasErrors,
  toTaskInput,
  validateTaskForm,
  valuesFromTask,
  willNotifyTimeOrPlaceChange,
} from './taskFormModel';
import { dateToZonedLocal, zonedLocalToDate } from './zonedDateTime';

const TZ = 'America/Guayaquil';

describe('zonedDateTime', () => {
  it('lee el campo como hora del campus (UTC−5), sin importar la zona del navegador', () => {
    expect(zonedLocalToDate('2026-12-01T10:00', TZ)?.toISOString()).toBe('2026-12-01T15:00:00.000Z');
  });

  it('va y vuelve sin cambiar el valor', () => {
    const date = zonedLocalToDate('2026-12-02T07:30', TZ);
    expect(date).not.toBeNull();
    expect(dateToZonedLocal(date as Date, TZ)).toBe('2026-12-02T07:30');
  });

  it('respeta el horario de verano de otras zonas (la zona del evento es configurable)', () => {
    expect(zonedLocalToDate('2026-07-01T10:00', 'America/New_York')?.toISOString()).toBe('2026-07-01T14:00:00.000Z');
    expect(zonedLocalToDate('2026-01-15T10:00', 'America/New_York')?.toISOString()).toBe('2026-01-15T15:00:00.000Z');
  });

  it('rechaza lo que no es una fecha y hora real', () => {
    expect(zonedLocalToDate('', TZ)).toBeNull();
    expect(zonedLocalToDate('mañana', TZ)).toBeNull();
    expect(zonedLocalToDate('2026-02-31T10:00', TZ)).toBeNull();
  });
});

describe('validateTaskForm (R6.2)', () => {
  it('un formulario vacío marca título, fecha, lugar y el paso en blanco (AC-E2-02, AC-E2-05)', () => {
    const errors = validateTaskForm(emptyTaskForm(), TZ, false);
    expect(errors.title).toBe('Escribe un título.');
    expect(errors.due).toBe('Elige la fecha y la hora de vencimiento.');
    expect(errors.place).toBe('Escribe el lugar o aula.');
    expect(Object.values(errors.stepTexts)).toEqual(['Escribe el paso 1 o quítalo.']);
    expect(hasErrors(errors)).toBe(true);
  });

  it('un paso con solo espacios cuenta como vacío y dice su número', () => {
    const values = {
      ...emptyTaskForm(),
      title: 'Montar',
      dueLocal: '2026-12-02T10:00',
      place: 'Hall',
      steps: [createStepDraft('Uno'), createStepDraft('   ')],
    };
    const errors = validateTaskForm(values, TZ, false);
    expect(Object.values(errors.stepTexts)).toEqual(['Escribe el paso 2 o quítalo.']);
  });

  it('sin ningún paso la lista entera tiene error (D-22)', () => {
    const errors = validateTaskForm({ ...emptyTaskForm(), steps: [] }, TZ, false);
    expect(errors.steps).toBe('Agrega al menos un paso.');
  });

  it('los responsables son opcionales (R6.3)', () => {
    const values = {
      ...emptyTaskForm(),
      title: 'Montar',
      dueLocal: '2026-12-02T10:00',
      place: 'Hall',
      steps: [createStepDraft('Uno')],
      assigneeIds: [],
    };
    expect(hasErrors(validateTaskForm(values, TZ, false))).toBe(false);
  });

  it('con los pasos bloqueados (tarea completada) no se validan', () => {
    const values = { ...emptyTaskForm(), title: 'T', dueLocal: '2026-12-02T10:00', place: 'P' };
    expect(hasErrors(validateTaskForm(values, TZ, true))).toBe(false);
  });
});

describe('toTaskInput', () => {
  const original = makeTask({
    id: 't1',
    // Con segundos, como los guarda una base real: el campo solo llega hasta los minutos.
    dueAt: new Date('2026-12-01T15:00:27.000Z'),
    steps: makeSteps(2, 1),
    assignees: [ANA, LUIS],
  });

  it('conserva el instante exacto si no se tocó la hora, para no avisar de un cambio que no hubo (AC-E2-12)', () => {
    const values = { ...valuesFromTask(original, TZ), title: 'Otro título' };
    expect(toTaskInput(values, TZ, original).dueAt).toBe(original.dueAt);
  });

  it('conserva lugar y pasos históricos al editar solo la descripción (AC-10-08)', () => {
    const historical = makeTask({ place: ' Hall ', steps: makeSteps(1, 0).map((step) => ({ ...step, text: ' Abrir ' })) });
    const values = { ...valuesFromTask(historical, TZ), description: '  Contexto nuevo  ' };
    const input = toTaskInput(values, TZ, historical);
    expect(input.place).toBe(' Hall ');
    expect(input.steps[0]?.text).toBe(' Abrir ');
    expect(input.description).toBe('Contexto nuevo');
    expect(willNotifyTimeOrPlaceChange(historical, values, TZ)).toBe(false);
  });

  it('usa la hora nueva cuando se cambió', () => {
    const values = { ...valuesFromTask(original, TZ), dueLocal: '2026-12-01T12:00' };
    expect(toTaskInput(values, TZ, original).dueAt.toISOString()).toBe('2026-12-01T17:00:00.000Z');
  });

  it('manda el id de cada paso guardado para conservar su avance y deja sin id los nuevos (R14.2)', () => {
    const values = valuesFromTask(original, TZ);
    values.steps.push(createStepDraft('  Nuevo  '));
    const input = toTaskInput(values, TZ, original);
    expect(input.steps.map((step) => step.id)).toEqual(['paso-1', 'paso-2', undefined]);
    expect(input.steps[2]?.text).toBe('Nuevo');
    expect(input.assigneeIds).toEqual(['ana', 'luis']);
  });
});

describe('dueFieldHelp (R9, R14.3, R14.4, AC-E2-21)', () => {
  const future = minutesFrom(NOW, 60);
  const past = minutesFrom(NOW, -60);

  it('una completada que se reagenda dice que sigue completada, aunque la fecha sea pasada', () => {
    expect(dueFieldHelp({ dueAt: past, now: NOW, originalStatus: 'completed' })).toBe(
      'La tarea sigue completada y conserva quién la confirmó.',
    );
  });

  it('una fecha pasada avisa que la tarea aparecerá como vencida', () => {
    expect(dueFieldHelp({ dueAt: past, now: NOW, originalStatus: null })).toBe(
      'Esta fecha ya pasó: la tarea aparecerá como vencida.',
    );
    // Justo en este instante ya es vencida (R9).
    expect(dueFieldHelp({ dueAt: NOW, now: NOW, originalStatus: null })).toBeDefined();
  });

  it('una vencida con fecha futura anticipa que se recalcula', () => {
    expect(dueFieldHelp({ dueAt: future, now: NOW, originalStatus: 'overdue' })).toBe(
      'Con la nueva fecha, la tarea vuelve a su estado según su avance.',
    );
  });

  it('sin nada especial no hay ayuda', () => {
    expect(dueFieldHelp({ dueAt: future, now: NOW, originalStatus: null })).toBeUndefined();
    expect(dueFieldHelp({ dueAt: null, now: NOW, originalStatus: 'pending' })).toBeUndefined();
  });
});

describe('willNotifyTimeOrPlaceChange (R25.2)', () => {
  const original = makeTask({ assignees: [ANA, LUIS] });

  it('cambiar solo el título no avisa', () => {
    const values = { ...valuesFromTask(original, TZ), title: 'Otro' };
    expect(willNotifyTimeOrPlaceChange(original, values, TZ)).toBe(false);
  });

  it('cambiar la hora o el lugar avisa si queda algún responsable', () => {
    const base = valuesFromTask(original, TZ);
    expect(willNotifyTimeOrPlaceChange(original, { ...base, place: 'Aula 101' }, TZ)).toBe(true);
    expect(willNotifyTimeOrPlaceChange(original, { ...base, dueLocal: '2030-01-01T10:00' }, TZ)).toBe(true);
  });

  it('si se quitó a todos los responsables no hay a quién avisar', () => {
    const base = valuesFromTask(original, TZ);
    expect(willNotifyTimeOrPlaceChange(original, { ...base, place: 'Aula 101', assigneeIds: [] }, TZ)).toBe(false);
  });
});
