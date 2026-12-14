import { describe, expect, it } from 'vitest';
import { AppError } from '../../application/errors';
import type { AppErrorCode } from '../../application/errors';
import { computeStatus } from '../../domain';
import { DEMO_PASSWORD } from './seed';
import { createMemoryServices } from './createMemoryServices';
import { DEMO_TTL_MS, STORAGE_KEY, createMemoryStorage } from './store';

const TZ = 'America/Guayaquil';
const START = new Date('2026-12-01T09:35:00-05:00');
const MINUTE = 60_000;

const ANA = 'ana.torres@ejemplo.edu';
const LUIS = 'luis.mena@ejemplo.edu';
const SOFIA = 'sofia.ruiz@ejemplo.edu';
const ADMIN = 'daniela.cruz@ejemplo.edu';
const DIEGO = 'diego.salazar@ejemplo.edu'; // dado de baja en el seed

function setup() {
  const storage = createMemoryStorage();
  let current = START;
  const clock = { now: () => current };
  const services = createMemoryServices({ storage, clock, timeZone: TZ });
  return {
    storage,
    services,
    advance(minutes: number) {
      current = new Date(current.getTime() + minutes * MINUTE);
    },
    async login(email: string) {
      await services.auth.signIn(email, DEMO_PASSWORD);
    },
  };
}

/** Ejecuta la promesa y devuelve el código del AppError, o null si no falló. */
async function errorCode(promise: Promise<unknown>): Promise<AppErrorCode | null> {
  try {
    await promise;
    return null;
  } catch (error) {
    if (error instanceof AppError) return error.code;
    throw error;
  }
}

describe('seed', () => {
  it('cubre los cinco estados y una tarea próxima a vencer a 25 min', async () => {
    const { services, login } = setup();
    await login(ADMIN);
    const tasks = await services.tasks.listForBoard();
    const statuses = new Set(tasks.map((task) => computeStatus(task, START)));
    expect([...statuses].sort()).toEqual(['completed', 'in_progress', 'overdue', 'pending', 'unassigned']);
    const checkIn = tasks.find((task) => task.title === 'Check-in de participantes');
    expect(checkIn && checkIn.dueAt.getTime() - START.getTime()).toBe(25 * MINUTE);
  });

  it('sirve a cualquier hora: las fechas son relativas al momento de sembrar', async () => {
    const storage = createMemoryStorage();
    const lateNight = new Date('2026-12-01T23:50:00-05:00');
    const services = createMemoryServices({ storage, clock: { now: () => lateNight }, timeZone: TZ });
    await services.auth.signIn(ADMIN, DEMO_PASSWORD);
    const tasks = await services.tasks.listForBoard();
    const statuses = new Set(tasks.map((task) => computeStatus(task, lateNight)));
    expect(statuses.size).toBe(5);
  });
});

describe('auth', () => {
  it('da el mismo error con correo inexistente y con contraseña incorrecta (AC-E1-03)', async () => {
    const { services } = setup();
    expect(await errorCode(services.auth.signIn(ANA, 'incorrecta'))).toBe('credenciales_invalidas');
    expect(await errorCode(services.auth.signIn('nadie@ejemplo.edu', DEMO_PASSWORD))).toBe('credenciales_invalidas');
  });

  it('un estudiante dado de baja no entra (R24.1, AC-E1-19)', async () => {
    const { services } = setup();
    expect(await errorCode(services.auth.signIn(DIEGO, DEMO_PASSWORD))).toBe('cuenta_deshabilitada');
  });

  it('la sesión sobrevive a una instancia nueva (recargar la página) y avisa los cambios', async () => {
    const { services, storage } = setup();
    const events: Array<string | null> = [];
    services.auth.onSessionChange((session) => events.push(session?.email ?? null));
    await services.auth.signIn(ANA, DEMO_PASSWORD);
    const reloaded = createMemoryServices({ storage, clock: { now: () => START }, timeZone: TZ });
    expect((await reloaded.auth.currentSession())?.email).toBe(ANA);
    await services.auth.signOut();
    expect(events).toEqual([ANA, null]);
    expect(await reloaded.auth.currentSession()).toBeNull();
  });

  it('cambia la contraseña con sesión y se puede verificar (R5.1)', async () => {
    const { services, login } = setup();
    await login(ANA);
    await services.auth.updatePassword('nueva-clave-1');
    expect(await services.auth.verifyPassword(ANA, 'nueva-clave-1')).toBe(true);
    expect(await services.auth.verifyPassword(ANA, DEMO_PASSWORD)).toBe(false);
  });

  it('restablece con el enlace de recuperación; un correo desconocido no da error ni enlace (R5.2, AC-E1-17, DT-20)', async () => {
    const { services } = setup();
    await services.auth.requestPasswordReset('nadie@ejemplo.edu', 'http://x/restablecer');
    expect(await errorCode(services.auth.updatePassword('otra-clave-1'))).toBe('sesion_vencida');

    await services.auth.requestPasswordReset(ANA, 'http://x/restablecer');
    await services.auth.updatePassword('otra-clave-1');
    expect(await services.auth.verifyPassword(ANA, 'otra-clave-1')).toBe(true);
    expect((await services.auth.currentSession())?.email).toBe(ANA);
  });
});

