// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { AuthProvider } from '../../app/AuthProvider';
import { ServicesProvider } from '../../app/ServicesProvider';
import type { Services } from '../../app/services';
import { createMemoryServices, createMemoryStorage, DEMO_PASSWORD } from '../../infrastructure/memory';
import { COMMON } from '../copy/common';
import { appRoutes } from '../routes';
import { hidesBottomNav, navDestinations } from './navigation';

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
    places: memory.places,
  };
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] });
  render(
    <ServicesProvider services={services}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ServicesProvider>,
  );
  return { services, router };
}

describe('hidesBottomNav: la barra inferior se oculta en las pantallas de profundidad', () => {
  it.each([
    '/tareas/t-123',
    '/tareas/nueva',
    '/tareas/t-123/editar',
    '/estudiantes/nuevo',
    '/estudiantes/u-1/editar',
  ])('oculta la barra en %s', (pathname) => {
    expect(hidesBottomNav(pathname)).toBe(true);
  });

  it.each(['/mis-tareas', '/tablero', '/estudiantes', '/cuenta', '/'])('muestra la barra en %s', (pathname) => {
    expect(hidesBottomNav(pathname)).toBe(false);
  });
});

describe('navDestinations: destinos por perfil', () => {
  it('el estudiante tiene Mis tareas y Mi cuenta', () => {
    expect(navDestinations('student').map((item) => item.to)).toEqual(['/mis-tareas', '/cuenta']);
  });

  it('el administrador tiene Tablero, Estudiantes y Mi cuenta', () => {
    expect(navDestinations('admin').map((item) => item.to)).toEqual(['/tablero', '/estudiantes', '/cuenta']);
  });
});

describe('navegación del marco (DESIGN.md §7.16)', () => {
  it('estudiante: dos destinos con nombre accesible y aria-current en el activo', async () => {
    const { services } = setup('/');
    await services.auth.signIn('ana.torres@ejemplo.edu', DEMO_PASSWORD);
    await screen.findByRole('heading', { name: 'Mis tareas' });
    const nav = screen.getByRole('navigation', { name: COMMON.nav.label });
    const myTasks = within(nav).getByRole('link', { name: COMMON.nav.myTasks });
    const account = within(nav).getByRole('link', { name: COMMON.nav.account });
    expect(myTasks.getAttribute('aria-current')).toBe('page');
    expect(account.getAttribute('aria-current')).toBeNull();
    expect(within(nav).queryByRole('link', { name: COMMON.nav.board })).toBeNull();
    expect(within(nav).queryByRole('link', { name: COMMON.nav.students })).toBeNull();
  });

  it('administrador: tres destinos y sin Campana', async () => {
    const { services } = setup('/');
    await services.auth.signIn('daniela.cruz@ejemplo.edu', DEMO_PASSWORD);
    await screen.findByRole('heading', { name: 'Tablero' });
    const nav = screen.getByRole('navigation', { name: COMMON.nav.label });
    expect(within(nav).getByRole('link', { name: COMMON.nav.board }).getAttribute('aria-current')).toBe('page');
    expect(within(nav).getByRole('link', { name: COMMON.nav.students })).toBeTruthy();
    expect(within(nav).getByRole('link', { name: COMMON.nav.account })).toBeTruthy();
    expect(document.querySelector('.shell__bell')).toBeNull();
  });

  it('los íconos son decorativos: el nombre del enlace es solo su texto', async () => {
    const { services } = setup('/');
    await services.auth.signIn('ana.torres@ejemplo.edu', DEMO_PASSWORD);
    await screen.findByRole('heading', { name: 'Mis tareas' });
    const nav = screen.getByRole('navigation', { name: COMMON.nav.label });
    for (const svg of Array.from(nav.querySelectorAll('svg'))) {
      expect(svg.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('la Campana queda en el encabezado, no dentro de la navegación', async () => {
    const { services } = setup('/');
    await services.auth.signIn('ana.torres@ejemplo.edu', DEMO_PASSWORD);
    await screen.findByRole('heading', { name: 'Mis tareas' });
    const bell = document.querySelector('.shell__bell');
    expect(bell).not.toBeNull();
    expect(bell?.closest('header')).not.toBeNull();
    expect(bell?.closest('nav')).toBeNull();
  });

  it('data-bottom-nav marca el detalle y los formularios como sin barra', async () => {
    const { services, router } = setup('/');
    await services.auth.signIn('daniela.cruz@ejemplo.edu', DEMO_PASSWORD);
    await screen.findByRole('heading', { name: 'Tablero' });
    expect(document.querySelector('.shell')?.getAttribute('data-bottom-nav')).toBe('shown');
    await router.navigate('/tareas/nueva');
    await waitFor(() => expect(document.querySelector('.shell')?.getAttribute('data-bottom-nav')).toBe('hidden'));
    await router.navigate('/estudiantes');
    await waitFor(() => expect(document.querySelector('.shell')?.getAttribute('data-bottom-nav')).toBe('shown'));
  });

  it('los formularios tienen su enlace de regreso', async () => {
    const { services, router } = setup('/');
    await services.auth.signIn('daniela.cruz@ejemplo.edu', DEMO_PASSWORD);
    await screen.findByRole('heading', { name: 'Tablero' });
    await router.navigate('/tareas/nueva');
    expect((await screen.findByRole('link', { name: COMMON.back.board })).getAttribute('href')).toBe('/tablero');
    await router.navigate('/estudiantes/nuevo');
    expect((await screen.findByRole('link', { name: COMMON.back.students })).getAttribute('href')).toBe('/estudiantes');
  });

  it('«Salir» funciona desde el sidebar', async () => {
    const { services, router } = setup('/');
    await services.auth.signIn('ana.torres@ejemplo.edu', DEMO_PASSWORD);
    const nav = await screen.findByRole('navigation', { name: COMMON.nav.label });
    within(nav).getByRole('button', { name: COMMON.nav.signOut }).click();
    await waitFor(() => expect(router.state.location.pathname).toBe('/ingresar'));
    expect(await services.auth.currentSession()).toBeNull();
  });

  it('«Salir» funciona desde «Mi cuenta»', async () => {
    const { services, router } = setup('/');
    await services.auth.signIn('ana.torres@ejemplo.edu', DEMO_PASSWORD);
    await screen.findByRole('heading', { name: 'Mis tareas' });
    await router.navigate('/cuenta');
    await screen.findByRole('heading', { name: COMMON.nav.account });
    const nav = screen.getByRole('navigation', { name: COMMON.nav.label });
    // El botón del sidebar también existe en el DOM; el de la página es el que está fuera de la navegación.
    const fromPage = screen
      .getAllByRole('button', { name: COMMON.nav.signOut })
      .find((button) => !nav.contains(button));
    expect(fromPage).toBeDefined();
    fromPage?.click();
    await waitFor(() => expect(router.state.location.pathname).toBe('/ingresar'));
    expect(await services.auth.currentSession()).toBeNull();
  });
});
