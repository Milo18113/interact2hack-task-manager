/**
 * Entidades de una tarea (PRD R6, R7, R10, R11.4).
 * Son hechos: lo que depende de la hora actual (estado, «próxima a vencer») se deriva
 * en las funciones de este módulo, nunca se guarda (spec 00 §2).
 */

/** Los cinco estados de R8. Los textos visibles viven en ui/copy. */
export type TaskStatus = 'overdue' | 'in_progress' | 'pending' | 'unassigned' | 'completed';

export interface Assignee {
  id: string;
  name: string;
}

export interface Step {
  id: string;
  /** 1, 2, 3… La UI lo muestra como «01», «02». */
  order: number;
  text: string;
  /** Marcado y guardado: el checklist es uno solo para todos los responsables (R10). */
  checked: boolean;
  checkedBy: string | null;
  checkedAt: Date | null;
}

/** Quién confirmó la tarea y cuándo (R11.4). Se conserva aunque el estudiante se dé de baja (R24.4). */
export interface Confirmation {
  by: Assignee;
  at: Date;
}

export interface Reopening {
  id: string;
  confirmation: Confirmation;
  reopenedBy: Assignee;
  reopenedAt: Date;
}

export interface Task {
  id: string;
  title: string;
  dueAt: Date;
  place: string;
  description: string;
  /** Un solo campo compartido por los responsables (R13.2). */
  notes: string;
  steps: Step[];
  assignees: Assignee[];
  confirmation: Confirmation | null;
  reopenings?: Reopening[];
  archivedAt: Date | null;
}
