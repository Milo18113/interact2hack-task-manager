/**
 * Aviso dentro de la herramienta (R23, R26). Con la opción C (plan §2.1), los cinco tipos
 * que antes eran «Novedades» también son avisos del Panel de avisos.
 * Los valores mapean 1:1 al enum `tipo_aviso` de la base; el adapter traduce.
 */
export type NoticeType =
  | 'assigned' // asignada: nueva tarea para ti (R23.1)
  | 'due_soon' // proxima: pasó a «próxima a vencer» (R23.2)
  | 'overdue' // vencida (R23.3)
  | 'time_or_place_changed' // cambio_hora_lugar
  | 'removed' // retirado: ya no es tuya
  | 'archived' // archivada: ya no es tuya
  | 'completed_by_other' // completada_por_otro
  | 'reopened'; // reabierta

/** Instantánea para redactar el aviso aunque la tarea cambie después (spec 00 §3.1). */
export interface NoticeData {
  title?: string;
  place?: string;
  dueAt?: Date;
  actorName?: string;
  pendingSteps?: number;
  /** `both` cuando el admin cambió la hora y el lugar a la vez (texto «Cambió la hora y el lugar»). */
  changedField?: 'time' | 'place' | 'both';
}

export interface Notice {
  id: string;
  taskId: string;
  type: NoticeType;
  data: NoticeData;
  createdAt: Date;
  /** null = no leído; cuenta para la Campana (R26.3). */
  readAt: Date | null;
}

export function isUnread(notice: Notice): boolean {
  return notice.readAt === null;
}