describe('usuarios', () => {
  it('solo un administrador crea estudiantes (R3.2) y el correo no se repite sin importar mayúsculas (R4.3)', async () => {
    const { services, login } = setup();
    await login(ANA);
    const input = { name: 'Pía', email: 'pia@ejemplo.edu', phone: '099', initialPassword: 'clave-larga' };
    expect(await errorCode(services.users.createStudent(input))).toBe('no_autorizado');

    await services.auth.signOut();
    await login(ADMIN);
    await services.users.createStudent(input);
    expect(
      await errorCode(services.users.createStudent({ ...input, email: 'PIA@ejemplo.edu' })),
    ).toBe('correo_repetido');
    // El estudiante nuevo ya puede entrar con su contraseña inicial (R3.3).
    await services.auth.signOut();
    await services.auth.signIn('pia@ejemplo.edu', 'clave-larga');
  });

  it('no edita ni da de baja a un administrador (R2.3, AC-E1-12)', async () => {
    const { services, login } = setup();
    await login(ADMIN);
    const admins = await services.users.getCurrentProfile();
    const data = { name: 'X', email: 'x@ejemplo.edu', phone: '1' };
    expect(await errorCode(services.users.updateStudent(admins?.id ?? '', data))).toBe('no_autorizado');
    expect(await errorCode(services.users.disableStudent(admins?.id ?? ''))).toBe('no_autorizado');
  });

  it('el Selector de responsables solo ofrece estudiantes activos (D-23)', async () => {
    const { services, login } = setup();
    await login(ADMIN);
    const students = await services.users.listStudents({ activeOnly: true });
    expect(students.map((student) => student.email)).not.toContain(DIEGO);
    expect(students.every((student) => student.role === 'student' && student.active)).toBe(true);
    expect((await services.users.listStudents({ activeOnly: false })).map((s) => s.email)).toContain(DIEGO);
  });

  it('dar de baja retira al estudiante de sus tareas pero conserva quién confirmó (R24.2, R24.4)', async () => {
    const { services, login } = setup();
    await login(SOFIA);
    const sofia = await services.users.getCurrentProfile();
    const kitsBefore = (await services.tasks.listMine()).find((task) => task.title === 'Repartir kits de bienvenida');
    expect(kitsBefore?.confirmation?.by.name).toBe('Sofía Ruiz');
    await services.auth.signOut();

    await login(ADMIN);
    await services.users.disableStudent(sofia?.id ?? '');
    const board = await services.tasks.listForBoard();
    expect(board.some((task) => task.assignees.some((assignee) => assignee.id === sofia?.id))).toBe(false);
    const kits = board.find((task) => task.title === 'Repartir kits de bienvenida');
    expect(kits?.confirmation?.by.name).toBe('Sofía Ruiz'); // sigue constando, aunque la cuenta esté de baja
    expect(computeStatus(kits!, START)).toBe('completed');
    await services.auth.signOut();

    expect(await errorCode(services.auth.signIn(SOFIA, DEMO_PASSWORD))).toBe('cuenta_deshabilitada');
  });
});

