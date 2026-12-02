import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../authContext';
import { homePathFor } from '../homePath';
import { AuthLoading } from './AuthLoading';

/** `/ingresar`: con sesión redirige como `/` (spec 01 §1). Ruta de diseño: pinta `<Outlet />`. */
export function RedirectIfSignedIn() {
  const { status, profile } = useAuth();
  if (status === 'loading') return <AuthLoading />;
  if (profile !== null) return <Navigate to={homePathFor(profile.role)} replace />;
  return <Outlet />;
}
