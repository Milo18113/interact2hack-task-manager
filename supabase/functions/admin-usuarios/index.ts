import { createClient } from 'npm:@supabase/supabase-js@2.120.0';
import { AdminError, createAdminUsersHandler } from './handler.ts';

const url = Deno.env.get('SUPABASE_URL');
const secret = Deno.env.get('SUPABASE_SECRET_KEY') ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
if (!url || !secret) throw new Error('Missing Supabase server configuration');
const server = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });

function failure(error: { code?: string; status?: number; name?: string; message?: string }, status = error.status): never {
  if (['23505', 'email_exists', 'user_already_exists'].includes(error.code ?? '')) {
    throw new AdminError('correo_repetido');
  }
  if (error.message === 'no_autorizado') throw new AdminError('no_autorizado');
  if (error.message === 'datos_invalidos') throw new AdminError('datos_invalidos');
  const uncertain = status === 0 || (status !== undefined && status >= 500) || error.name === 'AuthRetryableFetchError';
  throw new AdminError(uncertain ? 'red' : 'desconocido');
}

Deno.serve(createAdminUsersHandler({
  async authorize(token) {
    const { data, error } = await server.auth.getUser(token);
    if (error) {
      if (error.status === 401 || error.status === 403 || error.status === 400) return null;
      failure(error);
    }
    const result = await server.from('perfiles').select('id')
      .eq('id', data.user.id).eq('perfil', 'administrador').eq('activo', true).maybeSingle();
    if (result.error) failure(result.error, result.status);
    return result.data?.id ?? null;
  },
  async getStudent(id) {
    const { data, error, status } = await server.from('perfiles').select('id,correo,activo')
      .eq('id', id).eq('perfil', 'estudiante').maybeSingle();
    if (error) failure(error, status);
    return data;
  },
  async prepare(request) {
    const { data, error, status } = await server.rpc('preparar_estudiante_admin', request);
    if (error) failure(error, status);
    return typeof data === 'string' ? data : null;
  },
  async createAuth(email, password, requestId) {
    const { data, error } = await server.auth.admin.createUser({
      email, password, email_confirm: true, app_metadata: { solicitud_estudiante_admin: requestId },
    });
    if (error) failure(error);
    return data.user.id;
  },
  async editAuth(id, email, requestId) {
    const { error } = await server.auth.admin.updateUserById(id, {
      email, email_confirm: true, app_metadata: { solicitud_estudiante_admin: requestId },
    });
    if (error) failure(error);
  },
  async banAuth(id) {
    const { error } = await server.auth.admin.updateUserById(id, { ban_duration: '876000h' });
    if (error) failure(error);
  },
  async resetAuthPassword(id, password) {
    const { error } = await server.auth.admin.updateUserById(id, { password });
    if (error) failure(error);
  },
  async disableProfile(actor, id) {
    const { error, status } = await server.rpc('desactivar_estudiante_admin', { actor_id: actor, estudiante_id: id });
    if (error?.message === 'no_autorizado') throw new AdminError('no_autorizado');
    if (error) failure(error, status);
  },
}));
