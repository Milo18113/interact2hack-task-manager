// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { useEffect, useState } from 'react';
import { createMemoryRouter, RouterProvider, useParams } from 'react-router-dom';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { ServicesProvider } from '../../../app/ServicesProvider';
import type { Services } from '../../../app/services';
import { useServices } from '../../../app/servicesContext';
import { AppError } from '../../../application/errors';
import { computeProgress, computeStatus } from '../../../domain';
import type { Task } from '../../../domain';
import { createMemoryServices, createMemoryStorage, DEMO_PASSWORD } from '../../../infrastructure/memory';
import { FlashNotice } from '../../components';
import { AdminTaskActions } from './AdminTaskActions';
import { TaskFormPage } from './TaskFormPage';

afterEach(cleanup);

// jsdom no implementa <dialog>.showModal/close; este doble basta para comprobar nuestra lógica.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
});

const NOW = new Date('2026-12-01T09:35:00-05:00');
const TZ = 'America/Guayaquil';
const ADMIN = 'daniela.cruz@ejemplo.edu';

/**
 * Detalle mínimo de `/tareas/:id`: lo que E3 dibujará, reducido a un aviso «hecho» y a las acciones
 * del administrador que escribe E2.
 */
function DetailStub() {
  const { id = '' } = useParams();
  const { tasks } = useServices();
  const [task, setTask] = useState<Task | null>(null);
  useEffect(() => {
    void tasks.getById(id).then(setTask);
  }, [tasks, id]);
  return (
    <div>
      <FlashNotice />
      <p>pantalla detalle</p>
      {task ? <AdminTaskActions task={task} onReopened={() => {}} /> : null}
    </div>
  );
}

async function setup(path: string) {
  const memory = createMemoryServices({ storage: createMemoryStorage(), clock: { now: () => NOW }, timeZone: TZ });
  const services = {
    dataSource: 'memory',
    clock: { now: () => NOW },
    timeZone: TZ,
    auth: memory.auth,
    users: memory.users,
    tasks: memory.tasks,
    notices: memory.notices,
    places: memory.places,
  } satisfies Services;
  await services.auth.signIn(ADMIN, DEMO_PASSWORD);
  const router = createMemoryRouter(
    [
      { path: '/tareas/nueva', element: <TaskFormPage /> },
      { path: '/tareas/:id/editar', element: <TaskFormPage /> },
      { path: '/tareas/:id', element: <DetailStub /> },
      {
        path: '/tablero',
        element: (
          <div>
            <FlashNotice />
            <p>pantalla tablero</p>
          </div>
        ),
      },
    ],
    { initialEntries: [path] },
  );
  render(
    <ServicesProvider services={services}>
      <RouterProvider router={router} />
    </ServicesProvider>,
  );
  return { services, router };
}

async function boardTask(services: Services, title: string): Promise<Task> {
  const found = (await services.tasks.listForBoard()).find((task) => task.title === title);
  if (!found) throw new Error(`El seed no trae «${title}».`);
  return found;
}

const fill = (label: string, value: string): void => {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
};

