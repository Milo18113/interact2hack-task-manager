import type { Clock } from '../../application/ports';
import { buildSeed } from './seed';
import { STATE_VERSION } from './state';
import type { DemoState } from './state';

/** Lo mínimo de `Storage` que usa el adapter; permite probarlo sin navegador. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const STORAGE_KEY = 'interact2hack.demo';

/**
 * Pasado este tiempo el estado se vuelve a sembrar: las fechas del seed son relativas al momento
 * de sembrar y, al día siguiente, todas las tareas estarían vencidas. 12 h cubre una jornada de
 * demo y ensayo; si se necesita otra cosa, cambiar solo este valor.
 */
export const DEMO_TTL_MS = 12 * 60 * 60 * 1000;

/** Almacén en memoria de proceso: respaldo cuando no hay localStorage (tests, modo privado). */
export function createMemoryStorage(): StorageLike {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

/** localStorage si existe y deja escribir; si no, un almacén en memoria. */
export function defaultStorage(): StorageLike {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const probe = `${STORAGE_KEY}.probe`;
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
      return window.localStorage;
    }
  } catch {
    // Safari en modo privado u otro bloqueo de almacenamiento: seguimos con memoria.
  }
  return createMemoryStorage();
}

/** Quita el estado guardado: la próxima lectura vuelve a sembrar los datos de demo. */
export function resetDemoData(storage: StorageLike = defaultStorage()): void {
  storage.removeItem(STORAGE_KEY);
}

function isUsable(value: unknown, now: Date): value is DemoState {
  if (typeof value !== 'object' || value === null) return false;
  const state = value as Partial<DemoState>;
  if (state.version !== STATE_VERSION) return false;
  if (!Array.isArray(state.users) || !Array.isArray(state.tasks) || !Array.isArray(state.notices)) {
    return false;
  }
  const seededAt = typeof state.seededAt === 'string' ? Date.parse(state.seededAt) : Number.NaN;
  if (Number.isNaN(seededAt)) return false;
  return now.getTime() - seededAt <= DEMO_TTL_MS;
}

/**
 * Base de datos de demo sobre localStorage. No guarda estado en la instancia: cada lectura y cada
 * escritura parte del JSON guardado. Así varias pestañas ven lo mismo y un mutador que lanza un
 * error no deja la base a medias (nada se guarda hasta que termina).
 */
export class DemoStore {
  constructor(
    private readonly storage: StorageLike,
    private readonly clock: Clock,
    private readonly timeZone: string,
  ) {}

  /** Copia fresca del estado; mutarla no persiste nada (para eso, `write`). */
  read(): DemoState {
    const now = this.clock.now();
    const raw = this.storage.getItem(STORAGE_KEY);
    if (raw !== null) {
      try {
        const parsed: unknown = JSON.parse(raw);
        if (isUsable(parsed, now)) return parsed;
      } catch {
        // JSON corrupto: se resiembra abajo.
      }
    }
    return this.reseed(now);
  }

  /** Aplica el mutador sobre una copia fresca y guarda el resultado solo si no lanzó. */
  write<T>(mutator: (state: DemoState) => T): T {
    const state = this.read();
    const result = mutator(state);
    this.storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return result;
  }

  reset(): void {
    this.reseed(this.clock.now());
  }

  private reseed(now: Date): DemoState {
    const state = buildSeed(now, this.timeZone);
    this.storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return state;
  }
}
