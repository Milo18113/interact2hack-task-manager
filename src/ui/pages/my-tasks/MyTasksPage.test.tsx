// @vitest-environment jsdom
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NOW, createHarness, renderAs } from '../tasks/executionHarness';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const ANA = 'ana.torres@ejemplo.edu';
const DANIELA = 'daniela.cruz@ejemplo.edu';

async function openMyTasks(email = ANA) {
  const harness = createHarness();
  await renderAs(harness, email, '/mis-tareas');
  await screen.findByRole('heading', { level: 1, name: 'Mis tareas' });
  return harness;
}

describe('«Mis tareas» (E3, spec 01 §4.1)', () => {
  it('agrupa por estado en el orden de R19.3, con su conteo (AC-E3-02, D-05)', async () => {
    await openMyTasks();
    await screen.findByRole('link', { name: 'Check-in de participantes' });
    const titles = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);
    // El panel de avisos también tiene un <h2> («Avisos»), pero está cerrado y no es accesible.
    expect(titles).toEqual(['Vencidas · 1', 'En ejecución · 1', 'Pendientes · 2', 'Completadas · 1']);
  });

  it('solo muestra sus tareas no archivadas (AC-E3-01)', async () => {
    await openMyTasks();
    await screen.findByRole('link', { name: 'Check-in de participantes' });
    expect(screen.getAllByRole('link').filter((link) => link.getAttribute('href')?.startsWith('/tareas/'))).toHaveLength(5);
    // Archivada de Ana y tareas de otros estudiantes.
    expect(screen.queryByText('Cotizar el catering del domingo')).toBeNull();
    expect(screen.queryByText('Revisar el wifi del auditorio')).toBeNull();
  });

  it('dentro de cada grupo va primero lo más cercano a ahora (AC-E3-03, R20)', async () => {
    await openMyTasks();
    const group = (await screen.findByRole('heading', { name: 'Pendientes · 2' })).closest('section');
    const links = within(group as HTMLElement).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('aria-labelledby') && link.textContent?.includes('Armar el stand'))).toEqual([
      true,
      false,
    ]);
  });

  it('cada franja es un enlace real al detalle con el título como nombre accesible (AC-E3-11, D-13)', async () => {
    await openMyTasks();
    const link = await screen.findByRole('link', { name: 'Check-in de participantes' });
    expect(link.getAttribute('href')).toBe('/tareas/t-checkin');
  });

  it('solo la de 25 min lleva «Próxima»; la de 45 min no (AC-E3-06, D-06)', async () => {
    await openMyTasks();
    await screen.findByRole('link', { name: 'Armar el stand de patrocinadores' });
    expect(screen.getAllByText('Próxima:')).toHaveLength(1);
    // «25 min» aparece en la insignia de la franja y en la línea de detalle de la Señal.
    expect(screen.getAllByText('25 min').length).toBeGreaterThan(0);
  });

  it('la fecha va en palabras y la completada dice quién la confirmó (AC-E3-05, AC-E3-09, D-19)', async () => {
    await openMyTasks();
    await screen.findByRole('link', { name: 'Armar el stand de patrocinadores' });
    expect(screen.getByText('Venció')).toBeTruthy();
    expect(screen.getAllByText('Hoy').length).toBeGreaterThan(0);
    expect(screen.getByText('Mañana')).toBeTruthy();
    expect(screen.getByText('Confirmó Sofía Ruiz · 08:00')).toBeTruthy();
  });

  it('un estudiante sin tareas ve el texto de vacío (AC-E3-10)', async () => {
    const harness = createHarness();
    await harness.services.auth.signIn(DANIELA, 'demo1234');
    await harness.services.users.createStudent({
      name: 'Camila Pinto',
      email: 'camila.pinto@ejemplo.edu',
      phone: '098 000 0000',
      initialPassword: 'demo1234',
    });
    await harness.services.auth.signOut();
    await renderAs(harness, 'camila.pinto@ejemplo.edu', '/mis-tareas');
    expect(await screen.findByText('No tienes tareas asignadas. Cuando un administrador te asigne una, aparecerá aquí.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Abrir avisos/ })).toBeNull();
  });

  it('una tarea que vence con la pantalla abierta cambia de grupo sin recargar (AC-E3-08, AC-E5-27)', async () => {
    // La hora real sigue corriendo (shouldAdvanceTime) para que waitFor y los adapters funcionen.
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const harness = createHarness();
    await renderAs(harness, ANA, '/mis-tareas');
    await screen.findByRole('link', { name: 'Check-in de participantes' });
    expect(screen.getByRole('button', { name: /1 tarea vence en 25 minutos/ })).toBeTruthy();

    // 26 minutos después el check-in (vencía en 25) ya venció: pasa a Vencidas y a contar como V, no como P.
    harness.clock.current = new Date(NOW.getTime() + 26 * 60_000);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(31_000);
    });
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Vencidas · 2' })).toBeTruthy());
    // El check-in dejó de ser «próxima» y pasó a V; el stand (45 min → 19 min) ahora sí es «próxima».
    expect(screen.getAllByText('Próxima:')).toHaveLength(1);
    expect(screen.getAllByText('19 min').length).toBeGreaterThan(0);
    expect(
      screen.getByRole('button', { name: '¡Sigamos! 2 tareas vencidas, 1 tarea vence en 19 minutos y 1 tarea nueva. Abrir avisos' }),
    ).toBeTruthy();
  });

  it('evita lecturas simultáneas si el primer refresco tarda más de 30 segundos', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const harness = createHarness();
    const tasks = harness.services.tasks;
    let finish = () => {};
    const pending = new Promise<void>((resolve) => { finish = resolve; });
    const listMine = tasks.listMine.bind(tasks);
    const read = vi.spyOn(tasks, 'listMine').mockImplementationOnce(async () => {
      await pending;
      return listMine();
    });
    await renderAs(harness, ANA, '/mis-tareas');
    await act(async () => { await vi.advanceTimersByTimeAsync(31_000); });
    expect(read).toHaveBeenCalledTimes(1);
    finish();
    await screen.findByRole('link', { name: 'Check-in de participantes' });
    await act(async () => { await vi.advanceTimersByTimeAsync(31_000); });
    expect(read).toHaveBeenCalledTimes(2);
  });
});

