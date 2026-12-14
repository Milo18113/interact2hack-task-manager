import { createContext, useContext } from 'react';

/**
 * Caché de pantallas en memoria (spec 12): lo último que cargó cada lista (Mis tareas, Tablero,
 * Estudiantes). Al volver a una pantalla ya vista se pinta al instante con esto, mientras el hook
 * pide datos frescos por detrás (stale-while-revalidate). Así no se ven esqueletos cada vez y
 * `ScrollRestoration` puede devolver el scroll, porque la lista ya tiene su alto.
 *
 * Vive en el marco de la sesión (AppShell): al salir se desmonta y se pierde, así que nunca se
 * muestran datos de otra cuenta. No se guarda en el navegador.
 */
export interface ScreenCache {
  get<T>(key: ScreenCacheKey): T | undefined;
  set<T>(key: ScreenCacheKey, value: T): void;
}

export type ScreenCacheKey = 'my-tasks' | 'board' | 'students';

export function createScreenCache(): ScreenCache {
  const entries = new Map<ScreenCacheKey, unknown>();
  return {
    get: <T>(key: ScreenCacheKey) => entries.get(key) as T | undefined,
    set: (key, value) => {
      entries.set(key, value);
    },
  };
}

/** Sin marco (pantallas probadas sueltas): no guarda nada y todo carga como antes. */
const NO_CACHE: ScreenCache = {
  get: () => undefined,
  set: () => {},
};

export const ScreenCacheContext = createContext<ScreenCache>(NO_CACHE);

export function useScreenCache(): ScreenCache {
  return useContext(ScreenCacheContext);
}
