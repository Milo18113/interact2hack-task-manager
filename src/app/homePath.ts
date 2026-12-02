import type { Role } from '../domain';

/** Pantalla de inicio de cada perfil (spec 01 §1): administrador → tablero, estudiante → mis tareas. */
export function homePathFor(role: Role): string {
  return role === 'admin' ? '/tablero' : '/mis-tareas';
}
