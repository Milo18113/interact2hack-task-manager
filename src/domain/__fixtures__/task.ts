// Fábricas solo para tests: datos realistas del evento (spec 00 §9) con defaults neutros.
import type { Assignee, Step, Task } from '../task/Task';
import type { Notice } from '../notice/Notice';

export const ANA: Assignee = { id: 'ana', name: 'Ana Torres' };
export const LUIS: Assignee = { id: 'luis', name: 'Luis Mena' };

/** 1 de diciembre de 2026, 09:35 en Guayaquil (UTC−5). */
export const NOW = new Date('2026-12-01T09:35:00-05:00');

export const MINUTE = 60 * 1000;

export function minutesFrom(base: Date, minutes: number): Date {
  return new Date(base.getTime() + minutes * MINUTE);
}

export function makeSteps(total: number, checked: number): Step[] {
  return Array.from({ length: total }, (_, index) => ({
    id: `paso-${index + 1}`,
    order: index + 1,
    text: `Paso ${index + 1}`,
    checked: index < checked,
    checkedBy: index < checked ? ANA.id : null,
    checkedAt: null,
  }));
}

export function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: overrides.id ?? 'tarea',
    title: 'Check-in de participantes',
    description: '',
    dueAt: minutesFrom(NOW, 120),
    place: 'Hall principal',
    notes: '',
    steps: makeSteps(3, 0),
    assignees: [ANA],
    confirmation: null,
    archivedAt: null,
    ...overrides,
  };
}

export function makeNotice(overrides: Partial<Notice> = {}): Notice {
  return {
    id: overrides.id ?? 'aviso',
    taskId: 'tarea',
    type: 'assigned',
    data: {},
    createdAt: minutesFrom(NOW, -5),
    readAt: null,
    ...overrides,
  };
}
