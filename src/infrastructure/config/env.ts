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

/**
 * Origen de los datos. `memory` (por defecto) corre todo en el navegador con datos de demo,
 * sin Supabase: sirve para desarrollar la UI y para el demo si el backend no está listo.
 * `supabase` usa los adapters reales de infrastructure/supabase (los hace Juanda).
 */
export type DataSource = 'memory' | 'supabase';

export function getDataSource(): DataSource {
  const value = read('VITE_DATA_SOURCE');
  if (value === undefined || value === 'memory') return 'memory';
  if (value === 'supabase') return 'supabase';
  throw new Error(`VITE_DATA_SOURCE debe ser «memory» o «supabase»; llegó «${value}».`);
}

/**
 * Zona horaria del evento sin exigir las variables de Supabase: el modo `memory` no las
 * necesita, y `loadConfig()` lanzaría sin ellas.
 */
export function getEventTimeZone(): string {
  return read('VITE_EVENT_TIMEZONE') ?? DEFAULT_EVENT_TIMEZONE;
}