describe('visibilidad de tareas', () => {
  it('un estudiante solo ve sus tareas no archivadas (R18.1, R17.2, AC-E3-01)', async () => {
    const { services, login } = setup();
    await login(ANA);
    const mine = await services.tasks.listMine();
    const titles = mine.map((task) => task.title);
    expect(titles).toContain('Check-in de participantes');
    expect(titles).not.toContain('Cotizar el catering del domingo'); // archivada
    expect(titles).not.toContain('Revisar el wifi del auditorio'); // ajena
    expect(await errorCode(services.tasks.listForBoard())).toBe('no_autorizado'); // el tablero es solo del administrador (R19.1)
  });

  it('abrir por id una tarea ajena o archivada devuelve null (AC-E2-17)', async () => {
    const { services, login } = setup();
    await login(ANA);
    expect(await services.tasks.getById('t-wifi')).toBeNull();
    expect(await services.tasks.getById('t-catering')).toBeNull();
    expect((await services.tasks.getById('t-checkin'))?.title).toBe('Check-in de participantes');
  });

  it('el administrador ve todas las no archivadas (R19.2, R19.4)', async () => {
    const { services, login } = setup();
    await login(ADMIN);
    const ids = (await services.tasks.listForBoard()).map((task) => task.id);
    expect(ids).toContain('t-wifi');
    expect(ids).not.toContain('t-catering');
    expect(await services.tasks.getById('t-wifi')).not.toBeNull();
    expect(await services.tasks.getById('t-catering')).toBeNull();
  });
});

describe('ejecución de tareas', () => {
  it('el checklist es compartido y guardar solo toca los pasos cambiados (R10, AC-E3-15)', async () => {
    const { services, login } = setup();
    // Ana y Luis comparten «Preparar la sala de mentorías»: pasos 1 y 2 ya marcados en el seed.
    await login(ANA);
    await services.tasks.saveProgress('t-mentorias', [{ stepId: 't-mentorias-p3', checked: true }], 'Falta agua');
    await services.auth.signOut();

    await login(LUIS);
    // Luis cambia solo el cuarto paso, sin tocar el tercero ni la nota de Ana.
    const saved = await services.tasks.saveProgress('t-mentorias', [{ stepId: 't-mentorias-p4', checked: true }], null);
    expect(saved.steps.map((step) => step.checked)).toEqual([true, true, true, true]);
    expect(saved.notes).toBe('Falta agua'); // R13.2: observaciones compartidas
    expect((await services.tasks.saveProgress('t-mentorias', [], '')).notes).toBe('');
  });

  it('guardar avance no está permitido a un administrador ni a un ajeno (R12.3, AC-E3-18/19)', async () => {
    const { services, login } = setup();
    await login(ADMIN);
    expect(await errorCode(services.tasks.saveProgress('t-checkin', [], ''))).toBe('no_autorizado');
    await services.auth.signOut();
    await login(LUIS);
    expect(await errorCode(services.tasks.confirm('t-checkin'))).toBe('no_autorizado');
  });

  it('confirmar exige todos los pasos marcados y registra quién y cuándo (R11.1, R11.4)', async () => {
    const { services, login, advance } = setup();
    await login(ANA);
    // «Check-in» tiene 3 de 5 pasos.
    expect(await errorCode(services.tasks.confirm('t-checkin'))).toBe('pasos_incompletos');

    await services.tasks.saveProgress(
      't-checkin',
      [
        { stepId: 't-checkin-p4', checked: true },
        { stepId: 't-checkin-p5', checked: true },
      ],
      '',
    );
    advance(3);
    const confirmed = await services.tasks.confirm('t-checkin');
    expect(confirmed.confirmation?.by.name).toBe('Ana Torres');
    expect(confirmed.confirmation?.at.getTime()).toBe(START.getTime() + 3 * MINUTE);
    expect(computeStatus(confirmed, START)).toBe('completed');

    expect(await errorCode(services.tasks.confirm('t-checkin'))).toBe('ya_confirmada'); // R11.3
    expect(await errorCode(services.tasks.saveProgress('t-checkin', [], ''))).toBe('ya_confirmada');
  });

  it('avisa a los demás responsables que la completó otra persona (R25.1)', async () => {
    const { services, login } = setup();
    await login(ANA);
    await services.tasks.saveProgress(
      't-checkin',
      [
        { stepId: 't-checkin-p4', checked: true },
        { stepId: 't-checkin-p5', checked: true },
      ],
      '',
    );
    await services.tasks.confirm('t-checkin');
    const anaNotices = await services.notices.listMine();
    expect(anaNotices.some((n) => n.type === 'completed_by_other' && n.taskId === 't-checkin')).toBe(false);
    await services.auth.signOut();

    await services.auth.signIn('valentina.cedeno@ejemplo.edu', DEMO_PASSWORD);
    const notice = (await services.notices.listMine()).find((n) => n.type === 'completed_by_other' && n.taskId === 't-checkin');
    expect(notice?.data.actorName).toBe('Ana Torres');
  });

  it('una tarea vencida se puede completar y sale de Vencidas (R15)', async () => {
    const { services, login } = setup();
    await login(ANA);
    await services.tasks.saveProgress(
      't-mentorias',
      [
        { stepId: 't-mentorias-p3', checked: true },
        { stepId: 't-mentorias-p4', checked: true },
      ],
      '',
    );
    const done = await services.tasks.confirm('t-mentorias');
    expect(computeStatus(done, START)).toBe('completed');
  });
});

