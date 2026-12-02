import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AppError } from '../application/errors';
import type { Session } from '../application/ports';
import type { UserProfile } from '../domain';
import { AuthContext } from './authContext';
import type { AuthContextValue, AuthState } from './authContext';
import { useServices } from './servicesContext';

const LOADING: AuthState = { status: 'loading', profile: null };
const SIGNED_OUT: AuthState = { status: 'signedOut', profile: null };

/**
 * Sesión y perfil de la app. El perfil se pide al port cada vez que cambia la sesión: así un
 * estudiante dado de baja pierde el acceso en cuanto el adapter lo marca inactivo (R24.1).
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const { auth, users } = useServices();
  const [state, setState] = useState<AuthState>(LOADING);
  // Si llegan dos cambios de sesión seguidos, solo el último puede escribir el estado.
  const latest = useRef(0);

  useEffect(() => {
    let active = true;

    // Cada petición reclama un número ANTES de esperar: si mientras tanto llega otro cambio de
    // sesión (p. ej. un login mientras se resuelve la sesión inicial), el resultado viejo se descarta.
    const claim = (): number => ++latest.current;

    const apply = async (session: Session | null, ticket: number): Promise<void> => {
      if (session === null) {
        setState(SIGNED_OUT);
        return;
      }
      try {
        const profile = await users.getCurrentProfile();
        if (!active || ticket !== latest.current) return;
        if (profile === null || !profile.active) {
          await auth.signOut(); // avisa a los oyentes, que dejan el estado en «sin sesión»
          return;
        }
        setState({ status: 'signedIn', profile });
      } catch {
        if (active && ticket === latest.current) setState(SIGNED_OUT);
      }
    };

    const unsubscribe = auth.onSessionChange((session) => void apply(session, claim()));
    void (async () => {
      const ticket = claim();
      try {
        const session = await auth.currentSession();
        if (!active || ticket !== latest.current) return;
        await apply(session, ticket);
      } catch {
        if (active && ticket === latest.current) setState(SIGNED_OUT);
      }
    })();

    return () => {
      active = false;
      unsubscribe();
    };
  }, [auth, users]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<UserProfile> => {
      await auth.signIn(email, password);
      const profile = await users.getCurrentProfile();
      if (profile === null || !profile.active) {
        await auth.signOut();
        throw new AppError('cuenta_deshabilitada');
      }
      setState({ status: 'signedIn', profile });
      return profile;
    },
    [auth, users],
  );

  const signOut = useCallback(async (): Promise<void> => {
    await auth.signOut();
    setState(SIGNED_OUT);
  }, [auth]);

  const value = useMemo<AuthContextValue>(
    () => ({ status: state.status, profile: state.profile, signIn, signOut }),
    [state, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
