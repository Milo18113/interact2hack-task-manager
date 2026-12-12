import { describe, expect, it } from 'vitest';
import type { Task } from '../../../domain';
import { countTasksByStudent } from './countTasksByStudent';

function task(id: string, assigneeIds: string[], archivedAt: Date | null = null): Task {
  return {
    id,
    title: id,
    dueAt: new Date('2026-12-01T10:00:00-05:00'),
    place: 'Hall',
    description: '',
    notes: '',
    steps: [],
    assignees: assigneeIds.map((assigneeId) => ({ id: assigneeId, name: assigneeId })),
    confirmation: null,
    archivedAt,
  };
}

describe('countTasksByStudent', () => {
  it('cuenta cada tarea una vez por responsable, incluidas las compartidas y las completadas', () => {
    const counts = countTasksByStudent([task('a', ['ana', 'luis']), task('b', ['ana']), task('c', [])]);
    expect(counts.get('ana')).toBe(2);
    expect(counts.get('luis')).toBe(1);
    expect(counts.get('sofia')).toBeUndefined();
  });

  it('no cuenta las tareas archivadas (R17.2)', () => {
    const counts = countTasksByStudent([task('a', ['ana'], new Date('2026-12-01T08:00:00-05:00')), task('b', ['ana'])]);
    expect(counts.get('ana')).toBe(1);
  });
});
