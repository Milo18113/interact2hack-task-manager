import type { SupabaseClient } from '@supabase/supabase-js';
import { AppError } from '../../application/errors';
import type { UserRepository } from '../../application/ports';
import type { UserProfile } from '../../domain';
import { getCurrentSession } from '../../services/authService';
import { postgrestError } from './postgrestError';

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

// La gestión remota se habilita cuando exista la Edge Function de E1.
async function unavailable(): Promise<never> {
  throw new AppError('no_autorizado');
}

export function createSupabaseUserRepository(client: SupabaseClient): UserRepository {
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
      let query = client.from('perfiles').select(profileColumns).eq('perfil', 'estudiante');
      if (activeOnly) query = query.eq('activo', true);
      const { data, error, status } = await query.order('nombre').returns<ProfileRow[]>();
      if (error) throw postgrestError(error, status);
      return data.map(toProfile);
    },
    createStudent: unavailable,
    updateStudent: unavailable,
    disableStudent: unavailable,
  };
}
