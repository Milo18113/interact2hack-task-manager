import { DEFAULT_EVENT_TIMEZONE } from '../../domain';

/**
 * Configuración leída de las variables de entorno (.env, ver .env.example).
 * Falla con un mensaje claro en vez de dejar que Supabase explote más adelante con un
 * error difícil de rastrear.
 */
export interface AppConfig {
  supabaseUrl: string;
  supabasePublishableKey: string;
  eventTimeZone: string;
}

export class MissingEnvError extends Error {
  constructor(missing: string[]) {
    super(
      `Faltan variables de entorno: ${missing.join(', ')}. ` +
        'Copia .env.example a .env y complétalas (ver README).',
    );
    this.name = 'MissingEnvError';
  }
}

function read(name: string): string | undefined {
  const value: unknown = import.meta.env[name];
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined;
}

export function loadConfig(): AppConfig {
  const supabaseUrl = read('VITE_SUPABASE_URL');
  const supabasePublishableKey = read('VITE_SUPABASE_PUBLISHABLE_KEY');
  const missing = [
    supabaseUrl ? null : 'VITE_SUPABASE_URL',
    supabasePublishableKey ? null : 'VITE_SUPABASE_PUBLISHABLE_KEY',
  ].filter((name): name is string => name !== null);
  if (missing.length > 0 || !supabaseUrl || !supabasePublishableKey) {
    throw new MissingEnvError(missing);
  }
  return {
    supabaseUrl,
    supabasePublishableKey,
    eventTimeZone: read('VITE_EVENT_TIMEZONE') ?? DEFAULT_EVENT_TIMEZONE,
  };
}
