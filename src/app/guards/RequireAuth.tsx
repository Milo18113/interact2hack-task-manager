import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../authContext';
import { AuthLoading } from './AuthLoading';

/** Guard de sesión (spec 01 §1): sin sesión se va a `/ingresar`. Ruta de diseño: pinta `<Outlet />`. */
export function RequireAuth() {
  const { status } = useAuth();
  if (status === 'loading') return <AuthLoading />;
  if (status === 'signedOut') return <Navigate to="/ingresar" replace />;
  return <Outlet />;
}
