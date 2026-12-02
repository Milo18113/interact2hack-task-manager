import { computeUrgencySignal, groupForBoard } from '../../domain';
import type { TaskGroup, UrgencySignal } from '../../domain';
import type { Clock, NoticeRepository, TaskRepository } from '../ports';

export interface MyTasksView {
  groups: TaskGroup[];
  /** null = no hay nada urgente y la Señal no se muestra. */
  signal: UrgencySignal | null;
  unreadNotices: number;
  /** La hora con la que se calculó todo, para que la UI formatee fechas con la misma. */
  now: Date;
}

interface Deps {
  tasks: TaskRepository;
  notices: NoticeRepository;
  clock: Clock;
}

/**
 * «Mis tareas» del estudiante (E3 + E5): sincroniza los avisos por hora antes de leer, para
 * que el contador y la Señal ya incluyan las tareas que acaban de vencer (spec 00 §3.3).
 */
export async function loadMyTasks({ tasks, notices, clock }: Deps): Promise<MyTasksView> {
  await notices.syncTimeNotices();
  const [mine, myNotices] = await Promise.all([tasks.listMine(), notices.listMine()]);
  const now = clock.now();
  return {
    groups: groupForBoard(mine, now),
    signal: computeUrgencySignal(mine, myNotices, now),
    unreadNotices: myNotices.filter((notice) => notice.readAt === null).length,
    now,
  };
}
