import type { NoticeType, Role } from '../../domain';
import type { Place } from '../../domain/place/Place';

/**
 * Forma de los datos guardados en localStorage. Es JSON puro (fechas como ISO string) y
 * espeja las tablas de la spec 00 §3.1: así el adapter en memoria se comporta como la base real.
 */

/**
 * Sube este número cuando cambie la forma de `DemoState`: al cargar, un estado guardado con
 * otra versión se descarta y se vuelve a sembrar (así nadie se queda con datos incompatibles).
 */
export const STATE_VERSION = 1;

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  active: boolean;
  /** Solo existe en el adapter de demo: en Supabase la contraseña vive en Auth, nunca en `perfiles`. */
  password: string;
}

export interface StoredStep {
  id: string;
  order: number;
  text: string;
  checked: boolean;
  checkedBy: string | null;
  checkedAt: string | null;
}

export interface StoredTask {
  /** Datos de demo guardados antes de la spec 10 pueden omitir este campo. */
  description?: string;
  id: string;
  title: string;
  dueAt: string;
  place: string;
  notes: string;
  steps: StoredStep[];
  /** Equivale a la tabla `responsables`. */
  assigneeIds: string[];
  /** Se conserva aunque el estudiante se dé de baja (R24.4). */
  confirmedBy: string | null;
  confirmedAt: string | null;
  reopenings?: {
    id: string;
    confirmedBy: { id: string; name: string };
    confirmedAt: string;
    reopenedBy: { id: string; name: string };
    reopenedAt: string;
  }[];
  archivedAt: string | null;
}

export interface StoredNoticeData {
  title?: string;
  place?: string;
  dueAt?: string;
  actorName?: string;
  pendingSteps?: number;
  changedField?: 'time' | 'place' | 'both';
}

export interface StoredNotice {
  id: string;
  studentId: string;
  taskId: string;
  type: NoticeType;
  data: StoredNoticeData;
  createdAt: string;
  readAt: string | null;
  /**
   * Vencimiento al que se refiere un aviso `due_soon` u `overdue`. Con (estudiante, tarea,
   * tipo, vencimiento) un aviso por hora no se repite aunque la sincronización corra cada minuto
   * (índice único parcial de la spec 00 §3.1).
   */
  dueRef: string | null;
}

/** Enlace de recuperación pedido pero todavía no usado (en demo no llega correo). */
export interface StoredRecovery {
  email: string;
  expiresAt: string;
}

export interface DemoState {
  /** Las sesiones de demo anteriores a la spec 09 conservan sus tareas. */
  places?: Place[];
  version: number;
  /** Cuándo se sembró: las fechas del seed son relativas a este momento. */
  seededAt: string;
  sessionUserId: string | null;
  recovery: StoredRecovery | null;
  users: StoredUser[];
  tasks: StoredTask[];
  notices: StoredNotice[];
}
