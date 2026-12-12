import { createClient } from '@supabase/supabase-js';
import { expect, it, vi } from 'vitest';
import { createSupabaseNoticeRepository } from './SupabaseNoticeRepository';

function setup(...responses: Response[]) {
  const fetcher = vi.fn<typeof fetch>();
  for (const response of responses) fetcher.mockResolvedValueOnce(response);
  const client = createClient('http://test.example', 'test-key', {
    global: { fetch: fetcher }, auth: { persistSession: false, autoRefreshToken: false },
  });
  return { repository: createSupabaseNoticeRepository(client), fetcher };
}

it('recupera todo el historial, convierte instantáneas y ordena del más reciente al más antiguo', async () => {
  const types = ['asignada', 'proxima', 'vencida', 'completada_por_otro', 'cambio_hora_lugar', 'retirado', 'archivada'];
  const rows = types.map((tipo, i) => ({
    id: `aviso-${i}`, tarea_id: 'tarea', tipo,
    creado_en: `2026-12-0${i + 1}T10:00:00Z`,
    leido_en: i === 4 ? '2026-12-06T10:00:00Z' : null,
    datos: { titulo: 'Título original', lugar: 'Patio', vence_en: '2026-12-02T10:00:00Z',
      actor_nombre: 'Ana Torres', pasos_pendientes: 0, campos: 'ambos' },
  }));
  const { repository, fetcher } = setup(Response.json(rows.slice(0, 2)), Response.json(rows.slice(2)), Response.json([]));
  const notices = await repository.listMine();
  expect(notices.map((notice) => notice.type)).toEqual([
    'archived', 'removed', 'time_or_place_changed', 'completed_by_other', 'overdue', 'due_soon', 'assigned',
  ]);
  expect(notices[2]).toEqual({
    id: 'aviso-4', taskId: 'tarea', type: 'time_or_place_changed',
    createdAt: new Date('2026-12-05T10:00:00Z'), readAt: new Date('2026-12-06T10:00:00Z'),
    data: { title: 'Título original', place: 'Patio', dueAt: new Date('2026-12-02T10:00:00Z'),
      actorName: 'Ana Torres', pendingSteps: 0, changedField: 'both' },
  });
  expect(String(fetcher.mock.calls[1]?.[0])).toContain('id=gt.aviso-1');
});

it('pide el conteo de no leídos y llama las RPC sin aceptar un destinatario del cliente', async () => {
  const { repository, fetcher } = setup(
    new Response(null, { headers: { 'Content-Range': '0-2/3' } }),
    new Response(null, { status: 204 }),
    new Response(null, { status: 204 }),
  );
  expect(await repository.countUnread()).toBe(3);
  await repository.syncTimeNotices();
  await repository.markAllRead();
  expect(String(fetcher.mock.calls[0]?.[0])).toContain('leido_en=is.null');
  expect(fetcher.mock.calls[0]?.[1]?.method).toBe('HEAD');
  expect(String(fetcher.mock.calls[1]?.[0])).toContain('/rpc/sincronizar_avisos');
  expect(String(fetcher.mock.calls[2]?.[0])).toContain('/rpc/marcar_avisos_leidos');
  expect(fetcher.mock.calls[2]?.[1]?.body).toBe('{}');
});

it('traduce el rechazo de una RPC al error del port', async () => {
  const { repository } = setup(Response.json({ code: 'P0001', message: 'no_autorizado' }, { status: 400 }));
  await expect(repository.markAllRead()).rejects.toMatchObject({ code: 'no_autorizado' });
});
