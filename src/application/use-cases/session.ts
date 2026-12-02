import { isAppError } from '../errors';
import type { Role } from '../../domain/user/User';

interface SessionDependencies {
  getCurrentSession(): Promise<{ user: { id: string } } | null>;
  getActiveRole(userId: string): Promise<Role>;
  closeSession(): Promise<void>;
}

export async function loadSessionRole(auth: SessionDependencies): Promise<Role | null> {
  try {
    const session = await auth.getCurrentSession();
    return session ? await auth.getActiveRole(session.user.id) : null;
  } catch (error) {
    if (!isAppError(error)) throw error;
    if (error.code === 'sesion_vencida') return null;
    if (error.code !== 'cuenta_deshabilitada' && error.code !== 'no_autorizado') throw error;
    await auth.closeSession();
    return null;
  }
}
