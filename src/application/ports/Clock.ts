/**
 * Hora actual como port: el domain nunca llama a Date.now(), así los tests fijan la hora
 * y prueban los bordes (30 vs 31 min, justo al vencer).
 */
export interface Clock {
  now(): Date;
}
