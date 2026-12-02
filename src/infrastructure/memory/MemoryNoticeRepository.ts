import type { Clock, NoticeRepository } from '../../application/ports';
import { computeStatus, isDueSoon } from '../../domain';
import type { Notice } from '../../domain';
import { requireUser } from './access';
import { toNotice, toTask } from './mappers';
import { addNotice } from './notices';
import type { DemoStore } from './store';

export class MemoryNoticeRepository implements NoticeRepository {
  constructor(
    private readonly store: DemoStore,
    private readonly clock: Clock,
  ) {}

  async listMine(): Promise<Notice[]> {
    const state = this.store.read();
    const me = requireUser(state);
    if (me.role !== 'student') return []; // R23.5: un administrador no tiene avisos
    return state.notices
      .filter((notice) => notice.studentId === me.id)
      .map(toNotice)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()); // R26.2: del más reciente al más antiguo
  }

  async countUnread(): Promise<number> {
    const state = this.store.read();
    const me = requireUser(state);
    if (me.role !== 'student') return 0;
    return state.notices.filter((notice) => notice.studentId === me.id && notice.readAt === null).length;
  }

  async markAllRead(): Promise<void> {
    const now = this.clock.now().toISOString();
    this.store.write((state) => {
      const me = requireUser(state);
      if (me.role !== 'student') return;
      for (const notice of state.notices) {
        if (notice.studentId === me.id && notice.readAt === null) notice.readAt = now; // R26.4
      }
    });
  }

  /**
   * Equivale a la RPC `sincronizar_avisos` (spec 00 §3.3): crea «próxima a vencer» (R23.2) y
   * «vencida» (R23.3) para las tareas del estudiante que cruzaron el umbral. Es idempotente:
   * un aviso por (tarea, tipo, vencimiento), igual que el índice único de la base.
   */
  async syncTimeNotices(): Promise<void> {
    const now = this.clock.now();
    this.store.write((state) => {
      const me = requireUser(state);
      if (me.role !== 'student') return;
      const exists = (taskId: string, type: 'due_soon' | 'overdue', dueRef: string): boolean =>
        state.notices.some(
          (notice) =>
            notice.studentId === me.id &&
            notice.taskId === taskId &&
            notice.type === type &&
            notice.dueRef === dueRef,
        );

      for (const stored of state.tasks) {
        if (stored.archivedAt !== null || stored.confirmedAt !== null) continue;
        if (!stored.assigneeIds.includes(me.id)) continue;
        const task = toTask(state, stored);
        if (computeStatus(task, now) === 'overdue') {
          if (!exists(stored.id, 'overdue', stored.dueAt)) {
            addNotice(state, now, me.id, stored.id, 'overdue', { title: stored.title, dueAt: stored.dueAt }, stored.dueAt);
          }
        } else if (isDueSoon(task, now) && !exists(stored.id, 'due_soon', stored.dueAt)) {
          const pendingSteps = stored.steps.filter((step) => !step.checked).length;
          addNotice(
            state,
            now,
            me.id,
            stored.id,
            'due_soon',
            { title: stored.title, dueAt: stored.dueAt, pendingSteps },
            stored.dueAt,
          );
        }
      }
    });
  }
}
