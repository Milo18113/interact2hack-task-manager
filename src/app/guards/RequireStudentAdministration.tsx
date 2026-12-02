import { Navigate, Outlet } from 'react-router-dom';
import { useServices } from '../servicesContext';

export function RequireStudentAdministration() {
  return useServices().dataSource === 'memory' ? <Outlet /> : <Navigate to="/tablero" replace />;
}
