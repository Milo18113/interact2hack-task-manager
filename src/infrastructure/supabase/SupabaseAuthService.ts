import type { Session as SupabaseSession, SupabaseClient } from '@supabase/supabase-js';
import { AppError, isAppError } from '../../application/errors';
import type { AuthService, Session } from '../../application/ports';
import { getSupabase } from '../../lib/supabase';
import { closeSession, getCurrentSession, mapAuthError, startSession } from '../../services/authService';

const disabledListeners = new Set<Parameters<AuthService['onSessionChange']>[0]>();
let disablingSession: Promise<void> | undefined;
let recoverySession: SupabaseSession | undefined;

export function trackRecoverySession(client: SupabaseClient): void {
  // Subscribe before React mounts so an email callback cannot finish before the listener exists.
  client.auth.onAuthStateChange((event, session) => {
    if (event === 'INITIAL_SESSION') return;
    if (event === 'PASSWORD_RECOVERY') recoverySession = session ?? undefined;
    else if (event === 'TOKEN_REFRESHED' && recoverySession && session?.user.id === recoverySession.user.id) {
      recoverySession = session;
    } else if (session?.access_token !== recoverySession?.access_token) recoverySession = undefined;
  });
}

function toSession(session: SupabaseSession): Session {
  return {
    userId: session.user.id,
    email: session.user.email ?? '',
    isRecovery: session.access_token === recoverySession?.access_token,
  };
}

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
      const current = session ? toSession(session) : null;
      // El consumidor vuelve a consultar Supabase, fuera del lock del callback de Auth.
      setTimeout(() => {
        if (active) listener(current);
      }, 0);
    });
    return () => {
      active = false;
      disabledListeners.delete(listener);
      data.subscription.unsubscribe();
    };
  },
  async requestPasswordReset(email, redirectTo) {
    const client = getSupabase();
    const correo = email.trim();
    // Sin consulta previa del correo (DT-20): decir si una cuenta existe deja armar la lista del
    // staff. La pantalla responde igual exista o no; a una cuenta deshabilitada el enlace no le
    // sirve, porque al entrar se cierra su sesión (R24.1).
    const { error } = await client.auth.resetPasswordForEmail(correo, { redirectTo });
    if (error?.code === 'over_request_rate_limit') {
      throw new AppError('limite_solicitudes_recuperacion', undefined, { cause: error });
    }
    // Un límite de correo o un 429 sin código puede revelar si la cuenta existe.
    if (error?.code === 'user_not_found' || error?.code === 'over_email_send_rate_limit' || error?.status === 429) return;
    if (error) throw mapAuthError(error);
  },
  async updatePassword(password, options) {
    if (options?.recovery && !(await this.currentSession())?.isRecovery) {
      throw new AppError('sesion_vencida');
    }
    const { error } = await getSupabase().auth.updateUser({ password });
    if (error) throw mapAuthError(error);
    recoverySession = undefined;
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
