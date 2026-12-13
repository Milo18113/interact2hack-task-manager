import { describe, expect, it, vi } from 'vitest';
import { confirmTask } from './confirmTask';
import { loadMyTasks } from './loadMyTasks';
import { AppError } from '../errors';
import type { Clock, NoticeRepository, TaskRepository } from '../ports';
import type { Notice, Task } from '../../domain';
import { NOW, makeNotice, makeSteps, makeTask, minutesFrom } from '../../domain/__fixtures__/task';

// Adapters en memoria: los casos de uso se prueban sin Supabase (spec 00 §1).
function fakeTasks(list: Task[]): TaskRepository {
  return {
    listForBoard: async () => list,
    listMine: async () => list,
    getById: async (id) => list.find((task) => task.id === id) ?? null,
    create: async () => 'nueva',
    update: async () => undefined,
    archive: async () => undefined,
    saveProgress: async (id) => list.find((task) => task.id === id) ?? list[0]!,
    reopen: vi.fn(async () => {}),
    confirm: vi.fn(async (id: string) => {
      const task = list.find((item) => item.id === id)!;
      return { ...task, confirmation: { by: { id: 'ana', name: 'Ana Torres' }, at: NOW } };
    }),
  };
}

function fakeNotices(list: Notice[]): NoticeRepository & { synced: boolean } {
  return {
    synced: false,
    listMine: async () => list,
    countUnread: async () => list.filter((notice) => notice.readAt === null).length,
    markAllRead: async () => undefined,
    async syncTimeNotices() {
      this.synced = true;
    },
  };
}

const clock: Clock = { now: () => NOW };

describe('loadMyTasks', () => {
  it('sincroniza avisos y devuelve grupos, Señal y no leídos', async () => {
    const notices = fakeNotices([makeNotice({ taskId: 'p' }), makeNotice({ id: 'leido', readAt: NOW })]);
    const view = await loadMyTasks({
      tasks: fakeTasks([makeTask({ id: 'v', dueAt: minutesFrom(NOW, -5) }), makeTask({ id: 'p' })]),
      notices,
      clock,
    });
    expect(notices.synced).toBe(true);
    expect(view.groups.map((group) => group.status)).toEqual(['overdue', 'pending']);
    expect(view.signal?.phrase).toBe('keep_going');
    expect(view.unreadNotices).toBe(1);
  });
});

describe('confirmTask', () => {
  it('no llama a la base si faltan pasos', async () => {
    const repo = fakeTasks([makeTask({ steps: makeSteps(3, 2) })]);
    await expect(confirmTask(repo, makeTask({ steps: makeSteps(3, 2) }))).rejects.toEqual(
      new AppError('pasos_incompletos'),
    );
    expect(repo.confirm).not.toHaveBeenCalled();
  });

  it('confirma cuando todos los pasos están marcados', async () => {
    const task = makeTask({ steps: makeSteps(3, 3) });
    const confirmed = await confirmTask(fakeTasks([task]), task);
    expect(confirmed.confirmation?.by.name).toBe('Ana Torres');
  });
});
