export const MAX_TASK_DESCRIPTION_LENGTH = 500;

/** Cuenta puntos de código, como la restricción de longitud en PostgreSQL. */
export function taskDescriptionLength(value: string): number {
  return Array.from(value).length;
}
