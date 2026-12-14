import { getSupabase } from '../../lib/supabase';
import { AppError, isAppError } from '../../application/errors';
import { closeDisabledSession, supabaseAuthService, trackRecoverySession } from './SupabaseAuthService';
import { createSupabaseTaskRepository } from './SupabaseTaskRepository';
import { createSupabaseNoticeRepository } from './SupabaseNoticeRepository';
import { createSupabasePlaceRepository } from './SupabasePlaceRepository';
import { createSupabaseUserRepository } from './SupabaseUserRepository';

export function createSupabaseServices() {
  const client = getSupabase();
  trackRecoverySession(client);
  const users = createSupabaseUserRepository(client);
  return {
    auth: supabaseAuthService,
    users,
    places: createSupabasePlaceRepository(client),
    tasks: createSupabaseTaskRepository(client, async () => {
      try {
        const profile = await users.getCurrentProfile();
        if (!profile) throw new AppError('sesion_vencida');
        if (!profile.active) throw new AppError('cuenta_deshabilitada');
      } catch (error) {
        if (isAppError(error) && error.code === 'cuenta_deshabilitada') await closeDisabledSession();
        throw error;
      }
    }),
    notices: createSupabaseNoticeRepository(client),
  };
}
