import type { SupabaseClient } from '@supabase/supabase-js';
import type { NoticeRepository } from '../../application/ports';
import type { Notice, NoticeType } from '../../domain';
import { pagedRows } from './pagedRows';
import { postgrestError } from './postgrestError';

const types = {
  asignada: 'assigned',
  proxima: 'due_soon',
  vencida: 'overdue',
  completada_por_otro: 'completed_by_other',
  cambio_hora_lugar: 'time_or_place_changed',
  retirado: 'removed',
  archivada: 'archived',
  reabierta: 'reopened',
} satisfies Record<string, NoticeType>;

const fields = { hora: 'time', lugar: 'place', ambos: 'both' } as const;

interface NoticeRow {
  id: string;
  tarea_id: string;
  tipo: keyof typeof types;
  creado_en: string;
  leido_en: string | null;
  datos: {
    titulo?: string;
    lugar?: string;
    vence_en?: string;
    actor_nombre?: string;
    pasos_pendientes?: number;
    campos?: keyof typeof fields;
  };
}

function toNotice(row: NoticeRow): Notice {
  return {
    id: row.id,
    taskId: row.tarea_id,
    type: types[row.tipo],
    createdAt: new Date(row.creado_en),
    readAt: row.leido_en ? new Date(row.leido_en) : null,
    data: {
      title: row.datos.titulo,
      place: row.datos.lugar,
      dueAt: row.datos.vence_en ? new Date(row.datos.vence_en) : undefined,
      actorName: row.datos.actor_nombre,
      pendingSteps: row.datos.pasos_pendientes,
      changedField: row.datos.campos ? fields[row.datos.campos] : undefined,
    },
  };
}

export function createSupabaseNoticeRepository(client: SupabaseClient): NoticeRepository {
  async function run(name: 'sincronizar_avisos' | 'marcar_avisos_leidos'): Promise<void> {
    const { error, status } = await client.rpc(name);
    if (error) throw postgrestError(error, status);
  }

  return {
    async listMine() {
      const rows = await pagedRows<NoticeRow>((after, limit) => {
        let query = client.from('avisos').select('id,tarea_id,tipo,creado_en,leido_en,datos');
        if (after) query = query.gt('id', after);
        return query.order('id').limit(limit).returns<NoticeRow[]>();
      });
      return rows
        .sort((a, b) => Date.parse(b.creado_en) - Date.parse(a.creado_en) || b.id.localeCompare(a.id))
        .map(toNotice);
    },
    async countUnread() {
      const { count, error, status } = await client.from('avisos')
        .select('id', { count: 'exact', head: true }).is('leido_en', null);
      if (error) throw postgrestError(error, status);
      return count ?? 0;
    },
    markAllRead: () => run('marcar_avisos_leidos'),
    syncTimeNotices: () => run('sincronizar_avisos'),
  };
}
