import { AppError } from '../../application/errors';
import type { AuthService, Clock, Session } from '../../application/ports';
import { MIN_PASSWORD_LENGTH, findUserByEmail } from './access';
import type { DemoStore } from './store';

/** El enlace de recuperación de demo dura una hora, igual que el de Supabase por defecto. */
const RECOVERY_TTL_MS = 60 * 60 * 1000;

/**
 * AuthService de demo. La sesión vive en el mismo JSON que los datos (como la sesión de
 * Supabase vive en localStorage), así que sobrevive a recargar la página.
 */
export class MemoryAuthService implements AuthService {
  private readonly listeners = new Set<(session: Session | null) => void>();

  constructor(
    private readonly store: DemoStore,
    private readonly clock: Clock,
  ) {}

  async signIn(email: string, password: string): Promise<Session> {
    const state = this.store.read();
    const user = findUserByEmail(state, email);
    // Mismo error para «correo inexistente» y «contraseña incorrecta»: no revela qué correos existen (AC-E1-03).
    if (!user || user.password !== password) throw new AppError('credenciales_invalidas');
    if (!user.active) throw new AppError('cuenta_deshabilitada');
    this.store.write((draft) => {
      draft.sessionUserId = user.id;
    });
    const session: Session = { userId: user.id, email: user.email };
    this.emit(session);
    return session;
  }

  async signOut(): Promise<void> {
    this.store.write((draft) => {
      draft.sessionUserId = null;
    });
    this.emit(null);
  }

  async currentSession(): Promise<Session | null> {
    const state = this.store.read();
    const user = state.users.find((candidate) => candidate.id === state.sessionUserId);
    if (!user) return null;
    if (!user.active) {
      // Dado de baja con la sesión abierta: la sesión deja de valer (R24.1, AC-E1-20).
      await this.signOut();
      return null;
    }
    return { userId: user.id, email: user.email };
  }

  onSessionChange(listener: (session: Session | null) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  async requestPasswordReset(email: string, redirectTo: string): Promise<void> {
    const user = findUserByEmail(this.store.read(), email);
    if (user && user.active) {
      this.store.write((draft) => {
        draft.recovery = {
          email: user.email,
          expiresAt: new Date(this.clock.now().getTime() + RECOVERY_TTL_MS).toISOString(),
        };
      });
      // En demo no sale ningún correo: el enlace se imprime en consola. Con `?token=demo` la
      // pantalla /restablecer sabe que viene del enlace. Siempre resuelve igual exista o no el
      // correo (R5.2, AC-E1-17).
      console.info(`[demo] Enlace de recuperación (simulado): ${redirectTo}?token=demo`);
    }
  }

  async updatePassword(newPassword: string): Promise<void> {
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      throw new AppError('desconocido', 'La contraseña necesita al menos 8 caracteres.');
    }
    const now = this.clock.now();
    const signedInNow = this.store.write((draft) => {
      let target = draft.users.find((user) => user.id === draft.sessionUserId);
      let startedSession = false;
      if (!target && draft.recovery !== null && new Date(draft.recovery.expiresAt) > now) {
        const email = draft.recovery.email;
        target = findUserByEmail(draft, email);
        // Como en Supabase, quien restablece con el enlace queda con sesión iniciada.
        if (target) {
          draft.sessionUserId = target.id;
          startedSession = true;
        }
      }
      if (!target) throw new AppError('sesion_vencida');
      target.password = newPassword;
      draft.recovery = null;
      return startedSession ? { userId: target.id, email: target.email } : null;
    });
    if (signedInNow) this.emit(signedInNow);
  }

  async verifyPassword(email: string, password: string): Promise<boolean> {
    const user = findUserByEmail(this.store.read(), email);
    return user !== undefined && user.active && user.password === password;
  }

  private emit(session: Session | null): void {
    for (const listener of this.listeners) listener(session);
  }
}
