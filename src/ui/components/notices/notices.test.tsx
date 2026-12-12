// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ServicesProvider } from '../../../app/ServicesProvider';
import { pickUrgencyPhrase } from '../../../domain';
import type { UrgencySignal as UrgencySignalData } from '../../../domain';
import { BellSlot } from '../../layout/BellSlot';
import { StudentNoticesContext } from '../../layout/studentNoticesContext';
import type { StudentNoticesValue } from '../../layout/studentNoticesContext';
import { createHarness, renderAs } from '../../pages/tasks/executionHarness';
import { NoticesPanel } from './NoticesPanel';
import { UrgencySignal } from './UrgencySignal';

afterEach(cleanup);

function signalOf(overdue: number, dueSoon: number, dueSoonMinutes: number | null, fresh: number): UrgencySignalData {
  const counts = { overdue, dueSoon, dueSoonMinutes, fresh };
  const phrase = pickUrgencyPhrase(counts);
  if (phrase === null) throw new Error('sin urgencia no hay Señal');
  return { ...counts, phrase };
}

describe('Señal de urgencia: una frase por caso (AC-E5-18 a AC-E5-23, spec 01 §4.4)', () => {
  const cases: Array<[string, UrgencySignalData, string, string, string]> = [
    ['solo próxima', signalOf(0, 1, 25, 0), '¡Pilas!', '1 en 25 min', '¡Pilas! 1 tarea vence en 25 minutos. Abrir avisos'],
    ['solo vencida', signalOf(1, 0, null, 0), '¡Vamos!', '1 vencida', '¡Vamos! 1 tarea vencida. Abrir avisos'],
    [
      '3 o más vencidas mandan sobre la mezcla',
      signalOf(3, 0, null, 1),
      '¡Sin pánico!',
      '3 vencidas · 1 nueva',
      '¡Sin pánico! 3 tareas vencidas y 1 tarea nueva. Abrir avisos',
    ],
    [
      'más de un tipo',
      signalOf(1, 1, 25, 2),
      '¡Sigamos!',
      '1 vencida · 1 en 25 min · 2 nuevas',
      '¡Sigamos! 1 tarea vencida, 1 tarea vence en 25 minutos y 2 tareas nuevas. Abrir avisos',
    ],
    ['varias próximas', signalOf(0, 2, 10, 0), '¡Pilas!', '2 por vencer', '¡Pilas! 2 tareas por vencer. Abrir avisos'],
    ['una nueva', signalOf(0, 0, null, 1), '¡Nueva!', '1 nueva', '¡Nueva! 1 tarea nueva. Abrir avisos'],
    ['varias nuevas', signalOf(0, 0, null, 2), '¡Nuevas!', '2 nuevas', '¡Nuevas! 2 tareas nuevas. Abrir avisos'],
  ];

  it.each(cases)('%s', (_name, signal, phrase, detail, accessibleName) => {
    render(<UrgencySignal signal={signal} onOpen={() => undefined} />);
    const button = screen.getByRole('button', { name: accessibleName });
    expect(button.querySelector('.signal__phrase')?.textContent).toBe(phrase);
    expect(button.querySelector('.signal__detail')?.textContent).toBe(detail);
  });

  it('cada segmento del detalle es una pieza que no se corta por dentro (AC-E5-30, D-07)', () => {
    render(<UrgencySignal signal={signalOf(1, 1, 25, 2)} onOpen={() => undefined} />);
    const segments = [...document.querySelectorAll('.signal__segment')].map((segment) => segment.textContent);
    expect(segments).toEqual(['1 vencida ·', '1 en 25 min ·', '2 nuevas']);
  });

  it('es un botón, el «›» es decorativo y al activarla entrega el botón para devolverle el foco (AC-E5-24)', () => {
    const onOpen = vi.fn();
    render(<UrgencySignal signal={signalOf(1, 0, null, 0)} onOpen={onOpen} />);
    const button = screen.getByRole('button', { name: /Abrir avisos/ });
    expect(button.tagName).toBe('BUTTON');
    expect(button.getAttribute('type')).toBe('button');
    expect(button.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    fireEvent.click(button);
    expect(onOpen).toHaveBeenCalledWith(button);
  });
});

function noticesValue(overrides: Partial<StudentNoticesValue> = {}): StudentNoticesValue {
  return {
    notices: [],
    unreadCount: 0,
    status: 'ready',
    isOpen: false,
    openPanel: vi.fn(),
    closePanel: vi.fn(),
    refresh: vi.fn(async () => undefined),
    ...overrides,
  };
}

describe('Campana y contador (AC-E5-31, AC-E5-32, D-17)', () => {
  const renderBell = (value: StudentNoticesValue) =>
    render(
      <StudentNoticesContext.Provider value={value}>
        <BellSlot />
      </StudentNoticesContext.Provider>,
    );

  it('con 3 sin leer muestra «3» y se anuncia «Avisos, 3 sin leer»', () => {
    renderBell(noticesValue({ unreadCount: 3 }));
    const bell = screen.getByRole('button', { name: 'Avisos, 3 sin leer' });
    expect(bell.querySelector('.bell__count')?.textContent).toBe('3');
  });

  it('con más de 9 dice «9+»', () => {
    renderBell(noticesValue({ unreadCount: 12 }));
    expect(screen.getByRole('button', { name: 'Avisos, 12 sin leer' }).querySelector('.bell__count')?.textContent).toBe('9+');
  });

  it('con 0 no hay contador y el nombre es solo «Avisos»', () => {
    renderBell(noticesValue({ unreadCount: 0 }));
    expect(screen.getByRole('button', { name: 'Avisos' }).querySelector('.bell__count')).toBeNull();
  });

  it('abre el Panel entregando el botón (para devolverle el foco)', () => {
    const value = noticesValue({ unreadCount: 1 });
    renderBell(value);
    const bell = screen.getByRole('button', { name: /Avisos/ });
    fireEvent.click(bell);
    expect(value.openPanel).toHaveBeenCalledWith(bell);
  });
});

describe('Panel de avisos (R26, spec 01 §4.5 y §4.6)', () => {
  it.each(['loading', 'error'] as const)('el estado %s no se anuncia como un historial vacío', (status) => {
    const harness = createHarness();
    const retry = vi.fn();
    render(
      <ServicesProvider services={harness.services}>
        <NoticesPanel open notices={[]} status={status} onRetry={retry}
          onClose={() => undefined} triggerRef={createRef<HTMLElement>()} />
      </ServicesProvider>,
    );
    const panel = within(screen.getByRole('dialog', { name: 'Avisos' }));
    expect(panel.queryByText('Todavía no tienes avisos.')).toBeNull();
    if (status === 'loading') expect(panel.getByRole('status', { name: 'Cargando' })).toBeTruthy();
    else {
      fireEvent.click(panel.getByRole('button', { name: 'Reintentar' }));
      expect(retry).toHaveBeenCalledOnce();
    }
  });

  it('sin avisos dice «Todavía no tienes avisos.» (AC-E5-35)', () => {
    const harness = createHarness();
    render(
      <ServicesProvider services={harness.services}>
        <NoticesPanel open notices={[]} status="ready" onRetry={() => undefined}
          onClose={() => undefined} triggerRef={createRef<HTMLElement>()} />
      </ServicesProvider>,
    );
    expect(within(screen.getByRole('dialog', { name: 'Avisos' })).getByText('Todavía no tienes avisos.')).toBeTruthy();
  });

  it('Ana ve todos sus avisos, del más reciente al más antiguo y cada uno con su hora (AC-E5-33, AC-E5-34)', async () => {
    const harness = createHarness();
    await renderAs(harness, 'ana.torres@ejemplo.edu', '/mis-tareas');
    const bell = await screen.findByRole('button', { name: /^Avisos, \d+ sin leer$/ });
    // 3 sin leer del seed (nueva, completada por otro, vencida) + la «próxima a vencer» que crea la sincronización.
    expect(bell.getAttribute('aria-label')).toBe('Avisos, 4 sin leer');
    expect(bell.querySelector('.bell__count')?.textContent).toBe('4');

    fireEvent.click(bell);
    const panel = await screen.findByRole('dialog', { name: 'Avisos' });
    const items = within(panel).getAllByRole('listitem');
    expect(items).toHaveLength(8);
    expect(items.map((item) => item.querySelector('.notice__title')?.textContent)).toEqual([
      'Próxima a vencer',
      'Nueva tarea para ti',
      'Cambió la hora',
      'Tarea vencida',
      'Completada por otra persona',
      'Nueva tarea para ti',
      'Ya no es tuya',
      'Ya no es tuya',
    ]);
    expect(items[0]?.querySelector('.notice__time')?.textContent).toBe('Hoy · 09:35');
    expect(items[6]?.querySelector('.notice__time')?.textContent).toBe('Ayer · 09:35');
  });

  it('cada tipo lleva su texto y su color; solo la vencida se anuncia con role="alert" (AC-E5-04, D-16)', async () => {
    const harness = createHarness();
    await renderAs(harness, 'ana.torres@ejemplo.edu', '/mis-tareas');
    fireEvent.click(await screen.findByRole('button', { name: /^Avisos, \d+ sin leer$/ }));
    const panel = await screen.findByRole('dialog', { name: 'Avisos' });

    expect(within(panel).getByText('«Check-in de participantes» vence en 25 min · faltan 2 pasos')).toBeTruthy();
    expect(within(panel).getByText('«Preparar el desayuno del sábado» · Cafetería del campus · Mañana 09:35')).toBeTruthy();
    expect(within(panel).getByText('«Check-in de participantes» ahora vence hoy a las 10:00')).toBeTruthy();
    expect(within(panel).getByText('«Preparar la sala de mentorías del Reto 02» venció a las 08:30. Todavía puedes completarla.')).toBeTruthy();
    expect(within(panel).getByText('Sofía Ruiz completó «Repartir kits de bienvenida» · 08:00')).toBeTruthy();
    expect(within(panel).getByText('Te retiraron de «Montar el audio del teatro»')).toBeTruthy();
    expect(within(panel).getByText('Se archivó «Cotizar el catering del domingo». Ya no aparece en tu lista.')).toBeTruthy();

    // El color del borde y el del icono salen de la misma clase de tono (D-16).
    const toneOf = (title: string): string[] =>
      [...panel.querySelectorAll('.notice')]
        .filter((notice) => notice.querySelector('.notice__title')?.textContent === title)
        .map((notice) => [...notice.classList].find((name) => name.startsWith('notice--')) ?? '');
    expect(toneOf('Próxima a vencer')).toEqual(['notice--amber']);
    expect(toneOf('Tarea vencida')).toEqual(['notice--red']);
    expect(toneOf('Completada por otra persona')).toEqual(['notice--gray']);
    expect(toneOf('Cambió la hora')).toEqual(['notice--purple']);
    expect(toneOf('Nueva tarea para ti')).toEqual(['notice--lime', 'notice--lime']);

    const alerts = within(panel).getAllByRole('alert');
    expect(alerts).toHaveLength(1);
    expect(alerts[0]?.textContent).toContain('Tarea vencida');
  });

  it('al abrirlo los avisos quedan leídos: el contador desaparece y no vuelve al recargar (AC-E5-33, D-17)', async () => {
    const harness = createHarness();
    await renderAs(harness, 'ana.torres@ejemplo.edu', '/mis-tareas');
    fireEvent.click(await screen.findByRole('button', { name: 'Avisos, 4 sin leer' }));
    await screen.findByRole('dialog', { name: 'Avisos' });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Avisos' }).querySelector('.bell__count')).toBeNull());
    expect(await harness.services.notices.countUnread()).toBe(0);
  });

  it('los avisos de otro estudiante no se tocan: cada aviso es de un estudiante (AC-E5-37)', async () => {
    const harness = createHarness();
    await renderAs(harness, 'ana.torres@ejemplo.edu', '/mis-tareas');
    fireEvent.click(await screen.findByRole('button', { name: /^Avisos, \d+ sin leer$/ }));
    await screen.findByRole('dialog', { name: 'Avisos' });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Avisos' })).toBeTruthy());

    await harness.services.auth.signOut();
    await harness.services.auth.signIn('luis.mena@ejemplo.edu', 'demo1234');
    expect(await harness.services.notices.countUnread()).toBeGreaterThan(0);
  });

  it('el botón × cierra el Panel y el foco vuelve a la Campana (AC-E5-36)', async () => {
    const harness = createHarness();
    await renderAs(harness, 'ana.torres@ejemplo.edu', '/mis-tareas');
    const bell = await screen.findByRole('button', { name: /^Avisos, \d+ sin leer$/ });
    fireEvent.click(bell);
    const panel = await screen.findByRole('dialog', { name: 'Avisos' });
    expect(document.activeElement?.id).toBe('notices-panel-title');

    fireEvent.click(within(panel).getByRole('button', { name: 'Cerrar avisos' }));
    await waitFor(() => expect(panel.hasAttribute('open')).toBe(false));
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Avisos' })));
  });

  it('si la Señal desaparece al leer las nuevas, el foco vuelve a la Campana (AC-E5-26)', async () => {
    const harness = createHarness();
    // Camila no tiene tareas vencidas ni próximas: solo una nueva, así que la Señal se va al leerla.
    await harness.services.auth.signIn('daniela.cruz@ejemplo.edu', 'demo1234');
    const camila = await harness.services.users.createStudent({
      name: 'Camila Pinto',
      email: 'camila.pinto@ejemplo.edu',
      phone: '098 000 0000',
      initialPassword: 'demo1234',
    });
    await harness.services.tasks.create({
      title: 'Guiar a los mentores',
      dueAt: new Date('2026-12-02T10:00:00-05:00'),
      place: 'Aula 301',
      steps: [{ text: 'Recibirlos en la entrada' }],
      assigneeIds: [camila],
    });
    await harness.services.auth.signOut();

    await renderAs(harness, 'camila.pinto@ejemplo.edu', '/mis-tareas');
    const signal = await screen.findByRole('button', { name: '¡Nueva! 1 tarea nueva. Abrir avisos' });
    fireEvent.click(signal);
    const panel = await screen.findByRole('dialog', { name: 'Avisos' });
    await waitFor(() => expect(screen.queryByRole('button', { name: /Abrir avisos/ })).toBeNull());

    panel.removeAttribute('open');
    fireEvent(panel, new Event('close'));
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Avisos' })));
  });
});
