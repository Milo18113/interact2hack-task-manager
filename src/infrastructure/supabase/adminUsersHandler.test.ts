import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminError, createAdminUsersHandler, type AdminUsers } from '../../../supabase/functions/admin-usuarios/handler';

const student = '10000000-0000-4000-8000-000000000001';
const requestId = '10000000-0000-4000-8000-000000000002';
const fields = { nombre: 'Ana Torres', correo: 'ANA@example.test', telefono: '123' };
const createBody = { accion: 'crear', solicitud_id: requestId, ...fields, contrasena_inicial: 'demo1234' };

function setup() {
  const users = {
    authorize: vi.fn<AdminUsers['authorize']>().mockResolvedValue('admin'),
    getStudent: vi.fn<AdminUsers['getStudent']>().mockResolvedValue({ id: student, correo: 'old@example.test', activo: true }),
    prepare: vi.fn<AdminUsers['prepare']>().mockResolvedValue(null),
    createAuth: vi.fn<AdminUsers['createAuth']>().mockResolvedValue(student),
    editAuth: vi.fn<AdminUsers['editAuth']>(),
    resetAuthPassword: vi.fn<AdminUsers['resetAuthPassword']>(),
    banAuth: vi.fn<AdminUsers['banAuth']>(),
    disableProfile: vi.fn<AdminUsers['disableProfile']>(),
  } satisfies AdminUsers;
  const handler = createAdminUsersHandler(users);
  const send = (body: unknown, token = 'jwt') => handler(new Request('http://localhost', {
    method: 'POST', headers: token ? { Authorization: `Bearer ${token}` } : {}, body: JSON.stringify(body),
  }));
  return { users, send };
}

describe('admin-usuarios', () => {
  beforeEach(() => vi.clearAllMocks());

  it('rechaza peticiones sin JWT y a usuarios que no son administradores activos', async () => {
    const { users, send } = setup();
    expect((await send({ accion: 'crear' }, '')).status).toBe(403);
    expect(users.authorize).not.toHaveBeenCalled();
    users.authorize.mockResolvedValueOnce(null);
    expect((await send({ accion: 'crear' })).status).toBe(403);
    expect(users.createAuth).not.toHaveBeenCalled();
  });

  it('crea el usuario y perfil con correo normalizado y rechaza contraseñas cortas', async () => {
    const { users, send } = setup();
    expect((await send({ accion: 'crear', ...fields, contrasena_inicial: 'corta' })).status).toBe(400);
    expect(users.createAuth).not.toHaveBeenCalled();
    const response = await send(createBody);
    expect(await response.json()).toEqual({ id: student });
    expect(users.createAuth).toHaveBeenCalledWith('ana@example.test', 'demo1234', requestId);
    expect(users.prepare).toHaveBeenCalledWith({
      ...fields, correo: 'ana@example.test', solicitud_id: requestId, actor_id: 'admin', estudiante_id: null, accion: 'crear',
    });
  });

  it.each(['editar', 'dar_de_baja'])('rechaza %s de una cuenta que no es estudiante', async (accion) => {
    const { users, send } = setup();
    users.getStudent.mockResolvedValueOnce(null);
    expect((await send({ accion, id: student, ...fields })).status).toBe(403);
    expect(users.editAuth).not.toHaveBeenCalled();
    expect(users.banAuth).not.toHaveBeenCalled();
  });

  it('devuelve correo repetido cuando ninguna solicitud se aplicó', async () => {
    const { users, send } = setup();
    users.createAuth.mockRejectedValueOnce(new AdminError('correo_repetido'));
    const response = await send(createBody);
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ code: 'correo_repetido' });
    expect(users.prepare).toHaveBeenCalledTimes(2);
  });

  it('recupera un alta aplicada si Auth perdió la respuesta y admite el mismo reintento', async () => {
    const { users, send } = setup();
    users.createAuth.mockRejectedValueOnce(new AdminError('red'));
    users.prepare.mockResolvedValueOnce(null).mockResolvedValue(student);
    expect(await (await send(createBody)).json()).toEqual({ id: student });
    expect(await (await send(createBody)).json()).toEqual({ id: student });
    expect(users.createAuth).toHaveBeenCalledTimes(1);
  });

  it('envía la edición a Auth con su solicitud y recupera el resultado aplicado', async () => {
    const { users, send } = setup();
    users.editAuth.mockRejectedValueOnce(new AdminError('red'));
    users.prepare.mockResolvedValueOnce(null).mockResolvedValueOnce(student);
    expect(await (await send({ accion: 'editar', id: student, solicitud_id: requestId, ...fields })).json()).toEqual({ id: student });
    expect(users.editAuth).toHaveBeenCalledExactlyOnceWith(student, 'ana@example.test', requestId);
  });

  it('restablece la contraseña de un estudiante activo sin devolverla', async () => {
    const { users, send } = setup();
    const response = await send({ accion: 'restablecer_contrasena', id: student, contrasena_nueva: 'nueva-clave' });
    expect(await response.json()).toEqual({ id: student });
    expect(users.resetAuthPassword).toHaveBeenCalledExactlyOnceWith(student, 'nueva-clave');
    expect(users.prepare).not.toHaveBeenCalled();
  });

  it('rechaza un actor no autorizado, cuentas inactivas o ajenas y una contraseña corta', async () => {
    const { users, send } = setup();
    const body = { accion: 'restablecer_contrasena', id: student, contrasena_nueva: 'nueva-clave' };
    users.authorize.mockResolvedValueOnce(null);
    expect((await send(body)).status).toBe(403);
    users.getStudent.mockResolvedValueOnce(null);
    expect((await send(body)).status).toBe(403);
    users.getStudent.mockResolvedValueOnce({ id: student, correo: 'ana@example.test', activo: false });
    expect((await send(body)).status).toBe(403);
    expect((await send({ ...body, contrasena_nueva: 'corta' })).status).toBe(400);
    expect(users.resetAuthPassword).not.toHaveBeenCalled();
  });

  it('devuelve un error público sin incluir la contraseña si falla Auth', async () => {
    const { users, send } = setup();
    users.resetAuthPassword.mockRejectedValueOnce(new AdminError('red'));
    const response = await send({ accion: 'restablecer_contrasena', id: student, contrasena_nueva: 'nueva-clave' });
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ code: 'red' });
  });

  it('permite reintentar una baja interrumpida y repetirla si el perfil ya está inactivo', async () => {
    const { users, send } = setup();
    users.banAuth.mockRejectedValueOnce(new AdminError('red'));
    expect((await send({ accion: 'dar_de_baja', id: student })).status).toBe(503);
    users.getStudent.mockResolvedValueOnce({ id: student, correo: 'old@example.test', activo: false });
    expect((await send({ accion: 'dar_de_baja', id: student })).status).toBe(200);
    expect(users.banAuth).toHaveBeenCalledTimes(2);
    expect(users.disableProfile).toHaveBeenLastCalledWith('admin', student);
    expect(users.disableProfile.mock.invocationCallOrder[0]).toBeLessThan(users.banAuth.mock.invocationCallOrder[0] ?? 0);
  });

  it('no intenta bloquear Auth si todavía no se revocó el acceso a la base', async () => {
    const { users, send } = setup();
    users.disableProfile.mockRejectedValueOnce(new AdminError('red'));
    expect((await send({ accion: 'dar_de_baja', id: student })).status).toBe(503);
    expect(users.banAuth).not.toHaveBeenCalled();
  });
});
