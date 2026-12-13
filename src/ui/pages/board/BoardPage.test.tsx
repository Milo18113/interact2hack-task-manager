// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ServicesProvider } from '../../../app/ServicesProvider';
import type { Services } from '../../../app/services';
import { AppError } from '../../../application/errors';
import type { AuthService, Clock, NoticeRepository, TaskRepository, UserRepository } from '../../../application/ports';
import type { Task } from '../../../domain';
import { NOW, makeTask, minutesFrom } from '../../../domain/__fixtures__/task';
import { DEMO_PASSWORD, createMemoryServices, createMemoryStorage } from '../../../infrastructure/memory';
import { BoardPage } from './BoardPage';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const TZ = 'America/Guayaquil';

/** Los puertos que el tablero no usa quedan vacíos: si los llamara, el test fallaría a propósito. */
function servicesWith(tasks: Pick<TaskRepository, 'listForBoard'>, clock: Clock): Services {
  return {
    dataSource: 'memory',
    clock,
    timeZone: TZ,
    auth: {} as AuthService,
    users: {} as UserRepository,
    tasks: tasks as TaskRepository,
    notices: {} as NoticeRepository,
    places: createMemoryServices({ storage: createMemoryStorage() }).places,
  };
}

function renderPage(services: Services) {
  return render(
    <ServicesProvider services={services}>
      <MemoryRouter>
        <BoardPage />
      </MemoryRouter>
    </ServicesProvider>,
  );
}

async function demoBoard() {
  const clock: Clock = { now: () => NOW };
  const memory = createMemoryServices({ storage: createMemoryStorage(), clock, timeZone: TZ });
  await memory.auth.signIn('daniela.cruz@ejemplo.edu', DEMO_PASSWORD);
  renderPage({
    dataSource: 'memory',
    clock,
    timeZone: TZ,
    auth: memory.auth,
    users: memory.users,
    tasks: memory.tasks,
    notices: memory.notices,
    places: memory.places,
  });
  await screen.findByRole('heading', { level: 2, name: /^Vencidas/ });
}

describe('BoardPage con los datos de demo', () => {
  it('muestra los cinco grupos en el orden de R19.3 y oculta la archivada (AC-E4-02, AC-E4-03, D-05)', async () => {
    await demoBoard();

    const titles = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);
    expect(titles).toEqual([
      'Vencidas · 2',
      'En ejecución · 2',
      'Pendientes · 4',
      'No asignadas · 1',
      'Completadas · 2',
    ]);
    expect(screen.queryByText('Cotizar el catering del domingo')).toBeNull();
  });

  it('en Vencidas va primero la que venció hace menos (R20)', async () => {
    await demoBoard();

    const section = screen.getByRole('region', { name: 'Vencidas · 2' });
    const titles = within(section)
      .getAllByRole('link')
      .map((link) => link.querySelector('.strip__title')?.textContent);
    expect(titles).toEqual(['Preparar la sala de mentorías del Reto 02', 'Imprimir las credenciales del staff']);
  });

  it('solo la tarea a 25 min lleva «Próxima»; la de 45 min no (AC-E4-09, D-06)', async () => {
    await demoBoard();

    expect(screen.getAllByText('Próxima:')).toHaveLength(1);
    expect(screen.getByText('25 min')).toBeTruthy();
  });

  it('tiene un solo «Crear tarea», que lleva a /tareas/nueva (AC-E4-13)', async () => {
    await demoBoard();

    const create = screen.getAllByText('Crear tarea');
    expect(create).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Crear tarea' }).getAttribute('href')).toBe('/tareas/nueva');
  });

  it('el Indicador coincide con los grupos: 2, 2, 4, 1, 2 (R22)', async () => {
    await demoBoard();

    const list = screen.getByRole('list', { name: 'Resumen por estado' });
    const counts = within(list)
      .getAllByRole('listitem')
      .map((cell) => cell.querySelector('.board-indicator__count')?.textContent);
    expect(counts).toEqual(['2', '2', '4', '1', '2']);
  });
});

