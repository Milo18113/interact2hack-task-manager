import type { NoticeType } from '../../domain';
import { newId } from './access';
import type { DemoState, StoredNoticeData } from './state';

/** Crea un aviso guardado (spec 00 §3.1 `avisos`). Solo para estudiantes: un administrador no recibe avisos (R23.5). */
export function addNotice(
  state: DemoState,
  now: Date,
  studentId: string,
  taskId: string,
  type: NoticeType,
  data: StoredNoticeData,
  dueRef: string | null = null,
): void {
  state.notices.push({
    id: newId('n'),
    studentId,
    taskId,
    type,
    data,
    createdAt: now.toISOString(),
    readAt: null,
    dueRef,
  });
}
