import { AppError } from '../application/errors';
import type { Role } from '../domain/user/User';
import { getSupabase } from '../lib/supabase';

export async function getActiveRole(userId: string): Promise<Role> {
  const { data, error } = await getSupabase()
    .from('perfiles')
    .select('perfil, activo')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw new AppError('desconocido', undefined, { cause: error });
  if (!data) throw new AppError('no_autorizado');
  if (!data.activo) throw new AppError('cuenta_deshabilitada');
  if (data.perfil === 'administrador') return 'admin';
  if (data.perfil === 'estudiante') return 'student';
  throw new AppError('no_autorizado');
}
