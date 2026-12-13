import type { Assignee, Notice, Step, Task, UserProfile } from '../../domain';
import type { DemoState, StoredNotice, StoredStep, StoredTask, StoredUser } from './state';

/** Del formato guardado (JSON) a las entidades del domain; el equivalente a lo que hará el adapter de Supabase. */

export function toProfile(user: StoredUser): UserProfile {
  // La contraseña no sale del adapter: el domain nunca la conoce.
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    active: user.active,
  };
}

function toAssignee(state: DemoState, userId: string): Assignee {
  const user = state.users.find((candidate) => candidate.id === userId);
  return { id: userId, name: user?.name ?? 'Usuario desconocido' };
}

function toStep(step: StoredStep): Step {
  return {
    id: step.id,
    order: step.order,
    text: step.text,
    checked: step.checked,
    checkedBy: step.checkedBy,
    checkedAt: step.checkedAt === null ? null : new Date(step.checkedAt),
  };
}

export function toTask(state: DemoState, task: StoredTask): Task {
  return {
    id: task.id,
    title: task.title,
    dueAt: new Date(task.dueAt),
    place: task.place,
    description: task.description ?? '',
    notes: task.notes,
    steps: [...task.steps].sort((a, b) => a.order - b.order).map(toStep),
    assignees: task.assigneeIds.map((id) => toAssignee(state, id)),
    // El nombre de quien confirmó se resuelve contra TODOS los usuarios, también los dados de
    // baja: R24.4 pide conservar el registro de confirmación.
    reopenings: state.users.some((user) => user.id === state.sessionUserId && user.role === 'admin')
      ? task.reopenings?.map((entry) => ({
          id: entry.id,
          confirmation: { by: entry.confirmedBy, at: new Date(entry.confirmedAt) },
          reopenedBy: entry.reopenedBy,
          reopenedAt: new Date(entry.reopenedAt),
        }))
      : undefined,
    confirmation:
      task.confirmedBy !== null && task.confirmedAt !== null
        ? { by: toAssignee(state, task.confirmedBy), at: new Date(task.confirmedAt) }
        : null,
    archivedAt: task.archivedAt === null ? null : new Date(task.archivedAt),
  };
}

export function toNotice(notice: StoredNotice): Notice {
  const { dueAt, ...rest } = notice.data;
  return {
    id: notice.id,
    taskId: notice.taskId,
    type: notice.type,
    data: { ...rest, ...(dueAt === undefined ? {} : { dueAt: new Date(dueAt) }) },
    createdAt: new Date(notice.createdAt),
    readAt: notice.readAt === null ? null : new Date(notice.readAt),
  };
}
