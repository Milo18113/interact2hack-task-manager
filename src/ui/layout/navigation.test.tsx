// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { AuthProvider } from '../../app/AuthProvider';
import { ServicesProvider } from '../../app/ServicesProvider';
import type { Services } from '../../app/services';
import { createMemoryServices, createMemoryStorage, DEMO_PASSWORD } from '../../infrastructure/memory';
import { COMMON } from '../copy/common';
import { ARCHIVE_TASK } from '../copy/taskForm';
import { appRoutes } from '../routes';
import { hidesBottomNav, navCurrent, navDestinations } from './navigation';

beforeAll(() => {
  // jsdom no implementa <dialog>.showModal/close; este doble basta (diálogo de archivar).
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
});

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

describe('Navegación pulida (spec 12)', () => {
  it('navCurrent: «page» en la pantalla del destino, «true» en su sección y nada fuera', () => {
    const [board, students, account] = navDestinations('admin');
    const [myTasks] = navDestinations('student');
    expect(navCurrent(board!, '/tablero')).toBe('page');
    expect(navCurrent(board!, '/tareas/t-1')).toBe('true');
    expect(navCurrent(board!, '/tareas/nueva')).toBe('true');
    expect(navCurrent(board!, '/tareas/t-1/editar')).toBe('true');
    expect(navCurrent(students!, '/estudiantes/nuevo')).toBe('true');
    expect(navCurrent(students!, '/tareas/t-1')).toBeUndefined();
    expect(navCurrent(account!, '/tareas/t-1')).toBeUndefined();
    expect(navCurrent(myTasks!, '/tareas/t-1')).toBe('true');
  });

  it('en el detalle de una tarea, «Mis tareas» queda marcado como la sección actual (AC-12-08)', async () => {
    const { services } = setup('/tareas/t-stand');
    await services.auth.signIn('ana.torres@ejemplo.edu', DEMO_PASSWORD);
    const nav = await screen.findByRole('navigation', { name: COMMON.nav.label });
    const myTasks = await within(nav).findByRole('link', { name: COMMON.nav.myTasks });
    await waitFor(() => expect(myTasks.getAttribute('aria-current')).toBe('true'));
    expect(within(nav).getByRole('link', { name: COMMON.nav.account }).getAttribute('aria-current')).toBeNull();
  });

  it('abrir una Franja marca la transición «adelante» y «‹ Mis tareas» la marca «atras» (AC-12-03)', async () => {
    const { services, router } = setup('/');
    await services.auth.signIn('ana.torres@ejemplo.edu', DEMO_PASSWORD);
    await waitFor(() => expect(document.querySelector('a.strip')).not.toBeNull());
    fireEvent.click(document.querySelector('a.strip') as HTMLAnchorElement);
    expect(document.documentElement.dataset.transicion).toBe('adelante');
    await waitFor(() => expect(router.state.location.pathname).toMatch(/^\/tareas\//));
    fireEvent.click(await screen.findByRole('link', { name: /Mis tareas/, current: false }));
    expect(document.documentElement.dataset.transicion).toBe('atras');
    await waitFor(() => expect(router.state.location.pathname).toBe('/mis-tareas'));
  });

  it('el pie del sidebar dice quién tiene la sesión y con qué perfil (AC-12-09)', async () => {
    const { services } = setup('/');
    await services.auth.signIn('daniela.cruz@ejemplo.edu', DEMO_PASSWORD);
    await screen.findByRole('heading', { name: 'Tablero' });
    const footer = document.querySelector('.shell__account');
    expect(footer?.textContent).toContain(COMMON.nav.roles.admin);
    expect(within(footer as HTMLElement).getByRole('button', { name: COMMON.nav.signOut })).toBeTruthy();
  });
});

describe('Acciones de arriba y caché de pantallas (spec 12)', () => {
  it('«Crear tarea» y «Nuevo» van en el encabezado, con el texto como nombre accesible (AC-12-12)', async () => {
    const { services, router } = setup('/');
    await services.auth.signIn('daniela.cruz@ejemplo.edu', DEMO_PASSWORD);
    const create = await screen.findByRole('link', { name: 'Crear tarea' });
    expect(create.closest('header.shell__topbar')).not.toBeNull();
    await router.navigate('/estudiantes');
    const newStudent = await screen.findByRole('link', { name: 'Nuevo estudiante' });
    expect(newStudent.closest('header.shell__topbar')).not.toBeNull();
    expect(newStudent.textContent).toBe('Nuevo');
  });

  it('al volver a «Mis tareas» la lista aparece sin esqueletos, con lo último que se cargó (AC-12-13)', async () => {
    const { services, router } = setup('/');
    await services.auth.signIn('ana.torres@ejemplo.edu', DEMO_PASSWORD);
    await screen.findByRole('heading', { name: 'Mis tareas' });
    await waitFor(() => expect(document.querySelector('.task-groups')).not.toBeNull());
    await router.navigate('/cuenta');
    await screen.findByRole('heading', { name: 'Mi cuenta' });
    await router.navigate('/mis-tareas');
    // Mismo render que la navegación: sin esperar a la red, ya hay grupos y ningún «Cargando».
    expect(document.querySelector('.task-groups')).not.toBeNull();
    expect(screen.queryByRole('status', { name: COMMON.loading })).toBeNull();
  });

  it('tras archivar, el Tablero no vuelve a pintar la tarea archivada desde el caché (R17.2)', async () => {
    const { services, router } = setup('/');
    await services.auth.signIn('daniela.cruz@ejemplo.edu', DEMO_PASSWORD);
    const task = await services.tasks.getById('t-mentorias');
    if (task === null) throw new Error('falta la tarea de demo t-mentorias');
    // El Tablero se carga una vez y queda en el caché con la tarea.
    await screen.findByText(task.title);
    await router.navigate('/tareas/t-mentorias');
    fireEvent.click(await screen.findByRole('button', { name: ARCHIVE_TASK.archive }));
    const dialog = await screen.findByRole('dialog');
    // La lectura fresca del Tablero queda en vuelo: lo que se vea al volver sale del caché o de nada.
    services.tasks.listForBoard = () => new Promise(() => {});
    fireEvent.click(within(dialog).getByRole('button', { name: ARCHIVE_TASK.archive }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/tablero'));
    // Sin la tarea archivada: el Tablero carga de cero en lugar de pintar el caché viejo.
    expect(await screen.findByRole('status', { name: COMMON.loading })).toBeTruthy();
    expect(screen.queryByText(task.title)).toBeNull();
  });
});