describe('gestión de tareas', () => {
  const base = (dueAt: Date) => ({
    title: 'Colocar señalética',
    dueAt,
    place: 'Pasillo norte',
    steps: [{ text: 'Imprimir flechas' }, { text: 'Pegarlas' }],
    assigneeIds: [] as string[],
  });

  it('rechaza una tarea sin pasos (R6.2, D-22) y a responsables que no son estudiantes activos (R7.1)', async () => {
    const { services, login } = setup();
    await login(ADMIN);
    const due = new Date(START.getTime() + 60 * MINUTE);
    expect(await errorCode(services.tasks.create({ ...base(due), steps: [] }))).toBe('sin_pasos');
    expect(await errorCode(services.tasks.create({ ...base(due), assigneeIds: ['u-diego'] }))).toBe('no_autorizado');
    expect(await errorCode(services.tasks.create({ ...base(due), assigneeIds: ['u-admin-marco'] }))).toBe('no_autorizado');
  });

  it('un estudiante no crea ni archiva (R6.5, AC-E2-09)', async () => {
    const { services, login } = setup();
    await login(ANA);
    const due = new Date(START.getTime() + 60 * MINUTE);
    expect(await errorCode(services.tasks.create(base(due)))).toBe('no_autorizado');
    expect(await errorCode(services.tasks.archive('t-checkin'))).toBe('no_autorizado');
  });

  it('crear sin responsables deja la tarea No asignada; asignar avisa «nueva tarea» (R6.3, R23.1)', async () => {
    const { services, login } = setup();
    await login(ADMIN);
    const id = await services.tasks.create(base(new Date(START.getTime() + 60 * MINUTE)));
    const created = await services.tasks.getById(id);
    expect(computeStatus(created!, START)).toBe('unassigned');

    await services.tasks.update(id, {
      ...base(created!.dueAt),
      steps: created!.steps.map((step) => ({ id: step.id, text: step.text })),
      assigneeIds: ['u-luis'],
    });
    await services.auth.signOut();
    await login(LUIS);
    const assigned = (await services.notices.listMine()).find((n) => n.taskId === id);
    expect(assigned?.type).toBe('assigned');
    expect(assigned?.readAt).toBeNull();
  });

  it('bloquea título y pasos, pero cambiar hora o lugar sigue avisando (AC-11-02/03)', async () => {
    const { services, login, advance } = setup();
    await login(ADMIN);
    const task = (await services.tasks.listForBoard()).find((item) => item.id === 't-audio')!;
    const input = (overrides: Partial<ReturnType<typeof base>>) => ({
      title: task.title,
      dueAt: task.dueAt,
      place: task.place,
      steps: task.steps.map((step) => ({ id: step.id, text: step.text })),
      assigneeIds: task.assignees.map((assignee) => assignee.id),
      ...overrides,
    });
    const luisNotices = async () => {
      await services.auth.signOut();
      await login(LUIS);
      const notices = (await services.notices.listMine()).filter((n) => n.taskId === 't-audio' && n.type === 'time_or_place_changed');
      await services.auth.signOut();
      await login(ADMIN);
      return notices;
    };

    await expect(services.tasks.update('t-audio', input({ title: 'Montar el audio del teatro principal' })))
      .rejects.toMatchObject({ code: 'tarea_en_ejecucion' });
    await expect(services.tasks.update('t-audio', input({ steps: [...task.steps].reverse() })))
      .rejects.toMatchObject({ code: 'tarea_en_ejecucion' });
    expect(await luisNotices()).toHaveLength(0);

    await services.tasks.update('t-audio', input({ place: 'Teatro, ala B' }));
    const [placeNotice] = await luisNotices();
    expect(placeNotice?.data.changedField).toBe('place');
    expect(placeNotice?.data.place).toBe('Teatro, ala B');

    // Vuelve al lugar original y mueve la hora: cambian las dos cosas a la vez (el aviso más reciente va primero).
    advance(1); // con el reloj fijo los avisos empatan en hora y el orden «más reciente primero» no se distingue
    await services.tasks.update('t-audio', input({ place: 'Teatro', dueAt: new Date(task.dueAt.getTime() + 30 * MINUTE) }));
    const [latest] = await luisNotices();
    expect(latest?.data.changedField).toBe('both');
  });

  it('reasigna en ejecución sin perder el avance y avisa al responsable retirado (AC-11-10)', async () => {
    const { services, login } = setup();
    await login(ADMIN);
    const task = (await services.tasks.listForBoard()).find((item) => item.id === 't-audio')!;
    await services.tasks.update('t-audio', {
      title: task.title,
      dueAt: task.dueAt,
      place: task.place,
      steps: task.steps.map((step) => ({ id: step.id, text: step.text })),
      assigneeIds: ['u-sofia', 'u-ana'],
    });
    expect((await services.tasks.getById(task.id))?.steps).toEqual(task.steps);
    await services.auth.signOut();

    await login(ANA);
    expect((await services.tasks.getById(task.id))?.steps).toEqual(task.steps);
    expect((await services.notices.listMine()).some((n) => n.taskId === task.id && n.type === 'assigned')).toBe(true);
    await services.auth.signOut();

    await login(LUIS);
    expect(await services.tasks.getById('t-audio')).toBeNull();
    expect((await services.notices.listMine()).some((n) => n.taskId === 't-audio' && n.type === 'removed')).toBe(true);
    await services.auth.signOut();
    await login(SOFIA);
    expect((await services.notices.listMine()).filter((n) => n.taskId === 't-audio' && n.type === 'removed')).toHaveLength(0);
  });

  it('archivar saca la tarea de las listas, la conserva y avisa a los responsables (R17.1, R17.2, R25.4)', async () => {
    const { services, login, storage } = setup();
    await login(ADMIN);
    await services.tasks.archive('t-checkin');
    expect((await services.tasks.listForBoard()).map((task) => task.id)).not.toContain('t-checkin');
    expect(await services.tasks.getById('t-checkin')).toBeNull();
    expect(JSON.parse(storage.getItem(STORAGE_KEY) ?? '{}').tasks.some((t: { id: string }) => t.id === 't-checkin')).toBe(true);
    expect(await errorCode(services.tasks.archive('t-checkin'))).toBe('no_encontrada');
    await services.auth.signOut();

    await login(ANA);
    expect((await services.tasks.listMine()).map((task) => task.id)).not.toContain('t-checkin');
    expect((await services.notices.listMine()).some((n) => n.taskId === 't-checkin' && n.type === 'archived')).toBe(true);
  });

  it('reagendar una vencida conserva el avance y recalcula el estado; una completada no cambia (R14)', async () => {
    const { services, login } = setup();
    await login(ADMIN);
    const overdue = (await services.tasks.listForBoard()).find((item) => item.id === 't-mentorias')!;
    expect(computeStatus(overdue, START)).toBe('overdue');
    await services.tasks.update('t-mentorias', {
      title: overdue.title,
      dueAt: new Date(START.getTime() + 120 * MINUTE),
      place: overdue.place,
      steps: overdue.steps.map((step) => ({ id: step.id, text: step.text })),
      assigneeIds: overdue.assignees.map((assignee) => assignee.id),
    });
    const rescheduled = (await services.tasks.getById('t-mentorias'))!;
    expect(computeStatus(rescheduled, START)).toBe('in_progress'); // 2 de 4 pasos conservados (AC-E2-13)

    const completed = (await services.tasks.listForBoard()).find((item) => item.id === 't-kits')!;
    await services.tasks.update('t-kits', {
      title: completed.title,
      dueAt: new Date(START.getTime() + 24 * 60 * MINUTE),
      place: completed.place,
      steps: [{ text: 'Este paso se ignora' }],
      assigneeIds: completed.assignees.map((assignee) => assignee.id),
    });
    const after = (await services.tasks.getById('t-kits'))!;
    expect(computeStatus(after, START)).toBe('completed');
    expect(after.steps).toHaveLength(4); // R14.2 y spec 00 §4: una completada no cambia sus pasos
    expect(after.confirmation?.by.name).toBe('Sofía Ruiz');
  });
});