describe('Señal de urgencia en «Mis tareas» (E5, R27)', () => {
  it('Ana: vencida + próxima + nueva → «¡Sigamos!» con su detalle y su nombre accesible (AC-E5-21)', async () => {
    await openMyTasks();
    const signal = await screen.findByRole('button', {
      name: '¡Sigamos! 1 tarea vencida, 1 tarea vence en 25 minutos y 1 tarea nueva. Abrir avisos',
    });
    expect(signal.textContent).toContain('¡Sigamos!');
    expect(signal.textContent).toContain('1 vencida · 1 en 25 min · 1 nueva');
  });

  it('un administrador no ve la Señal ni la Campana (AC-E5-07, R27.1)', async () => {
    const harness = createHarness();
    await renderAs(harness, DANIELA, '/tablero');
    await screen.findByText('pantalla tablero');
    expect(screen.queryByRole('button', { name: /Abrir avisos/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Avisos/ })).toBeNull();
  });

  it('tocarla abre el Panel de avisos y los avisos quedan leídos: las nuevas salen, la vencida se queda (AC-E5-24, AC-E5-25)', async () => {
    await openMyTasks();
    const signal = await screen.findByRole('button', { name: /Abrir avisos/ });
    fireEvent.click(signal);

    const panel = await screen.findByRole('dialog', { name: 'Avisos' });
    expect(panel.hasAttribute('open')).toBe(true);

    // Al abrir se marcan como leídos y la Señal se recalcula: N = 0, siguen V = 1 y P = 1.
    const recalculated = await screen.findByRole('button', {
      name: '¡Sigamos! 1 tarea vencida y 1 tarea vence en 25 minutos. Abrir avisos',
    });
    expect(recalculated.textContent).toContain('1 vencida · 1 en 25 min');
  });

  it('al cerrar el Panel con Esc el foco vuelve a la Señal (AC-E5-36)', async () => {
    await openMyTasks();
    const signal = await screen.findByRole('button', { name: /Abrir avisos/ });
    fireEvent.click(signal);
    const panel = await screen.findByRole('dialog', { name: 'Avisos' });

    // Esc: el navegador cierra el <dialog> y dispara `close` mientras la app aún lo cree abierto.
    panel.removeAttribute('open');
    fireEvent(panel, new Event('close'));

    await waitFor(() => expect(panel.hasAttribute('open')).toBe(false));
    await waitFor(() => expect(document.activeElement?.getAttribute('aria-label')).toMatch(/Abrir avisos/));
  });
});
