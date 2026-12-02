import { AppError } from '../../application/errors';
import type { Role } from '../../domain';
import type { DemoState, StoredUser } from './state';

/** Equivale a `auth.uid()` más las funciones `es_admin()` / `es_responsable()` de la spec 00 §5. */

export const normalizeEmail = (email: string): string => email.trim().toLowerCase();

export function findUserByEmail(state: DemoState, email: string): StoredUser | undefined {
  const wanted = normalizeEmail(email);
  return state.users.find((user) => normalizeEmail(user.email) === wanted);
}

/** Usuario con sesión. Sin sesión → `sesion_vencida`; dado de baja → `cuenta_deshabilitada` (R24.1). */
export function requireUser(state: DemoState): StoredUser {
  const user = state.users.find((candidate) => candidate.id === state.sessionUserId);
  if (!user) throw new AppError('sesion_vencida');
  if (!user.active) throw new AppError('cuenta_deshabilitada');
  return user;
}

/** Usuario con sesión y el perfil pedido; con otro perfil → `no_autorizado`. */
export function requireRole(state: DemoState, role: Role): StoredUser {
  const user = requireUser(state);
  if (user.role !== role) throw new AppError('no_autorizado');
  return user;
}

/** Contraseña mínima de R3.3 / R5. */
export const MIN_PASSWORD_LENGTH = 8;

let counter = 0;

/** Id nuevo; `randomUUID` solo existe en contextos seguros, de ahí el respaldo. */
export function newId(prefix: string): string {
  const uuid = globalThis.crypto?.randomUUID?.();
  counter += 1;
  return `${prefix}-${uuid ?? `${Date.now().toString(36)}${counter.toString(36)}`}`;
}
