// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { createMemoryServices, createMemoryStorage, DEMO_PASSWORD } from '../infrastructure/memory';
import { COMMON } from '../ui/copy/common';
import { AppShell } from '../ui/layout/AppShell';
import { AuthProvider } from './AuthProvider';
import { ServicesProvider } from './ServicesProvider';
import { HomeRedirect, RedirectIfSignedIn, RequireAuth, RequireRole } from './guards';
import type { Services } from './services';

afterEach(cleanup);

const NOW = new Date('2026-12-01T09:35:00-05:00');
const TZ = 'America/Guayaquil';

function setup(path: string) {
  const memory = createMemoryServices({ storage: createMemoryStorage(), clock: { now: () => NOW }, timeZone: TZ });
  const services: Services = {
    dataSource: 'memory',
    clock: { now: () => NOW },
    timeZone: TZ,
    auth: memory.auth,
    users: memory.users,
    tasks: memory.tasks,
    notices: memory.notices,
  };
  // El mismo árbol de guards que src/ui/routes.tsx, con pantallas mínimas.
  const router = createMemoryRouter(
    [
      { path: '/', element: <HomeRedirect /> },
      { element: <RedirectIfSignedIn />, children: [{ path: '/ingresar', element: <p>pantalla ingresar</p> }] },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AppShell />,
            children: [
              { path: '/cuenta', element: <p>pantalla cuenta</p> },
              {
                element: <RequireRole role="student" />,
                children: [{ path: '/mis-tareas', element: <p>pantalla mis tareas</p> }],
              },
              {
                element: <RequireRole role="admin" />,
                children: [
                  { path: '/tablero', element: <p>pantalla tablero</p> },
                  { path: '/tareas/nueva', element: <p>pantalla crear tarea</p> },
                ],
              },
            ],
          },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  render(
    <ServicesProvider services={services}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ServicesProvider>,
  );
  return { services, router };
}

describe('guards y marco (spec 01 §1 y §2)', () => {
  it('sin sesión, `/` y las rutas con sesión llevan a /ingresar', async () => {
    const root = setup('/');
    await waitFor(() => expect(root.router.state.location.pathname).toBe('/ingresar'));
    cleanup();
    const protectedRoute = setup('/tablero');
    await waitFor(() => expect(protectedRoute.router.state.location.pathname).toBe('/ingresar'));
  });

  it('un estudiante que abre /tablero o /tareas/nueva vuelve a /mis-tareas (AC-E1-05)', async () => {
    const { services, router } = setup('/');
    await services.auth.signIn('ana.torres@ejemplo.edu', DEMO_PASSWORD);
    await waitFor(() => expect(router.state.location.pathname).toBe('/mis-tareas'));
    await router.navigate('/tablero');
    await waitFor(() => expect(router.state.location.pathname).toBe('/mis-tareas'));
    await router.navigate('/tareas/nueva');
    await waitFor(() => expect(router.state.location.pathname).toBe('/mis-tareas'));
  });

  it('un administrador que abre /mis-tareas vuelve a /tablero y nunca ve la Campana (AC-E1-06)', async () => {
    const { services, router } = setup('/mis-tareas');
    await services.auth.signIn('daniela.cruz@ejemplo.edu', DEMO_PASSWORD);
    await waitFor(() => expect(router.state.location.pathname).toBe('/tablero'));
    expect(document.querySelector('.shell__bell')).toBeNull();
    expect(screen.getByRole('link', { name: COMMON.nav.students })).toBeTruthy();
  });

  it('con sesión, /ingresar redirige según el perfil', async () => {
    const { services, router } = setup('/ingresar');
    await services.auth.signIn('ana.torres@ejemplo.edu', DEMO_PASSWORD);
    await waitFor(() => expect(router.state.location.pathname).toBe('/mis-tareas'));
  });

  it('el marco tiene enlace para saltar al contenido y un único <main>', async () => {
    const { services } = setup('/');
    await services.auth.signIn('ana.torres@ejemplo.edu', DEMO_PASSWORD);
    await screen.findByText('pantalla mis tareas');
    expect(screen.getByRole('link', { name: COMMON.skipToContent }).getAttribute('href')).toBe('#contenido');
    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(screen.getByRole('navigation', { name: COMMON.nav.label })).toBeTruthy();
  });

  it('«Salir» cierra la sesión y lleva a /ingresar', async () => {
    const { services, router } = setup('/');
    await services.auth.signIn('ana.torres@ejemplo.edu', DEMO_PASSWORD);
    const signOut = await screen.findByRole('button', { name: COMMON.nav.signOut });
    signOut.click();
    await waitFor(() => expect(router.state.location.pathname).toBe('/ingresar'));
    expect(await services.auth.currentSession()).toBeNull();
  });

  it('un estudiante dado de baja con la sesión abierta pierde el acceso (R24.1)', async () => {
    const { services, router } = setup('/');
    await services.auth.signIn('daniela.cruz@ejemplo.edu', DEMO_PASSWORD);
    await waitFor(() => expect(router.state.location.pathname).toBe('/tablero'));
    // Se da de baja a Ana y se vuelve a pedir la sesión como lo haría un recargo de página.
    const students = await services.users.listStudents({ activeOnly: true });
    const ana = students.find((student) => student.email === 'ana.torres@ejemplo.edu');
    await services.users.disableStudent(ana?.id ?? '');
    await services.auth.signOut();
    await expect(services.auth.signIn('ana.torres@ejemplo.edu', DEMO_PASSWORD)).rejects.toMatchObject({
      code: 'cuenta_deshabilitada',
    });
  });
});
