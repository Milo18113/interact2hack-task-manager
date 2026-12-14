import { useLocation } from 'react-router-dom';

type RecoveryLink = 'missing' | 'present' | 'invalid';

export function isExpiredRecoveryCallback(search: string, hash: string): boolean {
  return [new URLSearchParams(search), new URLSearchParams(hash.slice(1))]
    .some((params) => params.get('error_code') === 'otp_expired');
}

/**
 * ¿La URL trae algo del enlace de recuperación? Cubre los dos adapters:
 * - memoria (demo): `?token=demo`;
 * - Supabase: el enlace del correo llega con `#access_token=…&type=recovery` o, con PKCE, `?code=…`.
 */
function readRecoveryLink(search: string, hash: string): RecoveryLink {
  const query = new URLSearchParams(search);
  const fragment = new URLSearchParams(hash.replace(/^#/, ''));
  if ([query, fragment].some((params) => params.has('error') || params.has('error_code'))) return 'invalid';
  if (query.has('token') || query.has('code')) return 'present';
  return fragment.has('access_token') || fragment.get('type') === 'recovery' ? 'present' : 'missing';
}

// El cliente de Supabase procesa el enlace al arrancar y limpia la URL antes de que esta pantalla
// pinte. Por eso se lee UNA vez al cargar el módulo, que ocurre antes de crear el cliente.
const INITIAL_RECOVERY_LINK = typeof window !== 'undefined' && window.location.pathname === '/restablecer'
  ? readRecoveryLink(window.location.search, window.location.hash)
  : 'missing';

/** Spec 01 §1: `/restablecer` solo sirve «desde el enlace del correo»; sin él, se vuelve a `/ingresar`. */
export function useRecoveryLink(): RecoveryLink {
  const { search, hash, key } = useLocation();
  const link = readRecoveryLink(search, hash);
  return link === 'missing' && key === 'default' ? INITIAL_RECOVERY_LINK : link;
}
