import type { AuthService, Clock, NoticeRepository, TaskRepository, UserRepository } from '../../application/ports';
import { getEventTimeZone } from '../config/env';
import { systemClock } from '../systemClock';
import { MemoryAuthService } from './MemoryAuthService';
import { MemoryNoticeRepository } from './MemoryNoticeRepository';
import { MemoryPlaceRepository } from './MemoryPlaceRepository';
import type { PlaceRepository } from '../../application/ports';
import { MemoryTaskRepository } from './MemoryTaskRepository';
import { MemoryUserRepository } from './MemoryUserRepository';
import { DemoStore, defaultStorage } from './store';
import type { StorageLike } from './store';

export interface MemoryServicesOptions {
  clock?: Clock;
  /** Por defecto localStorage; los tests pasan un almacén propio. */
  storage?: StorageLike;
  timeZone?: string;
}

export interface MemoryServices {
  auth: AuthService;
  users: UserRepository;
  tasks: TaskRepository;
  notices: NoticeRepository;
  places: PlaceRepository;
  /** Vuelve a sembrar los datos de demo (cierra la sesión). */
  resetDemoData(): void;
}

/**
 * Los adapters comparten un solo `DemoStore`: así una sesión iniciada con `auth` es la que
 * ven `tasks`, `users`, `notices` y `places`, como el JWT compartido en Supabase.
 */
export function createMemoryServices(options: MemoryServicesOptions = {}): MemoryServices {
  const clock = options.clock ?? systemClock;
  const store = new DemoStore(options.storage ?? defaultStorage(), clock, options.timeZone ?? getEventTimeZone());
  return {
    auth: new MemoryAuthService(store, clock),
    users: new MemoryUserRepository(store),
    tasks: new MemoryTaskRepository(store, clock),
    notices: new MemoryNoticeRepository(store, clock),
    places: new MemoryPlaceRepository(store),
    resetDemoData: () => store.reset(),
  };
}
