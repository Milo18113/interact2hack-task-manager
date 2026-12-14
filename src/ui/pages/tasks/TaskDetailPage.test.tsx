// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppError } from '../../../application/errors';
import { createHarness, renderAs } from './executionHarness';

afterEach(cleanup);

const ANA = 'ana.torres@ejemplo.edu';
const DANIELA = 'daniela.cruz@ejemplo.edu';

// t-mentorias: vencida, Ana y Luis, pasos 1 y 2 de 4 ya marcados.
const STEP_3 = 'Paso 3: Dejar agua y vasos en cada mesa';
const STEP_4 = 'Paso 4: Pegar el mapa de mentores en la entrada';
// t-stand: pendiente, solo Ana, 0 de 4 pasos.
const STAND_STEPS = [
  'Paso 1: Montar las 4 mesas',
  'Paso 2: Colocar los banners',
  'Paso 3: Probar las tomas de corriente',
  'Paso 4: Dejar los folletos',
] as const;

async function openTask(taskId: string, email = ANA) {
  const harness = createHarness();
  const view = await renderAs(harness, email, `/tareas/${taskId}`);
  await screen.findByRole('heading', { level: 1 });
  return { harness, ...view };
}

const check = (name: string): void => {
  fireEvent.click(screen.getByRole('checkbox', { name }));
};
const save = (): void => {
  fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
};

/** Marca todos los pasos de «Armar el stand» y guarda: abre el diálogo de confirmación. */
async function completeStandSteps(): Promise<HTMLElement> {
  STAND_STEPS.forEach(check);
  save();
  return screen.findByRole('dialog', { name: '¿Confirmar la ejecución?' });
}

