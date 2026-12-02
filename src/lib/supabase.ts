import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import { loadConfig } from '../infrastructure/config/env';

/**
 * Cliente único de Supabase (patrón Singleton): una sola conexión y una sola sesión de Auth
 * para toda la app. Se crea perezosamente para que las pantallas y los tests que no tocan
 * Supabase no necesiten las variables de entorno.
 * Usa la publishable key: es pública y la protege RLS. La secret key nunca llega aquí.
 */
let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (client === null) {
    const { supabaseUrl, supabasePublishableKey } = loadConfig();
    client = createClient(supabaseUrl, supabasePublishableKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    });
  }
  return client;
}
