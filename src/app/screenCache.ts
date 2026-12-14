import { createContext, useContext } from 'react';
import type { Task } from '../domain/task/Task';
import type { UserProfile } from '../domain/user/User';

/**
 * Caché de pantallas en memoria (spec 12): lo último que cargó cada lista (Mis tareas, Tablero,
 * Estudiantes). Al volver a una pantalla ya vista se pinta al instante con esto, mientras el hook
 * pide datos frescos por detrás (stale-while-revalidate). Así no se ven esqueletos cada vez y
 * `ScrollRestoration` puede devolver el scroll, porque la lista ya tiene su alto.
 *
 * Vive en el marco de la sesión (AppShell): al salir se desmonta y se pierde, así que nunca se
 * muestran datos de otra cuenta. No se guarda en el navegador.
 *
 * Toda escritura de la app (guardar, confirmar, archivar, crear, editar, reabrir, dar de baja)
 * llama a `clear()` al terminar: una tarea archivada o una lista de responsables vieja no puede
 * volver a pintarse desde aquí (R17.2, R9, R24.2). La generación evita que una lectura que salió
 * antes de la escritura y llega después vuelva a guardar los datos viejos.
 */
export interface ScreenCacheEntries {
  'my-tasks': Task[];
  board: Task[];
  students: { students: UserProfile[]; taskCounts: ReadonlyMap<string, number> };
}

export type ScreenCacheKey = keyof ScreenCacheEntries;

export interface ScreenCache {
  get<K extends ScreenCacheKey>(key: K): ScreenCacheEntries[K] | undefined;
  /** Generación actual: se toma antes de pedir datos y se pasa a `set`. */
  generation(): number;
  /** Guarda solo si no hubo un `clear()` desde `since` (la lectura no quedó vieja). */
  set<K extends ScreenCacheKey>(key: K, value: ScreenCacheEntries[K], since: number): void;
  /** Olvida todo; la próxima visita a cada lista carga de cero. */
  clear(): void;
}

export function createScreenCache(): ScreenCache {
  const entries = new Map<ScreenCacheKey, ScreenCacheEntries[ScreenCacheKey]>();
  let current = 0;
  return {
    // El Map guarda la unión; cada clave solo se escribe con su tipo por la firma de `set`.
    get: <K extends ScreenCacheKey>(key: K) => entries.get(key) as ScreenCacheEntries[K] | undefined,
    generation: () => current,
    set: (key, value, since) => {
      if (since === current) entries.set(key, value);
    },
    clear: () => {
      current += 1;
      entries.clear();
    },
  };
}

/** Sin marco (pantallas probadas sueltas): no guarda nada y todo carga como antes. */
const NO_CACHE: ScreenCache = {
  get: () => undefined,
  generation: () => 0,
  set: () => {},
  clear: () => {},
};

export const ScreenCacheContext = createContext<ScreenCache>(NO_CACHE);

export function useScreenCache(): ScreenCache {
  return useContext(ScreenCacheContext);
}