describe('BoardPage · estados de pantalla (§7.15)', () => {
  it('con el tablero vacío muestra el estado vacío con un solo botón «Crear tarea»', async () => {
    renderPage(servicesWith({ listForBoard: async () => [] }, { now: () => NOW }));

    expect(await screen.findByText('Todavía no hay tareas')).toBeTruthy();
    expect(screen.getByText('Crea la primera y asígnala a tu staff.')).toBeTruthy();
    // Uno solo: el del estado vacío. El del encabezado se oculta (AC-E4-13).
    expect(screen.getAllByText('Crear tarea')).toHaveLength(1);
    expect(screen.queryByRole('list', { name: 'Resumen por estado' })).toBeNull();
  });

  it('mientras carga muestra los esqueletos, sin franjas ni Indicador', () => {
    renderPage(servicesWith({ listForBoard: () => new Promise<Task[]>(() => undefined) }, { now: () => NOW }));

    expect(screen.getByRole('status', { name: 'Cargando' })).toBeTruthy();
    expect(screen.queryByRole('list', { name: 'Resumen por estado' })).toBeNull();
  });

  it('si no carga, muestra un aviso con «Reintentar» que vuelve a pedir el tablero', async () => {
    const listForBoard = vi
      .fn<() => Promise<Task[]>>()
      .mockRejectedValueOnce(new AppError('red'))
      .mockResolvedValue([makeTask({ title: 'Check-in de participantes' })]);
    renderPage(servicesWith({ listForBoard }, { now: () => NOW }));

    const alert = await screen.findByRole('alert');
    expect(within(alert).getByText('No se pudo cargar el tablero')).toBeTruthy();
    expect(within(alert).getByText('No hay conexión. Revisa tu internet e inténtalo otra vez.')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    await waitFor(() => expect(screen.getByText('Check-in de participantes')).toBeTruthy());
    expect(screen.queryByRole('alert')).toBeNull();
    expect(listForBoard).toHaveBeenCalledTimes(2);
  });
});

describe('BoardPage · actualización automática (AC-E4-12)', () => {
  /** Avanza el reloj de la app y el de los temporizadores a la vez, como pasa en la realidad. */
  function startedBoard(tasks: () => Promise<Task[]>) {
    vi.useFakeTimers();
    let current = NOW;
    const clock: Clock = { now: () => current };
    const listForBoard = vi.fn(tasks);
    renderPage(servicesWith({ listForBoard }, clock));
    const advance = async (minutes: number): Promise<void> => {
      current = minutesFrom(current, minutes);
      await act(async () => {
        await vi.advanceTimersByTimeAsync(minutes * 60_000);
      });
    };
    return { listForBoard, advance };
  }

  it('una tarea pasa a «Próxima a vencer» sin recargar a mano, a más tardar en 30 s', async () => {
    // Vence en 35 min: todavía sin marca; con 10 min más quedan 25.
    const task = makeTask({ title: 'Armar el stand', dueAt: minutesFrom(NOW, 35) });
    const { advance } = startedBoard(async () => [task]);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(screen.getByText('Armar el stand')).toBeTruthy();
    expect(screen.queryByText('Próxima:')).toBeNull();

    await advance(10);

    expect(screen.getByText('Próxima:')).toBeTruthy();
    expect(screen.getByText('25 min')).toBeTruthy();
  });

  it('una tarea que vence cambia de grupo y el Indicador se actualiza (R9, R22)', async () => {
    const task = makeTask({ title: 'Armar el stand', dueAt: minutesFrom(NOW, 5) });
    const { advance } = startedBoard(async () => [task]);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(screen.getByRole('region', { name: 'Pendientes · 1' })).toBeTruthy();

    await advance(10);

    expect(screen.queryByRole('region', { name: 'Pendientes · 1' })).toBeNull();
    expect(screen.getByRole('region', { name: 'Vencidas · 1' })).toBeTruthy();
    const overdueCell = within(screen.getByRole('list', { name: 'Resumen por estado' })).getAllByRole('listitem')[0]!;
    expect(overdueCell.className).toContain('board-indicator__cell--alert');
  });

  it('si una actualización falla conserva lo último que cargó y lo avisa', async () => {
    const task = makeTask({ title: 'Armar el stand', dueAt: minutesFrom(NOW, 120) });
    let fail = false;
    const { advance } = startedBoard(async () => {
      if (fail) throw new AppError('red');
      return [task];
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    fail = true;
    await advance(1);

    expect(screen.getByText('Armar el stand')).toBeTruthy();
    expect(screen.getByText('No se pudo actualizar el tablero. Ves lo último que cargó.')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('deja terminar la carga inicial aunque dure más de un intervalo', async () => {
    let finish = () => {};
    const pending = new Promise<void>((resolve) => { finish = resolve; });
    const task = makeTask({ title: 'Armar el stand' });
    const { listForBoard, advance } = startedBoard(async () => {
      await pending;
      return [task];
    });
    await advance(1);
    expect(listForBoard).toHaveBeenCalledTimes(1);
    await act(async () => { finish(); });
    expect(screen.getByText('Armar el stand')).toBeTruthy();
    await advance(0.5);
    expect(listForBoard).toHaveBeenCalledTimes(2);
  });
});
