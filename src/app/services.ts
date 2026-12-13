import type { AuthService, Clock, NoticeRepository, PlaceRepository, TaskRepository, UserRepository } from '../application/ports';
import { getDataSource, getEventTimeZone } from '../infrastructure/config/env';
import type { DataSource } from '../infrastructure/config/env';
import { createMemoryServices } from '../infrastructure/memory';
import { createSupabaseServices } from '../infrastructure/supabase/createSupabaseServices';
import { systemClock } from '../infrastructure/systemClock';

/**
 * Composition root: el único lugar que decide qué adapters usa la app. Los componentes nunca
 * importan un adapter; piden `useServices()` y reciben los ports (spec 00 §1).
 */
export interface Services {
  dataSource: DataSource;
  auth: AuthService;
  users: UserRepository;
  tasks: TaskRepository;
  notices: NoticeRepository | null;
  places: PlaceRepository;
  clock: Clock;
  /** Zona horaria del evento para la fecha en palabras (spec 00 §2.1). */
  timeZone: string;
}

/** `?reset-demo` en la URL vuelve a sembrar los datos de demo y limpia el parámetro. */
const RESET_PARAM = 'reset-demo';

function consumeResetParam(): boolean {
  if (typeof window === 'undefined') return false;
  const url = new URL(window.location.href);
  if (!url.searchParams.has(RESET_PARAM)) return false;
  url.searchParams.delete(RESET_PARAM);
  window.history.replaceState(window.history.state, '', url);
  return true;
}

export function createServices(): Services {
  const dataSource = getDataSource();
  const timeZone = getEventTimeZone();

  if (dataSource === 'supabase') {
    return { dataSource, clock: systemClock, timeZone, ...createSupabaseServices() };
  }

  const memory = createMemoryServices({ clock: systemClock, timeZone });
  if (consumeResetParam()) memory.resetDemoData();
  return {
    dataSource,
    clock: systemClock,
    timeZone,
    auth: memory.auth,
    users: memory.users,
    tasks: memory.tasks,
    notices: memory.notices,
    places: memory.places,
  };
}

let cached: Services | null = null;

/** Una sola instancia por carga de página (React StrictMode monta dos veces en desarrollo). */
export function getAppServices(): Services {
  cached ??= createServices();
  return cached;
}
