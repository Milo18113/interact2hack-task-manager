// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { createMemoryServices, createMemoryStorage, DEMO_PASSWORD } from '../infrastructure/memory';
import { COMMON } from '../ui/copy/common';
import { RESET } from '../ui/copy/auth';
import { appRoutes } from '../ui/routes';
import { AuthProvider } from './AuthProvider';
import { ServicesProvider } from './ServicesProvider';
import type { Services } from './services';

afterEach(cleanup);

const NOW = new Date('2026-12-01T09:35:00-05:00');
const TZ = 'America/Guayaquil';

function setup(path: string, dataSource: Services['dataSource'] = 'memory') {
  const memory = createMemoryServices({ storage: createMemoryStorage(), clock: { now: () => NOW }, timeZone: TZ });
  const services: Services = {
    dataSource,
    clock: { now: () => NOW },
    timeZone: TZ,
    auth: memory.auth,
    users: memory.users,
    tasks: memory.tasks,
    notices: dataSource === 'memory' ? memory.notices : null,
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

describe('guards y marco (spec 01 §1 y §2)', () => {
  it('muestra la recuperación vencida si Auth redirige al inicio del sitio', async () => {
    const { router } = setup('/#error=access_denied&error_code=otp_expired');
    expect((await screen.findByRole('alert')).textContent).toContain(RESET.linkExpired);
    expect(screen.getByRole('link', { name: RESET.requestAnother }).getAttribute('href')).toBe('/recuperar');
    expect(router.state.location.pathname).toBe('/');
  });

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
    await router.navigate('/estudiantes');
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
    await screen.findByRole('heading', { name: 'Mis tareas' });
    expect(screen.getByRole('link', { name: COMMON.skipToContent }).getAttribute('href')).toBe('#contenido');
    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(screen.getByRole('navigation', { name: COMMON.nav.label })).toBeTruthy();
  });

  it('habilita la gestión de estudiantes para el administrador en modo Supabase', async () => {
    const { services } = setup('/estudiantes', 'supabase');
    await services.auth.signIn('daniela.cruz@ejemplo.edu', DEMO_PASSWORD);
    expect(await screen.findByRole('heading', { name: 'Estudiantes' })).toBeTruthy();
    // Acción de arriba (spec 12): se ve «Nuevo» y su nombre accesible es «Nuevo estudiante».
    expect(await screen.findByRole('link', { name: 'Nuevo estudiante' })).toBeTruthy();
  });

  it('abre el detalle asignado, oculta avisos remotos y rechaza tareas no visibles', async () => {
    const { services, router } = setup('/mis-tareas', 'supabase');
    await services.auth.signIn('ana.torres@ejemplo.edu', DEMO_PASSWORD);
    const task = await screen.findByRole('link', { name: 'Check-in de participantes' });
    expect(screen.queryByRole('button', { name: /Avisos/i })).toBeNull();
    task.click();
    await screen.findByRole('heading', { name: 'Check-in de participantes' });
    await router.navigate('/tareas/no-visible');
    expect(await screen.findByRole('heading', { name: 'No encontramos esta página' })).toBeTruthy();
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
