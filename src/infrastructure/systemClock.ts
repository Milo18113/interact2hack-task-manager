import type { Clock } from '../application/ports';

/** Adapter del port Clock con la hora del sistema. Es el único lugar que llama a `new Date()` para «ahora». */
export const systemClock: Clock = {
  now: () => new Date(),
};