describe('reapertura (AC-11-05–08)', () => {
  it('aplica No asignada al reabrir una tarea a tiempo sin responsables', async () => {
    const { services, login } = setup();
    await login(ADMIN);
    const completed = (await services.tasks.getById('t-kits'))!;
    await services.tasks.update(completed.id, {
      title: completed.title, place: completed.place, steps: completed.steps, assigneeIds: [],
      dueAt: new Date(START.getTime() + 60 * MINUTE),
    });
    await services.tasks.reopen(completed.id, completed.confirmation!.at);
    const reopened = (await services.tasks.getById(completed.id))!;
    expect(computeStatus(reopened, START)).toBe('unassigned');
    expect(reopened.steps).toEqual(completed.steps.map((step) => ({
      ...step, checked: false, checkedBy: null, checkedAt: null,
    })));
  });

  it.each([true, false])('desmarca pasos, conserva el historial y avisa (vencida: %s)', async (expired) => {
    const { services, login, advance } = setup();
    await login(ADMIN);
    const completed = (await services.tasks.getById('t-kits'))!;
    const confirmation = completed.confirmation!;
    if (expired) {
      advance(1 + Math.max(0, (completed.dueAt.getTime() - START.getTime()) / MINUTE));
    } else {
      await services.tasks.update(completed.id, {
        title: completed.title,
        place: completed.place,
        dueAt: new Date(START.getTime() + 60 * MINUTE),
        steps: completed.steps,
        assigneeIds: completed.assignees.map(({ id }) => id),
      });
    }
    await services.tasks.reopen(completed.id, confirmation.at);
    await expect(services.tasks.reopen(completed.id, confirmation.at))
      .rejects.toMatchObject({ code: 'confirmacion_cambio' });
    const task = (await services.tasks.getById(completed.id))!;
    expect(computeStatus(task, expired ? new Date(completed.dueAt.getTime() + MINUTE) : START))
      .toBe(expired ? 'overdue' : 'pending');
    expect(task.steps).toEqual(completed.steps.map((step) => ({
      ...step, checked: false, checkedBy: null, checkedAt: null,
    })));
    expect(task.confirmation).toBeNull();
    expect(task.reopenings).toEqual([expect.objectContaining({
      confirmation,
      reopenedBy: expect.objectContaining({ name: 'Daniela Cruz' }),
    })]);
    await services.auth.signOut();
    await login(SOFIA);
    await expect(services.tasks.reopen(completed.id, confirmation.at)).rejects.toMatchObject({ code: 'no_autorizado' });
    expect((await services.tasks.listMine()).find(({ id }) => id === task.id)?.confirmation).toBeNull();
    expect((await services.notices.listMine()).filter((n) => n.taskId === task.id && n.type === 'reopened'))
      .toHaveLength(1);
  });
});

