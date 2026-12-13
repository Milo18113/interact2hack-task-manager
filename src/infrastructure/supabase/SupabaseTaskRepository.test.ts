import { createClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { createSupabaseTaskRepository } from './SupabaseTaskRepository';

const taskId = '10000000-0000-4000-8000-000000000001';
const studentId = '10000000-0000-4000-8000-000000000002';
const confirmerId = '10000000-0000-4000-8000-000000000003';
const timestamp = '2026-12-01T14:00:00Z';
const row = {
  id: taskId,
  titulo: 'Check-in',
  lugar: 'Hall principal',
  vence_en: timestamp,
  observaciones: '',
  archivada_en: null,
  confirmada_por: null,
  confirmada_en: null,
  pasos: [
    { id: 'paso-2', orden: 2, texto: 'Listo', marcado: false, marcado_por: null, marcado_en: null },
    { id: 'paso-1', orden: 1, texto: 'Abrir', marcado: true, marcado_por: studentId, marcado_en: timestamp },
  ],
  responsables: [{ estudiante: { id: studentId, nombre: 'Ana Torres' } }],
};

function setup(responses: Response[]) {
  const fetcher = vi.fn<typeof fetch>();
  for (const response of responses) fetcher.mockResolvedValueOnce(response);
  const client = createClient('http://test.example', 'test-key', {
    global: { fetch: fetcher },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  vi.spyOn(client.auth, 'getSession').mockResolvedValue({
    data: { session: {
      user: { id: studentId, app_metadata: {}, user_metadata: {}, aud: '', created_at: '' },
      access_token: 'test-token', refresh_token: '', expires_in: 0, token_type: 'bearer',
    } },
    error: null,
  });
  return { repository: createSupabaseTaskRepository(client), fetcher };
}

describe('SupabaseTaskRepository', () => {
  it('pagina el tablero con orden estable y conserva todas las tareas', async () => {
    const nextId = '10000000-0000-4000-8000-000000000004';
    const { repository, fetcher } = setup([
      Response.json(true), Response.json([row]), Response.json([{ ...row, id: nextId }]), Response.json([]),
    ]);
    expect((await repository.listForBoard()).map((task) => task.id)).toEqual([taskId, nextId]);
    const pages = fetcher.mock.calls.slice(1).map(([input]) => new URL(String(input)).searchParams);
    expect(pages.map((params) => params.get('id'))).toEqual([null, `gt.${taskId}`, `gt.${nextId}`]);
    expect(pages.every((params) => params.get('order') === 'id.asc')).toBe(true);
  });

  it('conserva el ID de la solicitud de alta al reintentar', async () => {
    const { repository, fetcher } = setup([Response.json(taskId), Response.json(taskId)]);
    const input = {
      title: 'Check-in', dueAt: new Date(timestamp), place: 'Hall', description: 'Pedir las llaves.',
      steps: [{ text: 'Abrir' }], assigneeIds: [studentId],
    };
    expect(await repository.create(input, taskId)).toBe(taskId);
    expect(await repository.create(input, taskId)).toBe(taskId);
    expect(String(fetcher.mock.calls[0]?.[0])).toContain('/rpc/guardar_tarea_con_descripcion');
    expect(JSON.parse(String(fetcher.mock.calls[0]?.[1]?.body))).toEqual({
      titulo: 'Check-in', vence_en: new Date(timestamp).toISOString(), lugar: 'Hall',
      pasos: [{ texto: 'Abrir' }], responsables: [studentId], solicitud_id: taskId, descripcion: 'Pedir las llaves.',
    });
    expect(fetcher.mock.calls[1]?.[1]?.body).toBe(fetcher.mock.calls[0]?.[1]?.body);
  });

  it('envía la versión original del formulario y traduce un conflicto', async () => {
    const { repository, fetcher } = setup([
      Response.json([row]), Response.json({ code: 'P0001', message: 'tarea_editada' }, { status: 400 }),
    ]);
    const original = await repository.getById(taskId);
    if (!original) throw new Error('Falta la tarea de prueba');
    await expect(repository.update(taskId, {
      title: 'Nuevo', place: original.place, dueAt: original.dueAt,
      steps: original.steps, assigneeIds: [],
    }, original)).rejects.toMatchObject({ code: 'tarea_editada' });
    expect(JSON.parse(String(fetcher.mock.calls[1]?.[1]?.body)).original).toEqual({
      titulo: row.titulo, lugar: row.lugar, descripcion: '', vence_ms: new Date(timestamp).getTime(),
      pasos: [{ id: 'paso-1', texto: 'Abrir' }, { id: 'paso-2', texto: 'Listo' }],
      responsables: [studentId],
    });
  });
  it('filtra por el usuario con sesión y conserva todos los responsables y el orden de pasos', async () => {
    const { repository, fetcher } = setup([Response.json([row])]);
    const [task] = await repository.listMine();
    expect(task).toMatchObject({
      title: 'Check-in',
      dueAt: new Date(timestamp),
      assignees: [{ id: studentId, name: 'Ana Torres' }],
      steps: [{ id: 'paso-1', checkedAt: new Date(timestamp) }, { id: 'paso-2', checkedAt: null }],
    });
    const requestUrl = new URL(String(fetcher.mock.calls[0]?.[0]));
    expect(requestUrl.searchParams.get('mi_asignacion.estudiante_id')).toBe(`eq.${studentId}`);
    expect(requestUrl.searchParams.get('select')).toContain('mi_asignacion:responsables!inner');
  });

  it('envía cambios parciales y conserva las observaciones en una sola petición', async () => {
    const { repository, fetcher } = setup([
      Response.json({ tarea: { ...row, observaciones: 'Nota de Luis' }, confirmante: null }),
    ]);
    const saved = await repository.saveProgress(taskId, [{ stepId: 'paso-1', checked: true }], null);
    expect(saved.steps[0]?.checked).toBe(true);
    expect(saved.notes).toBe('Nota de Luis');
    expect(String(fetcher.mock.calls[0]?.[0])).toContain('/rpc/guardar_avance_staff');
    expect(fetcher.mock.calls[0]?.[1]?.body).toBe(JSON.stringify({
      tarea_id: taskId, cambios: [{ paso_id: 'paso-1', marcado: true }], observaciones: null,
    }));
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('reabre la confirmación que vio el administrador y traduce un conflicto', async () => {
    const { repository, fetcher } = setup([
      new Response(null, { status: 204 }),
      Response.json({ code: 'P0001', message: 'confirmacion_cambio' }, { status: 400 }),
    ]);
    const confirmedAt = new Date(timestamp);
    await repository.reopen(taskId, confirmedAt);
    expect(String(fetcher.mock.calls[0]?.[0])).toContain('/rpc/reabrir_tarea');
    expect(JSON.parse(String(fetcher.mock.calls[0]?.[1]?.body))).toEqual({
      tarea_id: taskId, confirmada_ms: confirmedAt.getTime(),
    });
    await expect(repository.reopen(taskId, confirmedAt)).rejects.toMatchObject({ code: 'confirmacion_cambio' });
  });

  it('devuelve el historial de reaperturas en el detalle', async () => {
    const { repository } = setup([Response.json([{
      ...row,
      reaperturas_tarea: [{
        id: 'historial-1',
        confirmada_por: confirmerId, confirmante_nombre: 'Luis Mena', confirmada_en: timestamp,
        reabierta_por: taskId, reapertor_nombre: 'Daniela Cruz', reabierta_en: '2026-12-01T14:01:00Z',
      }],
    }])]);
    const task = await repository.getById(taskId);
    expect(task?.confirmation).toBeNull();
    expect(task?.reopenings).toEqual([{
      id: 'historial-1',
      confirmation: { by: { id: confirmerId, name: 'Luis Mena' }, at: new Date(timestamp) },
      reopenedBy: { id: taskId, name: 'Daniela Cruz' },
      reopenedAt: new Date('2026-12-01T14:01:00Z'),
    }]);
  });

  it('devuelve la confirmación sin una relectura posterior', async () => {
    const { repository, fetcher } = setup([Response.json({
      tarea: { ...row, confirmada_por: confirmerId, confirmada_en: timestamp },
      confirmante: { tarea_id: taskId, confirmada_por: confirmerId, nombre: 'Luis Mena' },
    })]);
    expect((await repository.confirm(taskId)).confirmation?.by.name).toBe('Luis Mena');
    expect(String(fetcher.mock.calls[0]?.[0])).toContain('/rpc/confirmar_tarea_staff');
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('recupera el nombre de quien confirmó aunque ya no esté asignado', async () => {
    const { repository, fetcher } = setup([
      Response.json([{ ...row, descripcion: 'Pedir las llaves.', confirmada_por: confirmerId, confirmada_en: timestamp }]),
      Response.json([{ tarea_id: taskId, confirmada_por: confirmerId, nombre: 'Luis Mena' }]),
    ]);
    expect(await repository.getById(taskId)).toMatchObject({
      description: 'Pedir las llaves.',
      confirmation: { by: { id: confirmerId, name: 'Luis Mena' }, at: new Date(timestamp) },
    });
    expect(String(fetcher.mock.calls[1]?.[0])).toContain('/rpc/confirmantes_de_tareas');
  });

  it.each(['pasos_incompletos', 'tarea_archivada', 'ya_confirmada', 'no_autorizado'])(
    'traduce el error %s de la RPC',
    async (message) => {
      const { repository, fetcher } = setup([Response.json({ code: 'P0001', message }, { status: 400 })]);
      await expect(repository.confirm(taskId)).rejects.toMatchObject({ code: message });
      expect(fetcher).toHaveBeenCalledTimes(1);
    },
  );

  it('devuelve null si RLS no devuelve una fila o el ID no es válido', async () => {
    const { repository, fetcher } = setup([Response.json([])]);
    await expect(repository.getById(taskId)).resolves.toBeNull();
    await expect(repository.getById('no-es-uuid')).resolves.toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
