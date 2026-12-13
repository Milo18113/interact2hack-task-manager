import type { SupabaseClient } from '@supabase/supabase-js';
import { AppError } from '../../application/errors';
import type { TaskInput, TaskRepository } from '../../application/ports';
import type { Task } from '../../domain';
import { postgrestError } from './postgrestError';
import { pagedRows } from './pagedRows';
import { taskColumns, toTask, type ConfirmerRow, type TaskRow } from './taskRows';

const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

interface WriteResult {
  tarea: TaskRow;
  confirmante: ConfirmerRow | null;
}

export function createSupabaseTaskRepository(
  client: SupabaseClient,
  requireActiveProfile: () => Promise<void> = async () => {},
): TaskRepository {
  async function mapRows(rows: TaskRow[]): Promise<Task[]> {
    const confirmedIds = rows.filter((row) => row.confirmada_por !== null).map((row) => row.id);
    if (!confirmedIds.length) return rows.map((row) => toTask(row));

    const { data, error, status } = await client.rpc('confirmantes_de_tareas', { ids: confirmedIds });
    if (error) throw postgrestError(error, status);
    if (!Array.isArray(data)) throw new AppError('desconocido');
    const confirmerRows: ConfirmerRow[] = data;
    const confirmers = new Map(confirmerRows.map((row) => [row.tarea_id, row]));
    // La tarea pudo archivarse o dejar de estar asignada entre las dos consultas.
    return rows.flatMap((row) => {
      const confirmer = confirmers.get(row.id);
      return row.confirmada_por && !confirmer ? [] : [toTask(row, confirmer)];
    });
  }

  async function getById(id: string): Promise<Task | null> {
    await requireActiveProfile();
    if (!uuid.test(id)) return null;
    const { data, error, status } = await client.from('tareas')
      .select(`${taskColumns},reaperturas_tarea(id,confirmada_por,confirmante_nombre,confirmada_en,reabierta_por,reapertor_nombre,reabierta_en)`)
      .eq('id', id).maybeSingle().overrideTypes<TaskRow | null, { merge: false }>();
    if (error) throw postgrestError(error, status);
    if (!data) return null;
    const [task] = await mapRows([data]);
    return task ?? null;
  }

  async function executeWrite(
    rpc: 'guardar_avance_staff' | 'confirmar_tarea_staff',
    args: { tarea_id: string; cambios?: { paso_id: string; marcado: boolean }[]; observaciones?: string | null },
  ): Promise<Task> {
    await requireActiveProfile();
    const { data, error, status } = await client.rpc(rpc, args);
    if (error) throw postgrestError(error, status);
    const result: WriteResult | null = data;
    if (!result?.tarea) throw new AppError('desconocido');
    return toTask(result.tarea, result.confirmante ?? undefined);
  }

  async function saveTask(input: TaskInput, identity: { solicitud_id: string } | { id: string; original: object }): Promise<string> {
    const { data, error, status } = await client.rpc('guardar_tarea_con_descripcion', {
      ...identity,
      titulo: input.title,
      vence_en: input.dueAt.toISOString(),
      lugar: input.place,
      ...(input.description !== undefined ? { descripcion: input.description } : {}),
      pasos: input.steps.map((step) => ({ ...(step.id ? { id: step.id } : {}), texto: step.text })),
      responsables: input.assigneeIds,
    });
    if (error) throw postgrestError(error, status);
    if (typeof data !== 'string') throw new AppError('desconocido');
    return data;
  }

  return {
    async listMine() {
      await requireActiveProfile();
      const { data: session, error: sessionError } = await client.auth.getSession();
      if (sessionError || !session.session) {
        throw new AppError('sesion_vencida', undefined, { cause: sessionError });
      }
      const { data, error, status } = await client.from('tareas')
        .select(`${taskColumns},mi_asignacion:responsables!inner(estudiante_id)`)
        .eq('mi_asignacion.estudiante_id', session.session.user.id).returns<TaskRow[]>();
      if (error) throw postgrestError(error, status);
      return mapRows(data);
    },
    async listForBoard() {
      const { data: isAdmin, error: roleError, status: roleStatus } = await client.rpc('es_admin');
      if (roleError) throw postgrestError(roleError, roleStatus);
      if (!isAdmin) throw new AppError('no_autorizado');
      const data = await pagedRows<TaskRow>((after, limit) => {
        let query = client.from('tareas').select(taskColumns);
        if (after) query = query.gt('id', after);
        return query.order('id').limit(limit).returns<TaskRow[]>();
      });
      const batches: Task[] = [];
      for (let offset = 0; offset < data.length; offset += 250) {
        batches.push(...await mapRows(data.slice(offset, offset + 250)));
      }
      return batches;
    },
    getById,
    create(input, requestId = crypto.randomUUID()) {
      return saveTask(input, { solicitud_id: requestId });
    },
    async update(id, input, original) {
      if (!original || original.id !== id) throw new AppError('tarea_editada');
      await saveTask(input, { id, original: {
        titulo: original.title,
        vence_ms: original.dueAt.getTime(),
        lugar: original.place,
        descripcion: original.description,
        pasos: original.steps.map((step) => ({ id: step.id, texto: step.text })),
        responsables: original.assignees.map((assignee) => assignee.id).sort(),
      } });
    },
    async reopen(id, confirmedAt) {
      const { error, status } = await client.rpc('reabrir_tarea', {
        tarea_id: id,
        confirmada_ms: confirmedAt.getTime(),
      });
      if (error) throw postgrestError(error, status);
    },
    async archive(id) {
      const { error, status } = await client.rpc('archivar_tarea', { id });
      if (error) throw postgrestError(error, status);
    },
    saveProgress(id, changes, notes) {
      return executeWrite('guardar_avance_staff', {
        tarea_id: id,
        cambios: changes.map((change) => ({ paso_id: change.stepId, marcado: change.checked })),
        observaciones: notes,
      });
    },
    confirm(id) {
      return executeWrite('confirmar_tarea_staff', { tarea_id: id });
    },
  };
}