describe('Lugares del evento (spec 09)', () => {
  it('muestra el catálogo en orden, filtra y permite elegir con el teclado', async () => {
    await setup('/tareas/nueva');
    const combo = await screen.findByRole('combobox', { name: 'Lugar o aula' });
    fireEvent.focus(combo);
    await waitFor(() => expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Casa Blanca', 'Patio interno Da Vinci', 'Salón Azul', 'Teatro Calderón', 'Teatro Shakespeare',
    ]));
    fireEvent.change(combo, { target: { value: 'tea' } });
    expect(screen.getAllByRole('option').map((option) => option.textContent))
      .toEqual(['Teatro Calderón', 'Teatro Shakespeare']);
    fireEvent.keyDown(combo, { key: 'ArrowDown' });
    expect(screen.getByRole('option', { name: 'Teatro Calderón' }).getAttribute('aria-selected')).toBe('true');
    fireEvent.keyDown(combo, { key: 'Enter' });
    expect((combo as HTMLInputElement).value).toBe('Teatro Calderón');
    expect(combo.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(combo);
    fireEvent.keyDown(combo, { key: 'Escape' });
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('agrega, rechaza duplicados y quita del catálogo sin modificar el lugar de la tarea', async () => {
    const { services, router } = await setup('/tareas/nueva');
    const task = await services.tasks.create({
      title: 'Llaves', dueAt: NOW, place: 'Casa Blanca',
      steps: [{ text: 'Pedir las llaves' }], assigneeIds: [],
    });
    await router.navigate(`/tareas/${task}/editar`);
    const pencil = await screen.findByRole('button', { name: 'Editar lugares' });
    fireEvent.click(pencil);
    const dialog = await screen.findByRole<HTMLDialogElement>('dialog', { name: 'Editar lugares' });
    await within(dialog).findByRole('button', { name: 'Quitar Casa Blanca' });
    const name = within(dialog).getByRole('textbox', { name: 'Nuevo lugar' });
    expect(document.activeElement).toBe(name);
    fireEvent.change(name, { target: { value: 'salón azul' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Agregar' }));
    await within(dialog).findByText('Ya hay un lugar con ese nombre.');
    fireEvent.change(name, { target: { value: 'Coliseo' } });
    fireEvent.keyDown(name, { key: 'Enter' });
    await within(dialog).findByRole('button', { name: 'Quitar Coliseo' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Quitar Casa Blanca' }));
    await waitFor(() => expect(within(dialog).queryByText('Casa Blanca')).toBeNull());
    expect(document.activeElement).toBe(name);
    expect((await services.tasks.getById(task))?.place).toBe('Casa Blanca');
    fireEvent.pointerDown(dialog, { clientX: 10, clientY: 10 });
    fireEvent.click(dialog, { clientX: 10, clientY: 10 });
    await waitFor(() => expect(document.activeElement).toBe(pencil));
    fireEvent.focus(screen.getByRole('combobox', { name: 'Lugar o aula' }));
    expect(screen.getByRole('option', { name: 'Coliseo' })).toBeTruthy();
    expect(screen.queryByRole('option', { name: 'Casa Blanca' })).toBeNull();
  });

  it('recupera la lista cuando se pierde la respuesta de un alta aplicada', async () => {
    const { services } = await setup('/tareas/nueva');
    const add = services.places.add.bind(services.places);
    vi.spyOn(services.places, 'add').mockImplementationOnce(async (name) => {
      await add(name);
      throw new AppError('red');
    });
    fireEvent.click(await screen.findByRole('button', { name: 'Editar lugares' }));
    const dialog = within(await screen.findByRole('dialog', { name: 'Editar lugares' }));
    await dialog.findByRole('button', { name: 'Quitar Casa Blanca' });
    fireEvent.change(dialog.getByRole('textbox', { name: 'Nuevo lugar' }), { target: { value: 'Coliseo' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Agregar' }));
    expect(await dialog.findByRole('button', { name: 'Quitar Coliseo' })).toBeTruthy();
  });
});

describe('Crear tarea (AC-E2-01, 02, 05, 06, 07, 21)', () => {
  it('guarda una tarea válida con dos responsables y vuelve al tablero con el aviso (AC-E2-01)', async () => {
    const { services, router } = await setup('/tareas/nueva');
    await screen.findByLabelText('Título');

    fill('Título', '  Armar la mesa de registro ');
    fill('Fecha de vencimiento', '2026-12-02');
    fill('Hora de vencimiento', '10:00');
    fill('Lugar o aula', 'Hall principal');
    fill('Descripción (opcional)', 'Pedir las llaves en recepción antes de las 7:00');
    fill('Describe el paso 1', 'Traer las mesas');
    fireEvent.click(screen.getByRole('button', { name: 'Agregar paso' }));
    fill('Describe el paso 2', 'Colocar los letreros');
    fireEvent.click(screen.getByRole('checkbox', { name: /Ana Torres/ }));
    fireEvent.click(screen.getByRole('checkbox', { name: /Luis Mena/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Crear tarea' }));

    await waitFor(() => expect(router.state.location.pathname).toBe('/tablero'));
    expect((await screen.findByText('Creaste «Armar la mesa de registro».'))).toBeTruthy();

    const created = await boardTask(services, 'Armar la mesa de registro');
    expect(created.place).toBe('Hall principal');
    expect(created.description).toBe('Pedir las llaves en recepción antes de las 7:00');
    expect(await services.places.list()).toHaveLength(5);
    expect(created.steps.map((step) => step.text)).toEqual(['Traer las mesas', 'Colocar los letreros']);
    expect(created.assignees.map((assignee) => assignee.name).sort()).toEqual(['Ana Torres', 'Luis Mena']);
    // Mañana a las 10:00 (hora del campus): pendiente, con «0 de 2».
    expect(created.dueAt.toISOString()).toBe('2026-12-02T15:00:00.000Z');
    expect(computeStatus(created, NOW)).toBe('pending');
    expect(computeProgress(created)).toMatchObject({ checked: 0, total: 2 });
  });

  it('sin título, fecha ni lugar muestra el error bajo cada campo y no crea la tarea (AC-E2-02)', async () => {
    const { services, router } = await setup('/tareas/nueva');
    await screen.findByLabelText('Título');
    const before = (await services.tasks.listForBoard()).length;

    fireEvent.click(screen.getByRole('button', { name: 'Crear tarea' }));

    expect(await screen.findByText('Escribe un título.')).toBeTruthy();
    expect(screen.getByText('Elige la fecha y la hora de vencimiento.')).toBeTruthy();
    expect(screen.getByText('Escribe el lugar o aula.')).toBeTruthy();
    // El foco va al primer campo con error.
    expect(document.activeElement).toBe(screen.getByLabelText('Título'));
    expect(router.state.location.pathname).toBe('/tareas/nueva');
    expect((await services.tasks.listForBoard()).length).toBe(before);

    // El error se va solo cuando el campo queda bien.
    fill('Título', 'Algo');
    expect(screen.queryByText('Escribe un título.')).toBeNull();
  });

  it('un paso con solo espacios no se guarda y dice cuál es (AC-E2-05)', async () => {
    const { router } = await setup('/tareas/nueva');
    await screen.findByLabelText('Título');
    fill('Título', 'Algo');
    fill('Fecha de vencimiento', '2026-12-02');
    fill('Hora de vencimiento', '10:00');
    fill('Lugar o aula', 'Hall');
    fill('Describe el paso 1', '   ');
    fireEvent.click(screen.getByRole('button', { name: 'Crear tarea' }));

    expect(await screen.findByText('Escribe el paso 1 o quítalo.')).toBeTruthy();
    expect(router.state.location.pathname).toBe('/tareas/nueva');
  });

  it('sin responsables la tarea se crea No asignada (AC-E2-06)', async () => {
    const { services, router } = await setup('/tareas/nueva');
    await screen.findByLabelText('Título');
    fill('Título', 'Rotular las puertas');
    fill('Fecha de vencimiento', '2026-12-02');
    fill('Hora de vencimiento', '10:00');
    fill('Lugar o aula', 'Pasillo A');
    fill('Describe el paso 1', 'Imprimir los rótulos');
    fireEvent.click(screen.getByRole('button', { name: 'Crear tarea' }));

    await waitFor(() => expect(router.state.location.pathname).toBe('/tablero'));
    const created = await boardTask(services, 'Rotular las puertas');
    expect(created.assignees).toHaveLength(0);
    expect(computeStatus(created, NOW)).toBe('unassigned');
  });

  it('el Selector no ofrece administradores ni estudiantes dados de baja (AC-E2-07, D-23)', async () => {
    await setup('/tareas/nueva');
    await screen.findByLabelText('Título');
    expect(screen.getByText('Ana Torres')).toBeTruthy();
    expect(screen.queryByText('Diego Salazar')).toBeNull();
    expect(screen.queryByText('Daniela Cruz')).toBeNull();
    expect(screen.queryByText('Marco Vega')).toBeNull();
  });

  it('una fecha pasada avisa antes de guardar y la tarea nace Vencida (AC-E2-21)', async () => {
    const { services, router } = await setup('/tareas/nueva');
    await screen.findByLabelText('Título');
    fill('Título', 'Recoger la basura');
    fill('Fecha de vencimiento', '2026-12-01');
    fill('Hora de vencimiento', '08:00');
    expect(screen.getByText('Esta fecha ya pasó: la tarea aparecerá como vencida.')).toBeTruthy();
    fill('Lugar o aula', 'Patio');
    fill('Describe el paso 1', 'Sacar las bolsas');
    fireEvent.click(screen.getByRole('button', { name: 'Crear tarea' }));

    await waitFor(() => expect(router.state.location.pathname).toBe('/tablero'));
    expect(computeStatus(await boardTask(services, 'Recoger la basura'), NOW)).toBe('overdue');
  });

  it('no existe ningún campo de categoría (AC-E2-20)', async () => {
    await setup('/tareas/nueva');
    await screen.findByLabelText('Título');
    expect(screen.queryByLabelText(/categor/i)).toBeNull();
  });

  it('si guardar falla muestra el error y «Reintentar» lo vuelve a intentar sin perder lo escrito', async () => {
    const { services, router } = await setup('/tareas/nueva');
    vi.spyOn(services.tasks, 'create').mockRejectedValueOnce(new AppError('red'));
    await screen.findByLabelText('Título');
    fill('Título', 'Armar el escenario');
    fill('Fecha de vencimiento', '2026-12-02');
    fill('Hora de vencimiento', '10:00');
    fill('Lugar o aula', 'Teatro');
    fill('Describe el paso 1', 'Montar las vigas');
    fireEvent.click(screen.getByRole('button', { name: 'Crear tarea' }));

    const alert = await screen.findByRole('alert');
    expect(within(alert).getByText('No se pudo guardar la tarea')).toBeTruthy();
    expect(within(alert).getByText('No hay conexión. Revisa tu internet e inténtalo otra vez.')).toBeTruthy();
    expect((screen.getByLabelText('Título') as HTMLInputElement).value).toBe('Armar el escenario');

    fireEvent.click(within(alert).getByRole('button', { name: 'Reintentar' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/tablero'));
  });

  it('si la base rechaza la tarea por no tener pasos, lo muestra como error de la lista (AC-E2-04)', async () => {
    const { services } = await setup('/tareas/nueva');
    vi.spyOn(services.tasks, 'create').mockRejectedValueOnce(new AppError('sin_pasos'));
    await screen.findByLabelText('Título');
    fill('Título', 'Algo');
    fill('Fecha de vencimiento', '2026-12-02');
    fill('Hora de vencimiento', '10:00');
    fill('Lugar o aula', 'Hall');
    fill('Describe el paso 1', 'Hacer algo');
    fireEvent.click(screen.getByRole('button', { name: 'Crear tarea' }));
    expect(await screen.findByText('Agrega al menos un paso.')).toBeTruthy();
  });
});

describe('Editar y reagendar (AC-E2-12, 13, 15)', () => {
  it('reagendar una Vencida con avance la recalcula según R9 (AC-E2-13)', async () => {
    const { services, router } = await setup('/');
    const overdue = await boardTask(services, 'Preparar la sala de mentorías del Reto 02');
    expect(computeStatus(overdue, NOW)).toBe('overdue');
    await router.navigate(`/tareas/${overdue.id}/editar`);

    await screen.findByLabelText('Título');
    // Con la fecha original (ya pasada) el campo avisa que seguiría vencida.
    expect(screen.getByText('Esta fecha ya pasó: la tarea aparecerá como vencida.')).toBeTruthy();
    fill('Fecha de vencimiento', '2026-12-01');
    fill('Hora de vencimiento', '11:35');
    expect(screen.getByText('Con la nueva fecha, la tarea vuelve a su estado según su avance.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    await waitFor(() => expect(router.state.location.pathname).toBe(`/tareas/${overdue.id}`));
    expect(await screen.findByText('Guardaste los cambios de «Preparar la sala de mentorías del Reto 02».')).toBeTruthy();
    const saved = await boardTask(services, 'Preparar la sala de mentorías del Reto 02');
    expect(computeStatus(saved, NOW)).toBe('in_progress');
    expect(computeProgress(saved)).toMatchObject({ checked: 2, total: 4 });
  });

  it('reagendar una Completada la deja completada, con su confirmación y sus pasos bloqueados (AC-E2-15)', async () => {
    const { services, router } = await setup('/');
    const done = await boardTask(services, 'Repartir kits de bienvenida');
    expect(computeStatus(done, NOW)).toBe('completed');
    await router.navigate(`/tareas/${done.id}/editar`);

    await screen.findByLabelText('Título');
    expect(screen.getByText('La tarea sigue completada y conserva quién la confirmó.')).toBeTruthy();
    expect(screen.getByText('Los pasos de una tarea completada no se pueden cambiar.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Agregar paso' })).toBeNull();
    fill('Fecha de vencimiento', '2026-12-03');
    fill('Hora de vencimiento', '09:00');
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    await waitFor(() => expect(router.state.location.pathname).toBe(`/tareas/${done.id}`));
    const saved = await boardTask(services, 'Repartir kits de bienvenida');
    expect(computeStatus(saved, NOW)).toBe('completed');
    expect(saved.confirmation?.by.name).toBe('Sofía Ruiz');
    expect(saved.steps).toHaveLength(done.steps.length);
    expect(saved.steps.every((step) => step.checked)).toBe(true);
    expect(saved.dueAt.toISOString()).toBe('2026-12-03T14:00:00.000Z');
  });

  it('cambiar solo el título no avisa a los responsables, ni mueve la hora (AC-E2-12)', async () => {
    const { services, router } = await setup('/tablero');
    const checkIn = await boardTask(services, 'Preparar el desayuno del sábado');
    await services.auth.signIn('ana.torres@ejemplo.edu', DEMO_PASSWORD);
    const noticesBefore = (await services.notices.listMine()).length;
    await services.auth.signIn(ADMIN, DEMO_PASSWORD);
    await router.navigate(`/tareas/${checkIn.id}/editar`);

    await screen.findByLabelText('Título');
    // Cambiar solo el título no anuncia nada a los responsables.
    expect(screen.queryByText('Sus responsables verán que cambió la hora o el lugar.')).toBeNull();
    fill('Título', 'Preparar el desayuno del sábado (día 1)');
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    await waitFor(() => expect(router.state.location.pathname).toBe(`/tareas/${checkIn.id}`));

    const saved = await boardTask(services, 'Preparar el desayuno del sábado (día 1)');
    expect(saved.dueAt.getTime()).toBe(checkIn.dueAt.getTime());
    await services.auth.signIn('ana.torres@ejemplo.edu', DEMO_PASSWORD);
    expect((await services.notices.listMine()).length).toBe(noticesBefore);
  });

  it('cambiar solo la descripción no avisa a los responsables ni mueve la hora (AC-10-08)', async () => {
    const { services, router } = await setup('/tablero');
    const checkIn = await boardTask(services, 'Check-in de participantes');
    await services.auth.signIn('ana.torres@ejemplo.edu', DEMO_PASSWORD);
    const noticesBefore = (await services.notices.listMine()).length;
    await services.auth.signIn(ADMIN, DEMO_PASSWORD);
    await router.navigate(`/tareas/${checkIn.id}/editar`);

    await screen.findByLabelText('Título');
    // R25.2 solo avisa si cambian la hora o el lugar.
    expect(screen.queryByText('Sus responsables verán que cambió la hora o el lugar.')).toBeNull();
    fill('Descripción (opcional)', 'Pedir las llaves en recepción.');
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    await waitFor(() => expect(router.state.location.pathname).toBe(`/tareas/${checkIn.id}`));

    const saved = await boardTask(services, 'Check-in de participantes');
    expect(saved.description).toBe('Pedir las llaves en recepción.');
    expect(saved.dueAt.getTime()).toBe(checkIn.dueAt.getTime());
    await services.auth.signIn('ana.torres@ejemplo.edu', DEMO_PASSWORD);
    expect((await services.notices.listMine()).length).toBe(noticesBefore);
  });

  it('marca inmediatamente la descripción de 501 caracteres y no guarda (AC-10-03)', async () => {
    const { services, router } = await setup('/tareas/nueva');
    await screen.findByLabelText('Título');
    const before = (await services.tasks.listForBoard()).length;
    fill('Título', 'Revisar las llaves');
    fill('Fecha de vencimiento', '2026-12-02');
    fill('Hora de vencimiento', '10:00');
    fill('Lugar o aula', 'Hall principal');
    fill('Describe el paso 1', 'Abrir la sala');
    fill('Descripción (opcional)', 'á'.repeat(501));
    expect(screen.getByText('501 de 500 caracteres').closest('.field--error')).toBeTruthy();
    expect(screen.getByText('La descripción admite hasta 500 caracteres.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Crear tarea' }));
    expect(router.state.location.pathname).toBe('/tareas/nueva');
    expect(await services.tasks.listForBoard()).toHaveLength(before);
    fill('Descripción (opcional)', '');
    fireEvent.click(screen.getByRole('button', { name: 'Crear tarea' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/tablero'));
    expect((await boardTask(services, 'Revisar las llaves')).description).toBe('');
  });

  it('cambiar la hora anticipa que los responsables verán el cambio (R25.2)', async () => {
    const { services, router } = await setup('/');
    const checkIn = await boardTask(services, 'Check-in de participantes');
    await router.navigate(`/tareas/${checkIn.id}/editar`);
    await screen.findByLabelText('Título');
    fill('Lugar o aula', 'Aula 101');
    expect(screen.getByText('Sus responsables verán que cambió la hora o el lugar.')).toBeTruthy();
  });

  it('una tarea archivada o inexistente se ve como no encontrada (AC-E2-17)', async () => {
    await setup('/tareas/no-existe/editar');
    expect(await screen.findByText('No encontramos esta página')).toBeTruthy();
  });
});

describe('Archivar (AC-E2-16)', () => {
  it('confirma en un diálogo, archiva y vuelve al tablero con el aviso', async () => {
    const { services, router } = await setup('/');
    const checkIn = await boardTask(services, 'Check-in de participantes');
    await router.navigate(`/tareas/${checkIn.id}`);

    fireEvent.click(await screen.findByRole('button', { name: 'Archivar' }));
    const dialog = await screen.findByRole('dialog', { name: '¿Archivar «Check-in de participantes»?' });
    expect(
      within(dialog).getByText('Dejará de verse en el tablero y en la lista de sus responsables. No se puede deshacer.'),
    ).toBeTruthy();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Archivar' }));

    await waitFor(() => expect(router.state.location.pathname).toBe('/tablero'));
    expect(await screen.findByText('Archivaste «Check-in de participantes».')).toBeTruthy();
    expect(await services.tasks.getById(checkIn.id)).toBeNull();
    expect((await services.tasks.listForBoard()).some((task) => task.id === checkIn.id)).toBe(false);
  });

  it('«Cancelar» cierra el diálogo y no archiva nada', async () => {
    const { services, router } = await setup('/');
    const checkIn = await boardTask(services, 'Check-in de participantes');
    await router.navigate(`/tareas/${checkIn.id}`);

    fireEvent.click(await screen.findByRole('button', { name: 'Archivar' }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }));

    await waitFor(() => expect(dialog.hasAttribute('open')).toBe(false));
    expect(router.state.location.pathname).toBe(`/tareas/${checkIn.id}`);
    expect(await services.tasks.getById(checkIn.id)).not.toBeNull();
  });

  it('si archivar falla, el diálogo sigue abierto con el motivo', async () => {
    const { services, router } = await setup('/');
    const checkIn = await boardTask(services, 'Check-in de participantes');
    vi.spyOn(services.tasks, 'archive').mockRejectedValueOnce(new AppError('red'));
    await router.navigate(`/tareas/${checkIn.id}`);

    fireEvent.click(await screen.findByRole('button', { name: 'Archivar' }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Archivar' }));

    expect(await within(dialog).findByRole('alert')).toBeTruthy();
    expect(within(dialog).getByText('No hay conexión. Revisa tu internet e inténtalo otra vez.')).toBeTruthy();
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(router.state.location.pathname).toBe(`/tareas/${checkIn.id}`);
  });

  it('«Editar» lleva al formulario de la tarea', async () => {
    const { services, router } = await setup('/');
    const checkIn = await boardTask(services, 'Check-in de participantes');
    await router.navigate(`/tareas/${checkIn.id}`);
    fireEvent.click(await screen.findByRole('link', { name: 'Editar' }));
    await waitFor(() => expect(router.state.location.pathname).toBe(`/tareas/${checkIn.id}/editar`));
  });
});

describe('Spec 11', () => {
  it('bloquea título y pasos y permite reasignar (AC-11-01/10)', async () => {
    const { services, router } = await setup('/tareas/t-audio/editar');
    const title = await screen.findByLabelText<HTMLInputElement>('Título');
    expect(title.readOnly).toBe(true);
    expect(screen.getByLabelText<HTMLInputElement>('Describe el paso 1').readOnly).toBe(true);
    expect(screen.queryByRole('button', { name: 'Agregar paso' })).toBeNull();
    fireEvent.click(screen.getByRole('checkbox', { name: /Ana Torres/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/tareas/t-audio'));
    expect((await services.tasks.getById('t-audio'))?.assignees.map(({ name }) => name)).toContain('Ana Torres');
  });

  it('solo ofrece Reabrir para tareas completadas y conserva el diálogo si falla el guardado (AC-11-05/09)', async () => {
    const { router, services } = await setup('/tareas/t-audio');
    await screen.findByRole('button', { name: 'Archivar' });
    expect(screen.queryByRole('button', { name: 'Reabrir' })).toBeNull();
    await router.navigate('/tareas/t-kits');
    const reopen = vi.spyOn(services.tasks, 'reopen')
      .mockImplementationOnce(async () => { throw new AppError('red'); });
    fireEvent.click(await screen.findByRole('button', { name: 'Reabrir' }));
    const dialog = await screen.findByRole('dialog', { name: '¿Reabrir la tarea?' });
    const accept = within(dialog).getByRole('button', { name: 'Reabrir' });
    fireEvent.click(accept);
    expect(fireEvent(dialog, new Event('cancel', { cancelable: true }))).toBe(false);
    expect((await within(dialog).findByRole('alert')).textContent).toBe('No pudimos reabrir la tarea.');
    fireEvent.click(accept);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect((await services.tasks.getById('t-kits'))?.confirmation).toBeNull();
    expect(reopen).toHaveBeenCalledTimes(2);
  });
});
