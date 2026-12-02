// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { ANA, LUIS, NOW, makeSteps, makeTask, minutesFrom } from '../../../domain/__fixtures__/task';
import type { Task } from '../../../domain';
import { BoardView } from './BoardView';

afterEach(cleanup);

const TZ = 'America/Guayaquil';
const at = (iso: string): Date => new Date(`${iso}-05:00`);

const confirmation = (when: Date) => ({ by: ANA, at: when });

function renderBoard(tasks: Task[]) {
  return render(
    <MemoryRouter>
      <BoardView tasks={tasks} now={NOW} timeZone={TZ} />
    </MemoryRouter>,
  );
}

/** Títulos de los grupos en el orden en que aparecen en pantalla. */
function sectionTitles(): string[] {
  return screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent ?? '');
}

/** Títulos de las tareas de un grupo, en el orden en que aparecen. */
function titlesIn(sectionName: string): string[] {
  const section = screen.getByRole('region', { name: sectionName });
  return within(section)
    .getAllByRole('link')
    .map((link) => link.querySelector('.strip__title')?.textContent ?? '');
}

/** Celdas del Indicador como [nombre, número], en orden. */
function indicatorCells(): [string, string][] {
  const list = screen.getByRole('list', { name: 'Resumen por estado' });
  return within(list)
    .getAllByRole('listitem')
    .map((cell): [string, string] => [
      cell.querySelector('.board-indicator__label')?.textContent ?? '',
      cell.querySelector('.board-indicator__count')?.textContent ?? '',
    ]);
}

describe('Tablero · grupos y orden (R19, R20)', () => {
  it('muestra los grupos en el orden de R19.3, sin archivadas ni grupos vacíos (AC-E4-02, AC-E4-03, AC-E4-11)', () => {
    renderBoard([
      makeTask({ id: 'completada', title: 'Hecha', confirmation: confirmation(minutesFrom(NOW, -5)) }),
      makeTask({ id: 'pendiente', title: 'Pendiente', dueAt: minutesFrom(NOW, 120) }),
      makeTask({ id: 'vencida', title: 'Vencida', dueAt: minutesFrom(NOW, -10) }),
      makeTask({
        id: 'ejecucion',
        title: 'En marcha',
        dueAt: minutesFrom(NOW, 90),
        steps: makeSteps(3, 1),
      }),
      makeTask({ id: 'archivada', title: 'Archivada', archivedAt: minutesFrom(NOW, -60) }),
    ]);

    // No hay «No asignadas»: ese grupo no se dibuja (AC-E4-11).
    expect(sectionTitles()).toEqual([
      'Vencidas · 1',
      'En ejecución · 1',
      'Pendientes · 1',
      'Completadas · 1',
    ]);
    expect(screen.queryByText('Archivada')).toBeNull();
  });

  it('dentro de En ejecución va primero lo que vence antes (AC-E4-04)', () => {
    const inProgress = { steps: makeSteps(3, 1) };
    renderBoard([
      makeTask({ id: 'c', title: 'Mañana 09:00', dueAt: at('2026-12-02T09:00:00'), ...inProgress }),
      makeTask({ id: 'a', title: 'Hoy 10:00', dueAt: at('2026-12-01T10:00:00'), ...inProgress }),
      makeTask({ id: 'b', title: 'Hoy 14:30', dueAt: at('2026-12-01T14:30:00'), ...inProgress }),
    ]);

    expect(titlesIn('En ejecución · 3')).toEqual(['Hoy 10:00', 'Hoy 14:30', 'Mañana 09:00']);
  });

  it('dentro de Vencidas va primero la que venció hace menos (AC-E4-05)', () => {
    renderBoard([
      makeTask({ id: 'a', title: 'Venció 07:00', dueAt: at('2026-12-01T07:00:00') }),
      makeTask({ id: 'b', title: 'Venció 08:30', dueAt: at('2026-12-01T08:30:00') }),
    ]);

    expect(titlesIn('Vencidas · 2')).toEqual(['Venció 08:30', 'Venció 07:00']);
  });

  it('dentro de Completadas va primero la de hoy sobre la de ayer (AC-E4-06)', () => {
    renderBoard([
      makeTask({
        id: 'ayer',
        title: 'Ayer 18:00',
        dueAt: at('2026-11-30T18:00:00'),
        confirmation: confirmation(at('2026-11-30T17:30:00')),
      }),
      makeTask({
        id: 'hoy',
        title: 'Hoy 09:00',
        dueAt: at('2026-12-01T09:00:00'),
        confirmation: confirmation(at('2026-12-01T08:50:00')),
      }),
    ]);

    expect(titlesIn('Completadas · 2')).toEqual(['Hoy 09:00', 'Ayer 18:00']);
  });
});

