import { Navigate, createBrowserRouter } from 'react-router-dom';
import { PlaceholderPage } from './pages/PlaceholderPage';

/**
 * Rutas de la spec 01 §1. Por ahora todas son provisionales y sin guards: los guards por
 * perfil llegan con E1 (plan §2.6), cuando exista el AuthService.
 */
export const router = createBrowserRouter([
  // Sin sesión todavía no hay a dónde redirigir por perfil; se resuelve con E1.
  { path: '/', element: <Navigate to="/mis-tareas" replace /> },
  { path: '/ingresar', element: <PlaceholderPage title="Ingresar" /> },
  { path: '/mis-tareas', element: <PlaceholderPage title="Mis tareas" /> },
  { path: '/tablero', element: <PlaceholderPage title="Tablero" /> },
  { path: '*', element: <PlaceholderPage title="No encontramos esta página" /> },
]);
