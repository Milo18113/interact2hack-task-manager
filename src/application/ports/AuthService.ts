/**
 * Port de autenticación (E1; spec 00 §7). Contrato front ↔ back: lo implementa Juanda en
 * infrastructure/supabase. Todos los métodos lanzan AppError ante un fallo.
 */
export interface Session {
  userId: string;
  email: string;
  isRecovery?: boolean;
}

export interface AuthService {
  /** Inicia sesión con correo y contraseña (R4.2). Lanza `credenciales_invalidas` o `cuenta_deshabilitada`. */
  signIn(email: string, password: string): Promise<Session>;
  /** Cierra la sesión actual. */
  signOut(): Promise<void>;
  /** Sesión vigente, o null si no hay. */
  currentSession(): Promise<Session | null>;
  /** Avisa cada cambio de sesión (login, logout, expiración); devuelve la función para desuscribirse. */
  onSessionChange(listener: (session: Session | null, reason?: 'cuenta_deshabilitada') => void): () => void;
  /** Envía el correo de recuperación con enlace a `redirectTo` (R5.2). No revela si el correo existe. */
  requestPasswordReset(email: string, redirectTo: string): Promise<void>;
  /** Cambia la contraseña del usuario con sesión, también desde el enlace de recuperación (R5.1, R5.2). */
  updatePassword(newPassword: string, options?: { recovery: true }): Promise<void>;
  /** true si la contraseña actual es correcta; se pide antes de cambiarla (R5.1). */
  verifyPassword(email: string, password: string): Promise<boolean>;
}
