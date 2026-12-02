import { useLocation } from 'react-router-dom';

/**
 * ¿La URL trae algo del enlace de recuperación? Cubre los dos adapters:
 * - memoria (demo): `?token=demo`;
 * - Supabase: el enlace del correo llega con `#access_token=…&type=recovery` o, con PKCE, `?code=…`.
 */
function hasRecoveryMarker(search: string, hash: string): boolean {
  const query = new URLSearchParams(search);
  if (query.has('token') || query.has('code')) return true;
  const fragment = new URLSearchParams(hash.replace(/^#/, ''));
  return fragment.has('access_token') || fragment.get('type') === 'recovery';
}

// El cliente de Supabase procesa el enlace al arrancar y limpia la URL antes de que esta pantalla
// pinte. Por eso se lee UNA vez al cargar el módulo, que ocurre antes de crear el cliente.
const ARRIVED_WITH_RECOVERY_LINK =
  typeof window !== 'undefined' &&
  window.location.pathname === '/restablecer' &&
  hasRecoveryMarker(window.location.search, window.location.hash);

/** Spec 01 §1: `/restablecer` solo sirve «desde el enlace del correo»; sin él, se vuelve a `/ingresar`. */
export function useRecoveryLink(): boolean {
  const { search, hash } = useLocation();
  return ARRIVED_WITH_RECOVERY_LINK || hasRecoveryMarker(search, hash);
}