describe('Tablero · franja (R21)', () => {
  it('muestra insignia, título, lugar, responsables, «Hoy (2 de 5)» y la hora (AC-E4-07, D-19)', () => {
    renderBoard([
      makeTask({
        title: 'Check-in de participantes',
        place: 'Hall principal',
        dueAt: at('2026-12-01T10:00:00'),
        steps: makeSteps(5, 2),
        assignees: [ANA, LUIS],
      }),
    ]);

    const strip = screen.getByRole('link');
    expect(within(strip).getByText('En ejecución')).toBeTruthy();
    expect(within(strip).getByText('Check-in de participantes')).toBeTruthy();
    expect(within(strip).getByText('Hall principal')).toBeTruthy();
    expect(within(strip).getByText('Ana Torres, Luis Mena')).toBeTruthy();
    expect(within(strip).getByText('Hoy (2 de 5)')).toBeTruthy();
    expect(within(strip).getByText('10:00')).toBeTruthy();
  });

  it('una tarea sin responsables dice «Sin responsables» (AC-E4-08)', () => {
    renderBoard([makeTask({ assignees: [], dueAt: minutesFrom(NOW, 120) })]);

    expect(screen.getByText('Sin responsables')).toBeTruthy();
    expect(screen.getByText('No asignada')).toBeTruthy();
  });

  it('la franja es un enlace real al detalle (AC-E4-15, D-13)', () => {
    renderBoard([makeTask({ id: 'abc' })]);

    expect(screen.getByRole('link').getAttribute('href')).toBe('/tareas/abc');
  });

  it('«Próxima: n min» va en No asignada, Pendiente y En ejecución, no en Completada (AC-E4-09)', () => {
    const soon = minutesFrom(NOW, 20);
    renderBoard([
      makeTask({ id: 'a', title: 'Sin dueño', dueAt: soon, assignees: [] }),
      makeTask({ id: 'b', title: 'Pendiente', dueAt: soon }),
      makeTask({ id: 'c', title: 'En marcha', dueAt: soon, steps: makeSteps(3, 1) }),
      makeTask({ id: 'd', title: 'Hecha', dueAt: soon, confirmation: confirmation(minutesFrom(NOW, -1)) }),
    ]);

    // Las dos partes de la marca son elementos propios (D-07).
    expect(screen.getAllByText('Próxima:')).toHaveLength(3);
    expect(screen.getAllByText('20 min')).toHaveLength(3);
    const completed = screen.getByRole('region', { name: 'Completadas · 1' });
    expect(within(completed).queryByText('Próxima:')).toBeNull();
  });

  it('con una tarea a 25 min y otra a 45 min, solo la primera lleva «Próxima: 25 min» (D-06)', () => {
    renderBoard([
      makeTask({ id: 'a', title: 'A 25 minutos', dueAt: minutesFrom(NOW, 25) }),
      makeTask({ id: 'b', title: 'A 45 minutos', dueAt: minutesFrom(NOW, 45) }),
    ]);

    expect(screen.getAllByText('Próxima:')).toHaveLength(1);
    expect(screen.getByText('25 min')).toBeTruthy();
    expect(screen.queryByText('45 min')).toBeNull();
  });
});

describe('Indicador del tablero (R22, §7.11)', () => {
  const sample = (): Task[] => [
    makeTask({ id: 'v1', dueAt: minutesFrom(NOW, -30) }),
    makeTask({ id: 'e1', dueAt: minutesFrom(NOW, 90), steps: makeSteps(3, 1) }),
    makeTask({ id: 'e2', dueAt: minutesFrom(NOW, 95), steps: makeSteps(3, 2) }),
    makeTask({ id: 'p1', dueAt: minutesFrom(NOW, 100) }),
    makeTask({ id: 'p2', dueAt: minutesFrom(NOW, 110) }),
    makeTask({ id: 'p3', dueAt: minutesFrom(NOW, 120) }),
    makeTask({ id: 'n1', dueAt: minutesFrom(NOW, 130), assignees: [] }),
    makeTask({ id: 'c1', dueAt: minutesFrom(NOW, 140), confirmation: confirmation(minutesFrom(NOW, -5)) }),
  ];

  it('cuenta 1, 2, 3, 1, 1 en el orden de R19.3 y rellena la celda de Vencidas (AC-E4-10)', () => {
    renderBoard(sample());

    expect(indicatorCells()).toEqual([
      ['Vencidas', '1'],
      ['En ejecución', '2'],
      ['Pendientes', '3'],
      ['No asignadas', '1'],
      ['Completadas', '1'],
    ]);
    const list = screen.getByRole('list', { name: 'Resumen por estado' });
    const overdueCell = within(list).getAllByRole('listitem')[0]!;
    expect(overdueCell.className).toContain('board-indicator__cell--alert');
  });

  it('con 0 vencidas la celda es normal y dice «0» (AC-E4-10)', () => {
    renderBoard(sample().filter((task) => task.id !== 'v1'));

    const list = screen.getByRole('list', { name: 'Resumen por estado' });
    const overdueCell = within(list).getAllByRole('listitem')[0]!;
    expect(overdueCell.className).not.toContain('--alert');
    expect(indicatorCells()[0]).toEqual(['Vencidas', '0']);
  });

  it('un grupo vacío no se dibuja y su celda dice «0» (AC-E4-11)', () => {
    renderBoard(sample().filter((task) => task.id !== 'n1'));

    expect(sectionTitles().some((title) => title.startsWith('No asignadas'))).toBe(false);
    expect(indicatorCells()[3]).toEqual(['No asignadas', '0']);
  });

  it('los conteos coinciden con los grupos, que ignoran las archivadas (casos borde)', () => {
    renderBoard([...sample(), makeTask({ id: 'x', archivedAt: minutesFrom(NOW, -10) })]);

    const counts = indicatorCells().map(([, count]) => count);
    const titles = sectionTitles().map((title) => title.split(' · ')[1]);
    expect(counts).toEqual(titles);
  });
});
