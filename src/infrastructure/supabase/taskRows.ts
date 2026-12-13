import type { Task } from '../../domain';

export interface TaskRow {
  id: string;
  titulo: string;
  vence_en: string;
  lugar: string;
  descripcion?: string;
  observaciones: string;
  confirmada_por: string | null;
  confirmada_en: string | null;
  archivada_en: string | null;
  reaperturas_tarea?: {
    id: string;
    confirmada_por: string;
    confirmante_nombre: string;
    confirmada_en: string;
    reabierta_por: string;
    reapertor_nombre: string;
    reabierta_en: string;
  }[];
  pasos: {
    id: string;
    orden: number;
    texto: string;
    marcado: boolean;
    marcado_por: string | null;
    marcado_en: string | null;
  }[];
  responsables: { estudiante: { id: string; nombre: string } }[];
}

export interface ConfirmerRow {
  tarea_id: string;
  confirmada_por: string;
  nombre: string;
}

export const taskColumns = [
  'id,titulo,vence_en,lugar,descripcion,observaciones,confirmada_por,confirmada_en,archivada_en',
  'pasos(id,orden,texto,marcado,marcado_por,marcado_en)',
  'responsables(estudiante:perfiles!responsables_estudiante_id_fkey(id,nombre))',
].join(',');

export function toTask(row: TaskRow, confirmer?: ConfirmerRow): Task {
  return {
    id: row.id,
    title: row.titulo,
    dueAt: new Date(row.vence_en),
    place: row.lugar,
    description: row.descripcion ?? '',
    notes: row.observaciones,
    archivedAt: row.archivada_en ? new Date(row.archivada_en) : null,
    confirmation: confirmer && row.confirmada_en
      ? { by: { id: confirmer.confirmada_por, name: confirmer.nombre }, at: new Date(row.confirmada_en) }
      : null,
    reopenings: row.reaperturas_tarea?.map((entry) => ({
      id: entry.id,
      confirmation: {
        by: { id: entry.confirmada_por, name: entry.confirmante_nombre },
        at: new Date(entry.confirmada_en),
      },
      reopenedBy: { id: entry.reabierta_por, name: entry.reapertor_nombre },
      reopenedAt: new Date(entry.reabierta_en),
    })).sort((a, b) => b.reopenedAt.getTime() - a.reopenedAt.getTime()),
    assignees: row.responsables.map(({ estudiante }) => ({ id: estudiante.id, name: estudiante.nombre }))
      .sort((a, b) => a.name.localeCompare(b.name, 'es')),
    steps: row.pasos.map((step) => ({
      id: step.id,
      order: step.orden,
      text: step.texto,
      checked: step.marcado,
      checkedBy: step.marcado_por,
      checkedAt: step.marcado_en ? new Date(step.marcado_en) : null,
    })).sort((a, b) => a.order - b.order),
  };
}
