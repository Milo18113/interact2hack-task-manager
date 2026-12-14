type Student = { id: string; correo: string; activo: boolean };
type Fields = { nombre: string; correo: string; telefono: string };
type StudentRequest = Fields & { solicitud_id: string; actor_id: string; estudiante_id: string | null; accion: 'crear' | 'editar' };
type ErrorCode = 'no_autorizado' | 'correo_repetido' | 'datos_invalidos' | 'red' | 'desconocido';

export class AdminError extends Error {
  constructor(readonly code: ErrorCode) {
    super(code);
  }
}

export interface AdminUsers {
  authorize(token: string): Promise<string | null>;
  getStudent(id: string): Promise<Student | null>;
  prepare(request: StudentRequest): Promise<string | null>;
  createAuth(email: string, password: string, requestId: string): Promise<string>;
  editAuth(id: string, email: string, requestId: string): Promise<void>;
  resetAuthPassword(id: string, password: string): Promise<void>;
  banAuth(id: string): Promise<void>;
  disableProfile(actor: string, id: string): Promise<void>;
}

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const status = { no_autorizado: 403, correo_repetido: 409, datos_invalidos: 400, red: 503, desconocido: 500 };

function string(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function fieldsFrom(body: Record<string, unknown>): Fields {
  const nombre = string(body.nombre).trim();
  const correo = string(body.correo).trim().toLowerCase();
  const telefono = string(body.telefono).trim();
  if (!nombre || !telefono || !email.test(correo)) throw new AdminError('datos_invalidos');
  return { nombre, correo, telefono };
}

async function applyRequest(users: AdminUsers, request: StudentRequest, write: () => Promise<string>) {
  const previous = await users.prepare(request);
  if (previous) return { id: previous };
  try {
    return { id: await write() };
  } catch (error) {
    // Si se perdió la respuesta, el resultado se puede recuperar sin repetir la escritura.
    const committed = await users.prepare(request).catch(() => null);
    if (committed) return { id: committed };
    throw error;
  }
}

function requestIdFrom(body: Record<string, unknown>): string {
  const id = string(body.solicitud_id);
  if (!uuid.test(id)) throw new AdminError('datos_invalidos');
  return id;
}

async function execute(users: AdminUsers, actor: string, body: Record<string, unknown>) {
  if (body.accion === 'crear') {
    const fields = fieldsFrom(body);
    const password = string(body.contrasena_inicial);
    if (password.length < 8) throw new AdminError('datos_invalidos');
    const requestId = requestIdFrom(body);
    return applyRequest(users, {
      ...fields, solicitud_id: requestId, actor_id: actor, estudiante_id: null, accion: 'crear',
    }, () => users.createAuth(fields.correo, password, requestId));
  }

  if (body.accion !== 'editar' && body.accion !== 'dar_de_baja' && body.accion !== 'restablecer_contrasena') {
    throw new AdminError('datos_invalidos');
  }
  const id = string(body.id);
  if (!uuid.test(id)) throw new AdminError('datos_invalidos');
  const student = await users.getStudent(id);
  if (!student) throw new AdminError('no_autorizado');

  if (body.accion === 'dar_de_baja') {
    await users.disableProfile(actor, id);
    await users.banAuth(id);
    return { id };
  }

  if (!student.activo) throw new AdminError('no_autorizado');
  if (body.accion === 'restablecer_contrasena') {
    const password = string(body.contrasena_nueva);
    if (password.length < 8) throw new AdminError('datos_invalidos');
    await users.resetAuthPassword(id, password);
    return { id };
  }

  const fields = fieldsFrom(body);
  const requestId = requestIdFrom(body);
  return applyRequest(users, {
    ...fields, solicitud_id: requestId, actor_id: actor, estudiante_id: id, accion: 'editar',
  }, async () => {
    await users.editAuth(id, fields.correo, requestId);
    return id;
  });
}

export function createAdminUsersHandler(users: AdminUsers) {
  return async (request: Request): Promise<Response> => {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return new Response(null, { status: 405, headers: cors });

    try {
      const token = /^Bearer ([^\s]+)$/i.exec(request.headers.get('Authorization') ?? '')?.[1];
      const actor = token ? await users.authorize(token) : null;
      if (!actor) throw new AdminError('no_autorizado');
      const body: unknown = await request.json().catch(() => null);
      if (!body || typeof body !== 'object' || Array.isArray(body)) throw new AdminError('datos_invalidos');
      const result = await execute(users, actor, body as Record<string, unknown>);
      return Response.json(result, { headers: cors });
    } catch (error) {
      const code = error instanceof AdminError ? error.code : 'desconocido';
      return Response.json({ code }, { status: status[code], headers: cors });
    }
  };
}
