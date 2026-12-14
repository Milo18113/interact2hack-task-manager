// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Task } from '../../domain';
import { Button, ChecklistItem, Dialog, DueSoonBadge, Field, Notice, ScreenState, StatusBadge, TaskStrip } from './index';
import { closeAfterExit } from './Dialog/closeAfterExit';

afterEach(cleanup);

const NOW = new Date('2026-12-01T09:35:00-05:00');
const TZ = 'America/Guayaquil';
const minutes = (value: number): Date => new Date(NOW.getTime() + value * 60_000);

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 't1',
    title: 'Check-in de participantes',
    dueAt: minutes(25),
    place: 'Hall principal',
    description: '',
    notes: '',
    steps: [1, 2, 3].map((order) => ({
      id: `p${order}`,
      order,
      text: `Paso ${order}`,
      checked: order === 1,
      checkedBy: null,
      checkedAt: null,
    })),
    assignees: [{ id: 'ana', name: 'Ana Torres' }],
    confirmation: null,
    archivedAt: null,
    ...overrides,
  };
}

describe('Button', () => {
  it('deshabilitado usa aria-disabled, sigue enfocable e ignora el clic (H-12, D-14)', () => {
    const onClick = vi.fn();
    render(
      <Button disabled aria-describedby="motivo" onClick={onClick}>
        Confirmar ejecución
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Confirmar ejecución' });
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.hasAttribute('disabled')).toBe(false);
    expect(button.getAttribute('aria-describedby')).toBe('motivo');
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('habilitado llama a onClick', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Guardar avance</Button>);
    fireEvent.click(screen.getByRole('button', { name: 'Guardar avance' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe('Field', () => {
  it('enlaza etiqueta, ayuda y error con el control (DESIGN.md §7.2)', () => {
    render(<Field label="Correo" help="Con el que ingresas." error="Escribe tu correo." />);
    const input = screen.getByLabelText('Correo');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    const describedBy = (input.getAttribute('aria-describedby') ?? '').split(' ');
    expect(describedBy).toHaveLength(2);
    expect(document.getElementById(describedBy[0] ?? '')?.textContent).toBe('Escribe tu correo.');
    expect(document.getElementById(describedBy[1] ?? '')?.textContent).toBe('Con el que ingresas.');
  });

  it('un campo opcional lo dice en la etiqueta (R13.1)', () => {
    render(<Field label="Observaciones" optional />);
    expect(screen.getByLabelText('Observaciones · opcional')).toBeTruthy();
  });
});

describe('StatusBadge', () => {
  it('siempre lleva texto visible y el icono es decorativo (principio 4, D-04)', () => {
    const { container } = render(<StatusBadge status="overdue" />);
    expect(screen.getByText('Vencida')).toBeTruthy();
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('«Próxima: 25 min» va en dos partes que no se cortan por dentro (D-07)', () => {
    const { container } = render(<DueSoonBadge minutes={25} />);
    const parts = [...container.querySelectorAll('.badge__part')].map((part) => part.textContent);
    expect(parts).toEqual(['Próxima:', '25 min']);
  });
});

describe('TaskStrip', () => {
  const renderStrip = (task: Task, variant: 'student' | 'board') =>
    render(
      <MemoryRouter>
        <TaskStrip task={task} now={NOW} timeZone={TZ} variant={variant} />
      </MemoryRouter>,
    );

  it('es un enlace real al detalle y su nombre accesible es el título (D-13, H-11)', () => {
    renderStrip(makeTask(), 'student');
    const link = screen.getByRole('link', { name: 'Check-in de participantes' });
    expect(link.getAttribute('href')).toBe('/tareas/t1');
  });

  it('con 25 min muestra «Próxima» y la fecha en palabras con la hora a la derecha (D-06, D-19)', () => {
    renderStrip(makeTask(), 'student');
    expect(screen.getByText('Próxima:')).toBeTruthy();
    expect(screen.getByText('25 min')).toBeTruthy();
    expect(screen.getByText('Hoy')).toBeTruthy();
    expect(screen.getByText('10:00')).toBeTruthy();
  });

  it('con 45 min no muestra «Próxima» (D-06)', () => {
    renderStrip(makeTask({ dueAt: minutes(45) }), 'student');
    expect(screen.queryByText('Próxima:')).toBeNull();
  });

  it('en el tablero la fecha lleva el avance: «Hoy (1 de 3)»', () => {
    renderStrip(makeTask(), 'board');
    expect(screen.getByText('Hoy (1 de 3)')).toBeTruthy();
  });

  it('una vencida dice «Venció» y no lleva «Próxima»', () => {
    renderStrip(makeTask({ dueAt: minutes(-65) }), 'student');
    expect(screen.getByText('Venció')).toBeTruthy();
    expect(screen.getAllByText('Vencida').length).toBeGreaterThan(0);
    expect(screen.queryByText('Próxima:')).toBeNull();
  });

  it('sin responsables el tablero dice «Sin responsables» (R21)', () => {
    renderStrip(makeTask({ assignees: [] }), 'board');
    expect(screen.getByText('Sin responsables')).toBeTruthy();
  });

  it('una completada del estudiante dice quién confirmó y a qué hora (R11.4)', () => {
    renderStrip(makeTask({ confirmation: { by: { id: 'luis', name: 'Luis Mena' }, at: minutes(-5) } }), 'student');
    expect(screen.getByText('Confirmó Luis Mena · 09:30')).toBeTruthy();
  });
});

describe('ChecklistItem', () => {
  it('la casilla se llama «Paso n: texto» y avisa el cambio (spec 01 §4.3)', () => {
    const onChange = vi.fn();
    render(<ChecklistItem number={2} text="Conectar los lectores de QR" checked={false} onChange={onChange} />);
    const box = screen.getByRole('checkbox', { name: 'Paso 2: Conectar los lectores de QR' });
    fireEvent.click(box);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('en solo lectura la casilla queda deshabilitada (R12.3)', () => {
    render(<ChecklistItem number={1} text="Paso" checked readOnly />);
    expect(screen.getByRole('checkbox').hasAttribute('disabled')).toBe(true);
  });
});

describe('Notice', () => {
  it('lleva role status por defecto y alert cuando se pide (§7.7)', () => {
    render(
      <>
        <Notice tone="lime" icon="play" title="Nueva tarea para ti" />
        <Notice tone="red" icon="alert" role="alert" title="Tarea vencida" />
      </>,
    );
    expect(screen.getByRole('status')).toBeTruthy();
    expect(screen.getByRole('alert')).toBeTruthy();
  });
});

describe('Dialog', () => {
  // jsdom no implementa <dialog>.showModal/close; este doble basta para comprobar nuestra lógica.
  it('se abre y se cierra con la propiedad `open`, y avisa cuando el navegador lo cierra con Esc', () => {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };
    const onClose = vi.fn();
    const { container, rerender } = render(
      <Dialog open={false} onClose={onClose} title="¿Confirmar la ejecución?" actions={<Button>Aún no</Button>}>
        Quedará registrada a tu nombre.
      </Dialog>,
    );
    const dialog = container.querySelector('dialog');
    expect(dialog?.hasAttribute('open')).toBe(false);

    rerender(
      <Dialog open onClose={onClose} title="¿Confirmar la ejecución?" actions={<Button>Aún no</Button>}>
        Quedará registrada a tu nombre.
      </Dialog>,
    );
    expect(dialog?.hasAttribute('open')).toBe(true);
    expect(dialog?.getAttribute('aria-labelledby')).toBeTruthy();

    // Esc: el navegador cierra el diálogo y dispara `close` mientras `open` sigue siendo true.
    dialog?.removeAttribute('open');
    fireEvent(dialog as HTMLDialogElement, new Event('close'));
    expect(onClose).toHaveBeenCalledTimes(1);

    // Cierre por el dueño (open → false): no vuelve a avisar.
    rerender(
      <Dialog open={false} onClose={onClose} title="¿Confirmar la ejecución?" actions={<Button>Aún no</Button>} />,
    );
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('Esqueletos con forma (spec 12, L-09)', () => {
  it('dibujan la forma pedida con el nombre accesible «Cargando»', () => {
    const { container, rerender } = render(<ScreenState kind="loading" shape="notice" count={3} />);
    expect(screen.getByRole('status', { name: 'Cargando' })).toBeTruthy();
    expect(container.querySelectorAll('.skeleton--notice')).toHaveLength(3);

    rerender(<ScreenState kind="loading" shape="detail" count={4} />);
    expect(container.querySelectorAll('.skeleton--step')).toHaveLength(4);
    expect(container.querySelectorAll('.skeleton--plain')).toHaveLength(1);

    // Sin forma: franjas, como antes.
    rerender(<ScreenState kind="loading" count={2} />);
    expect(container.querySelectorAll('.skeleton')).toHaveLength(2);
    expect(container.querySelectorAll('.skeleton--notice, .skeleton--step')).toHaveLength(0);
  });
});

describe('closeAfterExit (spec 12, L-07)', () => {
  function fakeDialog(animations: Animation[] | undefined) {
    const dialog = document.createElement('dialog');
    dialog.close = vi.fn();
    if (animations) dialog.getAnimations = () => animations;
    return dialog;
  }

  it('sin animaciones (jsdom, movimiento reducido) cierra en el acto', () => {
    const dialog = fakeDialog(undefined);
    closeAfterExit(dialog);
    expect(dialog.close).toHaveBeenCalledTimes(1);
    expect(dialog.hasAttribute('data-closing')).toBe(false);
  });

  it('con salida animada marca data-closing y cierra cuando termina', async () => {
    let finish: () => void = () => {};
    const finished = new Promise<Animation>((resolve) => {
      finish = () => resolve({} as Animation);
    });
    const dialog = fakeDialog([{ finished } as Animation]);
    closeAfterExit(dialog);
    expect(dialog.hasAttribute('data-closing')).toBe(true);
    expect(dialog.close).not.toHaveBeenCalled();
    finish();
    await finished;
    await Promise.resolve();
    expect(dialog.close).toHaveBeenCalledTimes(1);
  });

  it('si se vuelve a abrir a mitad de la salida, no se cierra', async () => {
    let finish: () => void = () => {};
    const finished = new Promise<Animation>((resolve) => {
      finish = () => resolve({} as Animation);
    });
    const dialog = fakeDialog([{ finished } as Animation]);
    const cancel = closeAfterExit(dialog);
    cancel();
    expect(dialog.hasAttribute('data-closing')).toBe(false);
    finish();
    await finished;
    await Promise.resolve();
    expect(dialog.close).not.toHaveBeenCalled();
  });
});
