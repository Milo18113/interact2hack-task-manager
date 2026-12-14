import { createContext, useContext } from 'react';
import type { UserProfile } from '../domain';

export type AuthState =
  | { status: 'loading'; profile: null }
  | { status: 'signedOut'; profile: null; reason?: 'cuenta_deshabilitada' }
  | { status: 'signedIn'; profile: UserProfile; isRecovery?: boolean };

export interface AuthContextValue {
  status: AuthState['status'];
  /** Perfil del usuario con sesión; null mientras carga o sin sesión. */
  profile: UserProfile | null;
  isRecovery?: boolean;
  reason?: 'cuenta_deshabilitada';
  /**
   * Inicia sesión y devuelve el perfil (para redirigir por perfil). Lanza AppError:
   * `credenciales_invalidas` o `cuenta_deshabilitada` (R24.1).
   */
  signIn(email: string, password: string): Promise<UserProfile>;
  signOut(): Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (value === null) throw new Error('useAuth() debe usarse dentro de <AuthProvider>.');
  return value;
}
