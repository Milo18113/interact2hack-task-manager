import { useEffect, useState } from 'react';
import { useServices } from '../../../app/servicesContext';

/** Cada cuánto se recalcula el estado por hora (E3: «al menos cada 30 s», DESIGN.md §7.8). */
export const TICK_MS = 30_000;

/**
 * La hora actual del Clock, refrescada cada `intervalMs`. Las pantallas recalculan estado,
 * «Próxima: n min» y la Señal con ella, así una tarea que vence con la app abierta cambia sola de
 * grupo (AC-E3-08). La hora sale del port, nunca de `new Date()` (spec 00 §1).
 */
export function useNow(intervalMs: number = TICK_MS): Date {
  const { clock } = useServices();
  const [now, setNow] = useState(() => clock.now());
  useEffect(() => {
    const id = setInterval(() => setNow(clock.now()), intervalMs);
    return () => clearInterval(id);
  }, [clock, intervalMs]);
  return now;
}
