import { createBrowserRouter } from 'react-router-dom';
import { loginAction, sessionLoader } from './authRoutes';
import { AuthRouteError } from './pages/AuthRouteError';
import { LoginPage } from './pages/LoginPage';
import { PlaceholderPage } from './pages/PlaceholderPage';

export const router = createBrowserRouter([
  { path: '/', loader: sessionLoader('home'), errorElement: <AuthRouteError /> },
  {
    path: '/ingresar',
    loader: sessionLoader('login'),
    action: loginAction,
    element: <LoginPage />,
    errorElement: <AuthRouteError />,
  },
  {
    path: '/mis-tareas',
    loader: sessionLoader('student'),
    element: <PlaceholderPage title="Mis tareas" />,
    errorElement: <AuthRouteError />,
  },
  {
    path: '/tablero',
    loader: sessionLoader('admin'),
    element: <PlaceholderPage title="Tablero" />,
    errorElement: <AuthRouteError />,
  },
  { path: '*', element: <PlaceholderPage title="No encontramos esta página" /> },
]);
