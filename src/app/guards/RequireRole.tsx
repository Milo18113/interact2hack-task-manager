import { Navigate, Outlet } from 'react-router-dom';
import type { Role } from '../../domain';
import { useAuth } from '../authContext';
import { homePathFor } from '../homePath';
import { AuthLoading } from './AuthLoading';

/**
 * Guard por perfil (R1.2, AC-E1-05/06): una ruta de otro perfil redirige a la pantalla de inicio
 * de ese perfil, sin mensaje (spec 01 §1). Es un guard de comodidad: la barrera real es RLS.
 */
export function RequireRole({ role }: { role: Role }) {
  const { status, profile } = useAuth();
  if (status === 'loading') return <AuthLoading />;
  if (profile === null) return <Navigate to="/ingresar" replace />;
  if (profile.role !== role) return <Navigate to={homePathFor(profile.role)} replace />;
  return <Outlet />;
}