describe('Detalle de tarea del estudiante (E3, spec 01 §4.3)', () => {
  it('muestra el encabezado, el checklist compartido y la ayuda de una vencida (R10, R15.2)', async () => {
    await openTask('t-mentorias');
    expect(screen.getByRole('heading', { level: 1, name: 'Preparar la sala de mentorías del Reto 02' })).toBeTruthy();
    expect(screen.getByText('Aula 204')).toBeTruthy();
    expect(screen.getByText('Venció · 08:30')).toBeTruthy();
    expect(screen.getByText('Responsables: Ana Torres, Luis Mena')).toBeTruthy();
    expect(screen.getByRole('link', { name: '‹ Mis tareas' }).getAttribute('href')).toBe('/mis-tareas');
    expect(screen.getByText('2 de 4 pasos')).toBeTruthy();
    expect((screen.getByRole('checkbox', { name: 'Paso 1: Acomodar las 12 mesas por equipos' }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByRole('checkbox', { name: STEP_3 }) as HTMLInputElement).checked).toBe(false);
    expect(screen.getByText('Venció a las 08:30. Todavía puedes completarla.')).toBeTruthy();
  });

  it('con pasos sin marcar solo ofrece guardar (AC-08-01, D-14)', async () => {
    await openTask('t-mentorias');
    expect(screen.getByRole('button', { name: 'Guardar cambios' }).className).toContain('btn--full');
    expect(screen.queryByRole('button', { name: 'Confirmar ejecución' })).toBeNull();
    expect(screen.queryByRole('dialog', { name: '¿Confirmar la ejecución?' })).toBeNull();
  });

  it('con un solo paso por marcar mantiene la acción de guardar', async () => {
    await openTask('t-mentorias');
    check(STEP_3);
    expect(screen.getByRole('button', { name: 'Guardar cambios' })).toBeTruthy();
    expect(screen.getByText('3 de 4 pasos')).toBeTruthy();
  });

  it('guardar un avance parcial pasa la tarea a En ejecución sin pedir confirmar (AC-E3-12)', async () => {
    await openTask('t-stand');
    expect(screen.getByText('Pendiente')).toBeTruthy();
    expect(screen.getByText('Con los 4 pasos marcados podrás confirmar la ejecución.')).toBeTruthy();
    check(STAND_STEPS[0] as string);
    check(STAND_STEPS[1] as string);
    save();
    expect(await screen.findByText('Avance guardado')).toBeTruthy();
    expect(screen.getByText('2 de 4 pasos · 09:35')).toBeTruthy();
    expect(screen.getByText('En ejecución')).toBeTruthy();
    expect(screen.queryByRole('dialog', { name: '¿Confirmar la ejecución?' })).toBeNull();
  });

  it('lo marcado sin guardar se pierde al salir y la tarea sigue Pendiente (AC-E3-13)', async () => {
    const { router } = await openTask('t-stand');
    check(STAND_STEPS[0] as string);
    expect(screen.getByText('1 de 4 pasos')).toBeTruthy();
    await router.navigate('/tablero');
    await screen.findByText('pantalla tablero');
    await router.navigate('/tareas/t-stand');
    expect(await screen.findByText('0 de 4 pasos')).toBeTruthy();
    expect(screen.getByText('Pendiente')).toBeTruthy();
  });

  it('las observaciones se guardan en un solo campo compartido (AC-E3-16, R13.2)', async () => {
    const { harness } = await openTask('t-stand');
    fireEvent.change(screen.getByLabelText('Observaciones · opcional'), { target: { value: 'Faltan 20 manillas' } });
    save();
    await screen.findByText('Avance guardado');
    expect((await harness.services.tasks.getById('t-stand'))?.notes).toBe('Faltan 20 manillas');
  });

  it('muestra la descripción entre los responsables y el checklist y la conserva al guardar observaciones (AC-10-04, 06)', async () => {
    const { harness } = await openTask('t-checkin');
    const title = screen.getByRole('heading', { name: 'Descripción' });
    const checklist = screen.getByRole('heading', { name: '3 de 5 pasos' });
    expect(screen.getByText('Responsables: Ana Torres, Valentina Cedeño')
      .compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(title.compareDocumentPosition(checklist) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const text = 'Pedir las llaves en recepción antes de las 7:00.';
    expect(screen.getByText(text)).toBeTruthy();
    expect(screen.queryByRole('textbox', { name: 'Descripción' })).toBeNull();
    fireEvent.change(screen.getByLabelText('Observaciones · opcional'), { target: { value: 'Ya abrimos.' } });
    save();
    await screen.findByText('Avance guardado');
    expect(await harness.services.tasks.getById('t-checkin')).toMatchObject({ description: text, notes: 'Ya abrimos.' });
  });

  it('omite el bloque de descripción para tareas anteriores sin ese campo (AC-10-05)', async () => {
    await openTask('t-stand');
    expect(screen.queryByRole('heading', { name: 'Descripción' })).toBeNull();
  });

  it('guardar con todos los pasos marcados abre el diálogo con los nombres de los responsables (AC-E3-22, D-15)', async () => {
    await openTask('t-mentorias');
    check(STEP_3);
    check(STEP_4);
    save();
    const dialog = await screen.findByRole('dialog', { name: '¿Confirmar la ejecución?' });
    expect(within(dialog).getByText('Se marcará como completada para Ana Torres y Luis Mena. Quedará registrada a tu nombre.')).toBeTruthy();
  });

  it('un responsable único ve el texto del diálogo sin lista de nombres', async () => {
    await openTask('t-stand');
    const dialog = await completeStandSteps();
    expect(within(dialog).getByText('Se marcará como completada. Quedará registrada a tu nombre.')).toBeTruthy();
  });

  it('confirmar completa una tarea VENCIDA para todos y la deja en solo lectura (AC-E3-23, AC-E3-28, AC-E3-29, R15)', async () => {
    const { harness } = await openTask('t-mentorias');
    check(STEP_3);
    check(STEP_4);
    save();
    const dialog = await screen.findByRole('dialog', { name: '¿Confirmar la ejecución?' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Confirmar ejecución' }));

    expect(await screen.findByText('Completaste la tarea')).toBeTruthy();
    expect(screen.getByText('Completaste «Preparar la sala de mentorías del Reto 02» · 09:35')).toBeTruthy();
    await waitFor(() => expect(screen.getByText('Completada')).toBeTruthy());
    expect(screen.getByText('Confirmó Ana Torres hoy a las 09:35.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Guardar cambios' })).toBeNull();
    for (const box of screen.getAllByRole('checkbox')) expect((box as HTMLInputElement).disabled).toBe(true);

    const saved = await harness.services.tasks.getById('t-mentorias');
    expect(saved?.confirmation?.by.name).toBe('Ana Torres');
  });

  it('«Aún no» cierra el diálogo: el avance queda guardado y la tarea sigue En ejecución (AC-E3-24)', async () => {
    const { harness } = await openTask('t-stand');
    const dialog = await completeStandSteps();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Aún no' }));
    await waitFor(() => expect(dialog.hasAttribute('open')).toBe(false));
    expect(screen.getByText('En ejecución')).toBeTruthy();
    expect((await harness.services.tasks.getById('t-stand'))?.confirmation).toBeNull();
    // Con todo guardado, el botón pasa a habilitado y vuelve a abrir el diálogo sin guardar de nuevo.
    const confirm = screen.getByRole('button', { name: 'Confirmar ejecución' });
    expect(confirm.getAttribute('aria-disabled')).toBeNull();
    fireEvent.click(confirm);
    expect(await screen.findByRole('dialog', { name: '¿Confirmar la ejecución?' })).toBeTruthy();
  });

  it('con el diálogo abierto no hay dos bloques morados: el primario de la barra pasa a contorno (D-08)', async () => {
    await openTask('t-stand');
    await completeStandSteps();
    const action = document.querySelector('.action-bar button');
    expect(action?.className).toContain('btn--secondary');
    expect(action?.className).not.toContain('btn--primary');
  });

  it('Esc deja confirmar y un cambio de observaciones vuelve a guardar (AC-08-05, AC-08-08)', async () => {
    await openTask('t-stand');
    const dialog = await completeStandSteps() as HTMLDialogElement;
    dialog.close();
    // L-01: la ayuda de la barra no cambia al marcar ni al guardar.
    expect(await screen.findByText('Con los 4 pasos marcados podrás confirmar la ejecución.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Confirmar ejecución' })).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Observaciones · opcional'), { target: { value: 'Todo listo' } });
    expect(screen.queryByRole('button', { name: 'Confirmar ejecución' })).toBeNull();
    save();
    expect(await screen.findByRole('dialog', { name: '¿Confirmar la ejecución?' })).toBeTruthy();
  });

  it('al volver con todos los pasos guardados ofrece confirmar y al desmarcar vuelve a guardar (AC-08-07, AC-08-09)', async () => {
    const { router } = await openTask('t-stand');
    await completeStandSteps();
    await router.navigate('/mis-tareas');
    await router.navigate('/tareas/t-stand');
    expect(await screen.findByRole('button', { name: 'Confirmar ejecución' })).toBeTruthy();
    check(STAND_STEPS[0]);
    expect(screen.getByRole('button', { name: 'Guardar cambios' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Confirmar ejecución' })).toBeNull();
  });

  it('un reintento de confirmación no puede descartar un borrador nuevo', async () => {
    const { harness } = await openTask('t-stand');
    const confirm = vi.spyOn(harness.services.tasks, 'confirm').mockRejectedValueOnce(new AppError('red'));
    const dialog = await completeStandSteps();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Confirmar ejecución' }));
    await screen.findByRole('button', { name: 'Reintentar' });
    const notes = screen.getByLabelText('Observaciones · opcional');
    fireEvent.change(notes, { target: { value: 'Un cambio sin guardar' } });
    expect(screen.queryByRole('button', { name: 'Reintentar' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Guardar cambios' })).toBeTruthy();
    expect(confirm).toHaveBeenCalledTimes(1);
  });

  it('el error de red al guardar conserva los pasos y ofrece «Reintentar» (AC-E3-20)', async () => {
    const { harness } = await openTask('t-stand');
    vi.spyOn(harness.services.tasks, 'saveProgress').mockRejectedValueOnce(new AppError('red'));
    check(STAND_STEPS[0] as string);
    save();
    expect(await screen.findByText('No se pudo guardar tu avance')).toBeTruthy();
    expect(screen.getByText('Tus pasos marcados siguen aquí.')).toBeTruthy();
    expect(screen.getByRole('alert').textContent).toContain('No se pudo guardar tu avance');
    expect((screen.getByRole('checkbox', { name: STAND_STEPS[0] }) as HTMLInputElement).checked).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByText('Avance guardado')).toBeTruthy();
    expect(screen.getByText('1 de 4 pasos · 09:35')).toBeTruthy();
  });

  it('bloquea la edición durante el guardado y manda solo el cambio del paso', async () => {
    const { harness } = await openTask('t-stand');
    const repository = harness.services.tasks;
    const saveProgress = repository.saveProgress.bind(repository);
    let finish = () => {};
    const pending = new Promise<void>((resolve) => { finish = resolve; });
    const write = vi.spyOn(repository, 'saveProgress').mockImplementationOnce(async (...args) => {
      await pending;
      return saveProgress(...args);
    });

    check(STAND_STEPS[0]);
    save();
    const notes = screen.getByRole<HTMLTextAreaElement>('textbox', { name: /Observaciones/ });
    const step = screen.getByRole<HTMLInputElement>('checkbox', { name: STAND_STEPS[1] });
    expect(notes.readOnly).toBe(true);
    expect(step.disabled).toBe(true);
    expect(write.mock.calls[0]?.[2]).toBeNull();

    finish();
    await screen.findByText('Avance guardado');
    expect(notes.readOnly).toBe(false);
    expect(step.disabled).toBe(false);
  });

  it('si otro responsable desmarcó un paso, avisa y recarga el checklist (AC-E3-26, R11.1)', async () => {
    const { harness } = await openTask('t-stand');
    await completeStandSteps();
    const stale = await harness.services.tasks.getById('t-stand');
    if (stale === null) throw new Error('la tarea de prueba no existe');
    const unchecked = { ...stale, steps: stale.steps.map((step) => (step.order === 4 ? { ...step, checked: false } : step)) };
    vi.spyOn(harness.services.tasks, 'confirm').mockRejectedValueOnce(new AppError('pasos_incompletos'));
    vi.spyOn(harness.services.tasks, 'getById').mockResolvedValueOnce(unchecked);

    const dialog = screen.getByRole('dialog', { name: '¿Confirmar la ejecución?' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Confirmar ejecución' }));
    expect(await screen.findByText('Falta 1 paso por marcar. Alguien pudo desmarcarlo; revisa la lista.')).toBeTruthy();
    expect(screen.getByText('3 de 4 pasos')).toBeTruthy();
    expect((screen.getByRole('checkbox', { name: STAND_STEPS[3] }) as HTMLInputElement).checked).toBe(false);
    expect(screen.getByRole('button', { name: 'Guardar cambios' })).toBeTruthy();
  });

  it('si otra persona ya confirmó, dice quién y a qué hora (AC-E3-27, R11.3)', async () => {
    const { harness } = await openTask('t-mentorias');
    check(STEP_3);
    check(STEP_4);
    save();
    await screen.findByRole('dialog', { name: '¿Confirmar la ejecución?' });
    const saved = await harness.services.tasks.getById('t-mentorias');
    if (saved === null) throw new Error('la tarea de prueba no existe');
    const confirmedByLuis = { ...saved, confirmation: { by: { id: 'u-luis', name: 'Luis Mena' }, at: new Date('2026-12-01T09:36:00-05:00') } };
    vi.spyOn(harness.services.tasks, 'confirm').mockRejectedValueOnce(new AppError('ya_confirmada'));
    vi.spyOn(harness.services.tasks, 'getById').mockResolvedValueOnce(confirmedByLuis);

    const dialog = screen.getByRole('dialog', { name: '¿Confirmar la ejecución?' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Confirmar ejecución' }));
    expect(await screen.findByText('Luis Mena ya confirmó esta tarea a las 09:36.')).toBeTruthy();
    expect(await screen.findByText('Completada')).toBeTruthy();
  });

  it('una tarea que no es suya, o archivada, es «No encontramos esta página» (AC-E3-01)', async () => {
    await openTask('t-wifi');
    expect(await screen.findByText('No encontramos esta página')).toBeTruthy();
    cleanup();
    await openTask('t-catering');
    expect(await screen.findByText('No encontramos esta página')).toBeTruthy();
  });
});

describe('Detalle de tarea del administrador: solo lectura (R12.3, R19.4)', () => {
  it('ve el checklist con las casillas deshabilitadas, sin barra ni confirmar, y vuelve al tablero (AC-E3-18)', async () => {
    await openTask('t-mentorias', DANIELA);
    expect(screen.getByRole('link', { name: '‹ Tablero' }).getAttribute('href')).toBe('/tablero');
    for (const box of screen.getAllByRole('checkbox')) expect((box as HTMLInputElement).disabled).toBe(true);
    expect(screen.queryByRole('button', { name: 'Guardar cambios' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Confirmar ejecución' })).toBeNull();
    // Las observaciones se leen como texto, no como campo.
    expect(screen.getByText('Sin observaciones.')).toBeTruthy();
    expect(screen.queryByLabelText('Observaciones · opcional')).toBeNull();
  });

  it('lee las observaciones que dejó el staff', async () => {
    await openTask('t-audio', DANIELA);
    expect(screen.getByText('Falta un cable XLR; ya lo pedí a bodega.')).toBeTruthy();
  });

  it('una completada dice quién la confirmó y marca la cuenta deshabilitada (R11.4, R24.4)', async () => {
    await openTask('t-proyectores', DANIELA);
    expect(await screen.findByText('Confirmó Diego Salazar (cuenta deshabilitada) ayer a las 15:35.')).toBeTruthy();
  });
});

describe('Pulido de la ejecución (spec 12)', () => {
  it('la ayuda de la barra no cambia al marcar pasos ni al guardar (AC-12-01, L-01)', async () => {
    await openTask('t-stand');
    const help = 'Con los 4 pasos marcados podrás confirmar la ejecución.';
    expect(screen.getByText(help)).toBeTruthy();
    check(STAND_STEPS[0]);
    expect(screen.getByText(help)).toBeTruthy();
    STAND_STEPS.slice(1).forEach(check);
    expect(screen.getByText(help)).toBeTruthy();
    save();
    await screen.findByRole('dialog', { name: '¿Confirmar la ejecución?' });
    expect(screen.getByText(help)).toBeTruthy();
  });

  it('«Avance guardado» flota sobre la barra y los errores se quedan arriba con «Reintentar» (AC-12-04)', async () => {
    const { harness } = await openTask('t-stand');
    check(STAND_STEPS[0]);
    save();
    const saved = await screen.findByText('Avance guardado');
    expect(saved.closest('.feedback-toast')).not.toBeNull();

    vi.spyOn(harness.services.tasks, 'saveProgress').mockRejectedValueOnce(new AppError('red'));
    check(STAND_STEPS[1]);
    save();
    const failed = await screen.findByRole('alert');
    expect(failed.closest('.feedback-toast')).toBeNull();
    expect(within(failed).getByRole('button', { name: 'Reintentar' })).toBeTruthy();
  });

  it('al cerrar el diálogo sin confirmar, «Confirmar ejecución» destella y recibe el foco (AC-12-05, L-06, D-15)', async () => {
    await openTask('t-stand');
    const dialog = (await completeStandSteps()) as HTMLDialogElement;
    const pulse = document.querySelector('.confirm-pulse');
    expect(pulse?.hasAttribute('data-pulse')).toBe(false);
    fireEvent.click(within(dialog).getByRole('button', { name: 'Aún no' }));
    const confirm = await screen.findByRole('button', { name: 'Confirmar ejecución' });
    expect(pulse?.getAttribute('data-pulse')).toBe('a');
    await waitFor(() => expect(document.activeElement).toBe(confirm));
    // Cada cierre lo repite: el atributo alterna para reiniciar la animación sin volver a montar el botón.
    fireEvent.click(confirm);
    const again = (await screen.findByRole('dialog', { name: '¿Confirmar la ejecución?' })) as HTMLDialogElement;
    fireEvent(again, new Event('cancel', { cancelable: true }));
    await waitFor(() => expect(pulse?.getAttribute('data-pulse')).toBe('b'));
  });

  it('al confirmar, la pantalla celebra una sola vez y abrir una completada no celebra (AC-12-06)', async () => {
    await openTask('t-stand');
    const dialog = await completeStandSteps();
    expect(document.querySelector('.task-detail--celebrate')).toBeNull();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Confirmar ejecución' }));
    await screen.findByText('Completaste la tarea');
    expect(document.querySelector('.task-detail--celebrate')).not.toBeNull();
    cleanup();

    await openTask('t-kits');
    expect(document.querySelector('.task-detail--celebrate')).toBeNull();
  });
});