describe('avisos por hora (syncTimeNotices)', () => {
  it('crea «próxima a vencer» y «vencida» una sola vez por vencimiento (R23.2, R23.3)', async () => {
    const { services, login, advance } = setup();
    await login(ANA);
    const dueSoon = () => services.notices.listMine().then((all) => all.filter((n) => n.type === 'due_soon' && n.taskId === 't-checkin'));
    const overdue = () => services.notices.listMine().then((all) => all.filter((n) => n.type === 'overdue' && n.taskId === 't-checkin'));

    await services.notices.syncTimeNotices();
    await services.notices.syncTimeNotices(); // idempotente
    const [soon] = await dueSoon();
    expect(soon?.data.pendingSteps).toBe(2);
    expect(await overdue()).toHaveLength(0);

    advance(26); // «Check-in» vence a los 25 min
    await services.notices.syncTimeNotices();
    await services.notices.syncTimeNotices();
    expect(await dueSoon()).toHaveLength(1);
    expect(await overdue()).toHaveLength(1);
  });

  it('no crea «próxima a vencer» para la tarea de 45 min (D-06) ni para tareas completadas', async () => {
    const { services, login } = setup();
    await login(ANA);
    await services.notices.syncTimeNotices();
    const notices = await services.notices.listMine();
    expect(notices.some((n) => n.type === 'due_soon' && n.taskId === 't-stand')).toBe(false);
    expect(notices.some((n) => n.taskId === 't-kits' && (n.type === 'due_soon' || n.type === 'overdue'))).toBe(false);
  });

  it('un administrador no tiene avisos (R23.5)', async () => {
    const { services, login } = setup();
    await login(ADMIN);
    await services.notices.syncTimeNotices();
    expect(await services.notices.listMine()).toEqual([]);
    expect(await services.notices.countUnread()).toBe(0);
  });
});

