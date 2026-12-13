import { render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { AuthProvider } from '../../../app/AuthProvider';
import { ServicesProvider } from '../../../app/ServicesProvider';
import { RequireAuth } from '../../../app/guards';
import type { Services } from '../../../app/services';
import { DEMO_PASSWORD, createMemoryServices, createMemoryStorage } from '../../../infrastructure/memory';
import { AppShell } from '../../layout/AppShell';
import { MyTasksPage } from '../my-tasks/MyTasksPage';
import { TaskDetailPage } from './TaskDetailPage';

/**
 * Soporte de los tests de E3 y E5 (no es un test): monta el marco real con la sesión de una cuenta
 * de demo, los adapters en memoria y la hora fija de los seeds. Es el mismo camino que sigue la app.
 */

export const NOW = new Date('2026-12-01T09:35:00-05:00');
export const TZ = 'America/Guayaquil';

/** jsdom no implementa <dialog>.showModal/close; este doble basta para probar nuestra lógica. */
if (typeof HTMLDialogElement !== 'undefined') {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    if (!this.hasAttribute('open')) return;
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}

export interface Harness {
  services: Services & { notices: NonNullable<Services['notices']> };
  /** Hora que ve la app; se puede mover para probar lo que pasa «un minuto después». */
  clock: { current: Date };
}

export function createHarness(start: Date = NOW): Harness {
  const clock = { current: start };
  const memory = createMemoryServices({
    storage: createMemoryStorage(),
    clock: { now: () => clock.current },
    timeZone: TZ,
  });
  const services = {
    dataSource: 'memory',
    clock: { now: () => clock.current },
    timeZone: TZ,
    auth: memory.auth,
    users: memory.users,
    tasks: memory.tasks,
    notices: memory.notices,
    places: memory.places,
  } satisfies Services;
  return { services, clock };
}

/** Inicia sesión con una cuenta de demo y monta el marco en `path`. */
export async function renderAs(harness: Harness, email: string, path: string) {
  await harness.services.auth.signIn(email, DEMO_PASSWORD);
  const router = createMemoryRouter(
    [
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AppShell />,
            children: [
              { path: '/mis-tareas', element: <MyTasksPage /> },
              { path: '/tareas/:id', element: <TaskDetailPage /> },
              { path: '/tablero', element: <p>pantalla tablero</p> },
            ],
          },
        ],
      },
      { path: '/ingresar', element: <p>pantalla ingresar</p> },
    ],
    { initialEntries: [path] },
  );
  const view = render(
    <ServicesProvider services={harness.services}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ServicesProvider>,
  );
  return { ...view, router };
}
