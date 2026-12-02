import { Navigate } from 'react-router-dom';
import { useAuth } from '../authContext';
import { homePathFor } from '../homePath';
import { AuthLoading } from './AuthLoading';

/** `/`: sin sesión → `/ingresar`; administrador → `/tablero`; estudiante → `/mis-tareas` (spec 01 §1). */
export function HomeRedirect() {
  const { status, profile } = useAuth();
  if (status === 'loading') return <AuthLoading />;
  if (profile === null) return <Navigate to="/ingresar" replace />;
  return <Navigate to={homePathFor(profile.role)} replace />;
}
