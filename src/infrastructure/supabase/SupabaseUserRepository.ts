import { FunctionsFetchError, FunctionsHttpError, FunctionsRelayError, type SupabaseClient } from '@supabase/supabase-js';
import { AppError } from '../../application/errors';
import type { UserRepository } from '../../application/ports';
import type { UserProfile } from '../../domain';
import { getCurrentSession } from '../../services/authService';
import { postgrestError } from './postgrestError';
import { pagedRows } from './pagedRows';

interface ProfileRow {
  id: string;
  nombre: string;
  correo: string;
  telefono: string;
  perfil: 'administrador' | 'estudiante';
  activo: boolean;
}

const profileColumns = 'id,nombre,correo,telefono,perfil,activo';

function toProfile(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    name: row.nombre,
    email: row.correo,
    phone: row.telefono,
    role: row.perfil === 'administrador' ? 'admin' : 'student',
    active: row.activo,
  };
}

async function functionError(error: unknown): Promise<AppError> {
  const cause = { cause: error };
  if (error instanceof FunctionsFetchError || error instanceof FunctionsRelayError) {
    return new AppError('red', undefined, cause);
  }
  if (error instanceof FunctionsHttpError) {
    const response: Response = error.context;
    const body: { code?: unknown } | null = await response.json().catch(() => null);
    if (body?.code === 'correo_repetido' || body?.code === 'no_autorizado' || body?.code === 'red') {
      return new AppError(body.code, undefined, cause);
    }
    if (response.status === 401) return new AppError('sesion_vencida', undefined, cause);
  }
  return new AppError('desconocido', undefined, cause);
}

export function createSupabaseUserRepository(client: SupabaseClient): UserRepository {
  async function manage(body: Record<string, string>): Promise<string> {
    const { data, error } = await client.functions.invoke<{ id: string }>('admin-usuarios', { body });
    if (error) throw await functionError(error);
    if (typeof data?.id !== 'string') throw new AppError('desconocido');
    return data.id;
  }

  return {
    async getCurrentProfile() {
      const session = await getCurrentSession();
      if (!session) return null;
      const { data, error, status } = await client.from('perfiles').select(profileColumns)
        .eq('id', session.user.id).maybeSingle().overrideTypes<ProfileRow | null, { merge: false }>();
      if (error) throw postgrestError(error, status);
      return data ? toProfile(data) : null;
    },
    async listStudents({ activeOnly }) {
      const data = await pagedRows<ProfileRow>((after, limit) => {
        let query = client.from('perfiles').select(profileColumns).eq('perfil', 'estudiante');
        if (activeOnly) query = query.eq('activo', true);
        if (after) query = query.gt('id', after);
        return query.order('id').limit(limit).returns<ProfileRow[]>();
      });
      return data.map(toProfile);
    },
    createStudent({ name, email, phone, initialPassword }, requestId = crypto.randomUUID()) {
      return manage({ accion: 'crear', solicitud_id: requestId, nombre: name, correo: email, telefono: phone, contrasena_inicial: initialPassword });
    },
    async updateStudent(id, { name, email, phone }, requestId = crypto.randomUUID()) {
      await manage({ accion: 'editar', solicitud_id: requestId, id, nombre: name, correo: email, telefono: phone });
    },
    async disableStudent(id) {
      await manage({ accion: 'dar_de_baja', id });
    },
    async resetStudentPassword(id, password) {
      await manage({ accion: 'restablecer_contrasena', id, contrasena_nueva: password });
    },
  };
}
