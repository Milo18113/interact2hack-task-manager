import { getSupabase } from '../../lib/supabase';
import { supabaseAuthService } from './SupabaseAuthService';
import { createSupabaseTaskRepository } from './SupabaseTaskRepository';
import { createSupabaseUserRepository } from './SupabaseUserRepository';

export function createSupabaseServices() {
  const client = getSupabase();
  return {
    auth: supabaseAuthService,
    users: createSupabaseUserRepository(client),
    tasks: createSupabaseTaskRepository(client),
    notices: null,
  };
}
