import type { Session as SupabaseSession } from '@supabase/supabase-js';
import { AppError, isAppError } from '../../application/errors';
import type { AuthService, Session } from '../../application/ports';
import { getSupabase } from '../../lib/supabase';
import { closeSession, getCurrentSession, mapAuthError, startSession } from '../../services/authService';

function toSession(session: SupabaseSession): Session {
  return { userId: session.user.id, email: session.user.email ?? '' };
}

const disabledListeners = new Set<Parameters<AuthService['onSessionChange']>[0]>();
let disablingSession: Promise<void> | undefined;

export function closeDisabledSession(): Promise<void> {
  disablingSession ??= (async () => {
    for (const listener of disabledListeners) listener(null, 'cuenta_deshabilitada');
    // RLS ya niega las operaciones, incluso si Auth no responde al cierre.
    await closeSession().catch(() => undefined);
  })().finally(() => { disablingSession = undefined; });
  return disablingSession;
}

export const supabaseAuthService: AuthService = {
  async signIn(email, password) {
    await startSession(email, password);
    const session = await this.currentSession();
    if (!session) throw new AppError('sesion_vencida');
    return session;
  },
  signOut: closeSession,
  async currentSession() {
    const session = await getCurrentSession();
    return session ? toSession(session) : null;
  },
  onSessionChange(listener) {
    disabledListeners.add(listener);
    let active = true;
    const { data } = getSupabase().auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION') return;
      // El consumidor vuelve a consultar Supabase, fuera del lock del callback de Auth.
      setTimeout(() => {
        if (active) listener(session ? toSession(session) : null);
      }, 0);
    });
    return () => {
      active = false;
      disabledListeners.delete(listener);
      data.subscription.unsubscribe();
    };
  },
  async requestPasswordReset(email, redirectTo) {
    const { error } = await getSupabase().auth.resetPasswordForEmail(email.trim(), { redirectTo });
    if (error && error.code !== 'user_not_found') throw mapAuthError(error);
  },
  async updatePassword(password) {
    const { error } = await getSupabase().auth.updateUser({ password });
    if (error) throw mapAuthError(error);
  },
  async verifyPassword(email, password) {
    const session = await this.currentSession();
    if (!session || session.email.toLowerCase() !== email.trim().toLowerCase()) return false;
    try {
      await startSession(email, password);
      return true;
    } catch (error) {
      if (isAppError(error) && error.code === 'credenciales_invalidas') return false;
      throw error;
    }
  },
};