describe('avisos: lectura', () => {
  it('lista del más reciente al más antiguo y marca todos como leídos (R26.2, R26.4)', async () => {
    const { services, login } = setup();
    await login(ANA);
    const notices = await services.notices.listMine();
    const times = notices.map((notice) => notice.createdAt.getTime());
    expect(times).toEqual([...times].sort((a, b) => b - a));
    expect(await services.notices.countUnread()).toBe(3); // Campana en 3 con los datos de demo (R26.3)
    await services.notices.markAllRead();
    expect(await services.notices.countUnread()).toBe(0);
  });
});

describe('persistencia', () => {
  it('guarda los cambios, resiembra con otra versión y con resetDemoData', async () => {
    const { services, login, storage } = setup();
    await login(ADMIN);
    await services.tasks.archive('t-checkin');
    const reopened = createMemoryServices({ storage, clock: { now: () => START }, timeZone: TZ });
    expect((await reopened.tasks.listForBoard()).map((task) => task.id)).not.toContain('t-checkin');

    // Otra versión del esquema → se descarta y se resiembra.
    const stored = JSON.parse(storage.getItem(STORAGE_KEY) ?? '{}');
    storage.setItem(STORAGE_KEY, JSON.stringify({ ...stored, version: -1 }));
    const reseeded = createMemoryServices({ storage, clock: { now: () => START }, timeZone: TZ });
    await reseeded.auth.signIn(ADMIN, DEMO_PASSWORD);
    expect((await reseeded.tasks.listForBoard()).map((task) => task.id)).toContain('t-checkin');

    await reseeded.tasks.archive('t-checkin');
    reseeded.resetDemoData();
    await reseeded.auth.signIn(ADMIN, DEMO_PASSWORD);
    expect((await reseeded.tasks.listForBoard()).map((task) => task.id)).toContain('t-checkin');
  });

  it('resiembra pasado el TTL: las fechas relativas dejarían de tener sentido', async () => {
    const storage = createMemoryStorage();
    createMemoryServices({ storage, clock: { now: () => START }, timeZone: TZ });
    const services = createMemoryServices({ storage, clock: { now: () => START }, timeZone: TZ });
    await services.auth.signIn(ADMIN, DEMO_PASSWORD);
    const later = new Date(START.getTime() + DEMO_TTL_MS + MINUTE);
    const afterTtl = createMemoryServices({ storage, clock: { now: () => later }, timeZone: TZ });
    expect(await afterTtl.auth.currentSession()).toBeNull(); // la resiembra también cierra la sesión
    const seeded = JSON.parse(storage.getItem(STORAGE_KEY) ?? '{}');
    expect(seeded.seededAt).toBe(later.toISOString());
  });
});
