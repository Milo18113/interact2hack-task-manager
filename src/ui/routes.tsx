import { createBrowserRouter, useLocation, type RouteObject } from 'react-router-dom';
import { HomeRedirect, RedirectIfSignedIn, RequireAuth, RequireRole } from '../app/guards';
import { AppShell } from './layout/AppShell';
import { PublicLayout } from './layout/PublicLayout';
import { RouteErrorPage } from './layout/RouteErrorPage';
import { AccountPage } from './pages/account/AccountPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RecoverPasswordPage } from './pages/auth/RecoverPasswordPage';
import { ExpiredRecoveryLink, ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { isExpiredRecoveryCallback } from './hooks/auth/useRecoveryLink';
import { BoardPage } from './pages/board/BoardPage';
import { MyTasksPage } from './pages/my-tasks/MyTasksPage';
import { NotFoundRoute } from './pages/NotFoundRoute';
import { StudentFormPage } from './pages/students/StudentFormPage';
import { StudentsPage } from './pages/students/StudentsPage';
import { TaskDetailPage } from './pages/tasks/TaskDetailPage';
import { TaskFormPage } from './pages/tasks/TaskFormPage';

/**
 * Rutas de la spec 01 §1. Estructura:
 *
 *   /                          → HomeRedirect (según perfil)
 *   PublicLayout               → /ingresar, /recuperar, /restablecer (sin sesión)
 *   RequireAuth → AppShell     → pantallas con sesión
 *     RequireRole('student')   → /mis-tareas
 *     RequireRole('admin')     → /tablero, /tareas/nueva, /tareas/:id/editar, /estudiantes…
 *
 * `/tareas/nueva` gana a `/tareas/:id` porque React Router prefiere el segmento fijo; un estudiante
 * que abre `/tareas/nueva` cae en el guard de administrador y vuelve a `/mis-tareas` (AC-E1-05).
 */
function HomeRoute() {
  const { search, hash } = useLocation();
  // Auth can fall back to the configured Site URL when the original redirect is unavailable.
  if (isExpiredRecoveryCallback(search, hash)) return <PublicLayout><ExpiredRecoveryLink /></PublicLayout>;
  return <HomeRedirect />;
}

export const appRoutes: RouteObject[] = [
  {
    errorElement: <RouteErrorPage />,
    children: [
      { path: '/', element: <HomeRoute /> },
      {
        element: <PublicLayout />,
        children: [
          {
            element: <RedirectIfSignedIn />,
            children: [{ path: '/ingresar', element: <LoginPage /> }],
          },
          // /restablecer no usa RedirectIfSignedIn: con Supabase, el enlace del correo deja una
          // sesión de recuperación iniciada y la pantalla tiene que verse igual (spec 00 §7).
          { path: '/recuperar', element: <RecoverPasswordPage /> },
          { path: '/restablecer', element: <ResetPasswordPage /> },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AppShell />,
            children: [
              { path: '/cuenta', element: <AccountPage /> },
              // Una sola pantalla para dos perfiles: el estudiante ejecuta, el administrador solo ve (R12.3).
              { path: '/tareas/:id', element: <TaskDetailPage /> },
              {
                element: <RequireRole role="student" />,
                children: [{ path: '/mis-tareas', element: <MyTasksPage /> }],
              },
              {
                element: <RequireRole role="admin" />,
                children: [
                  { path: '/tablero', element: <BoardPage /> },
                  { path: '/tareas/nueva', element: <TaskFormPage /> },
                  { path: '/tareas/:id/editar', element: <TaskFormPage /> },
                  { path: '/estudiantes', element: <StudentsPage /> },
                  { path: '/estudiantes/nuevo', element: <StudentFormPage /> },
                  { path: '/estudiantes/:id/editar', element: <StudentFormPage /> },
                ],
              },
            ],
          },
        ],
      },
      // Catálogo de componentes, solo en desarrollo. `lazy` + la condición constante hacen que el
      // build de producción lo descarte por completo.
      ...(import.meta.env.DEV
        ? [
            {
              path: '/__componentes',
              lazy: async () => ({
                Component: (await import('./pages/dev/ComponentsGalleryPage')).ComponentsGalleryPage,
              }),
            },
            // Laboratorio de movimiento: bocetos de animación sobre los componentes reales (spec 12).
            {
              path: '/__movimiento',
              lazy: async () => ({
                Component: (await import('./pages/dev/motion-lab/MotionLabPage')).MotionLabPage,
              }),
            },
          ]
        : []),
      { path: '*', element: <NotFoundRoute /> },
    ],
  },
];

export const router = createBrowserRouter(appRoutes);
