import { calendarDayDiff } from '../../domain';
import type { NoticeType } from '../../domain';
import { STATE_VERSION } from './state';
import type { DemoState, StoredNotice, StoredNoticeData, StoredStep, StoredTask, StoredUser } from './state';

/**
 * Datos de demo. TODAS las fechas son relativas a `now` (el momento de sembrar), para que el
 * demo muestre los cinco estados, una tarea «próxima a vencer» y una «nueva» a cualquier hora.
 * Es el único lugar donde viven las cuentas de demo (documentadas en el README del directorio).
 */

/** Contraseña de todas las cuentas de demo: fácil de teclear delante del cliente. */
export const DEMO_PASSWORD = 'demo1234';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const at = (now: Date, ms: number): Date => new Date(now.getTime() + ms);
const iso = (date: Date): string => date.toISOString();

/**
 * Mueve un instante hasta caer en el día calendario pedido (hoy = 0, mañana = 1…) de la zona
 * del evento. Sin esto, «dentro de 3 horas» a las 23:00 sería «Mañana» en vez de «Hoy».
 */
function onCalendarDay(target: Date, now: Date, timeZone: string, dayOffset: number): Date {
  let candidate = target;
  // Máximo 48 pasos de una hora: sobra para converger y evita un bucle infinito por error.
  for (let step = 0; step < 48; step += 1) {
    const diff = calendarDayDiff(candidate, now, timeZone);
    if (diff === dayOffset) {
      // Si ya casi es medianoche, «hoy» quedaría en el pasado o pegado a ahora y la tarea nacería
      // vencida: es preferible que caiga «mañana» a perder el estado que debe mostrar la demo.
      const usable = dayOffset > 0 || candidate.getTime() > now.getTime() + 5 * MINUTE;
      return usable ? candidate : target;
    }
    candidate = at(candidate, diff < dayOffset ? HOUR : -HOUR);
  }
  return target;
}

function user(
  id: string,
  name: string,
  email: string,
  phone: string,
  role: StoredUser['role'],
  active = true,
): StoredUser {
  return { id, name, email, phone, role, active, password: DEMO_PASSWORD };
}

function steps(taskId: string, texts: string[], checked: number, by: string, base: Date): StoredStep[] {
  return texts.map((text, index) => ({
    id: `${taskId}-p${index + 1}`,
    order: index + 1,
    text,
    checked: index < checked,
    checkedBy: index < checked ? by : null,
    checkedAt: index < checked ? iso(at(base, -(texts.length - index) * 4 * MINUTE)) : null,
  }));
}

export function buildSeed(now: Date, timeZone: string): DemoState {
  const ids = {
    daniela: 'u-admin-daniela',
    marco: 'u-admin-marco',
    ana: 'u-ana',
    luis: 'u-luis',
    sofia: 'u-sofia',
    mateo: 'u-mateo',
    valentina: 'u-valentina',
    diego: 'u-diego',
  };

  const users: StoredUser[] = [
    // R2.2: los administradores vienen creados de antemano; la herramienta no los edita.
    user(ids.daniela, 'Daniela Cruz', 'daniela.cruz@ejemplo.edu', '099 410 2201', 'admin'),
    user(ids.marco, 'Marco Vega', 'marco.vega@ejemplo.edu', '099 410 2202', 'admin'),
    user(ids.ana, 'Ana Torres', 'ana.torres@ejemplo.edu', '098 321 7701', 'student'),
    user(ids.luis, 'Luis Mena', 'luis.mena@ejemplo.edu', '098 321 7702', 'student'),
    user(ids.sofia, 'Sofía Ruiz', 'sofia.ruiz@ejemplo.edu', '098 321 7703', 'student'),
    user(ids.mateo, 'Mateo Andrade', 'mateo.andrade@ejemplo.edu', '098 321 7704', 'student'),
    user(ids.valentina, 'Valentina Cedeño', 'valentina.cedeno@ejemplo.edu', '098 321 7705', 'student'),
    // Dado de baja: sirve para comprobar D-23 y que se conserve quién confirmó (R24.4).
    user(ids.diego, 'Diego Salazar', 'diego.salazar@ejemplo.edu', '098 321 7706', 'student', false),
  ];

  const task = (
    id: string,
    title: string,
    place: string,
    dueAt: Date,
    assigneeIds: string[],
    stepTexts: string[],
    checked: number,
    extra: Partial<StoredTask> = {},
  ): StoredTask => ({
    id,
    title,
    dueAt: iso(dueAt),
    place,
    notes: '',
    steps: steps(id, stepTexts, checked, assigneeIds[0] ?? ids.ana, now),
    assigneeIds,
    confirmedBy: null,
    confirmedAt: null,
    archivedAt: null,
    ...extra,
  });

  const dueMentoring = at(now, -65 * MINUTE);
  const dueCheckIn = at(now, 25 * MINUTE);
  const dueStand = at(now, 45 * MINUTE);
  const dueAudio = onCalendarDay(at(now, 3 * HOUR), now, timeZone, 0);
  const dueWifi = onCalendarDay(at(now, 4 * HOUR), now, timeZone, 0);
  const dueBreakfast = onCalendarDay(at(now, DAY), now, timeZone, 1);
  const dueLabels = onCalendarDay(at(now, DAY + 2 * HOUR), now, timeZone, 1);
  const dueTalk = onCalendarDay(at(now, 3 * DAY), now, timeZone, 3);

  const tasks: StoredTask[] = [
    // Vencida con varios responsables y avance a medias (R15: no desaparece).
    task(
      't-mentorias',
      'Preparar la sala de mentorías del Reto 02',
      'Aula 204',
      dueMentoring,
      [ids.ana, ids.luis],
      [
        'Acomodar las 12 mesas por equipos',
        'Probar el proyector y el micrófono',
        'Dejar agua y vasos en cada mesa',
        'Pegar el mapa de mentores en la entrada',
      ],
      2,
    ),
    // Vencida sin avance, de otro estudiante.
    task(
      't-credenciales',
      'Imprimir las credenciales del staff',
      'Secretaría',
      at(now, -3 * HOUR),
      [ids.mateo],
      ['Imprimir las 40 credenciales', 'Plastificarlas', 'Entregarlas en la mesa de registro'],
      0,
    ),
    // En ejecución y próxima a vencer (25 min), compartida: el caso de la Señal «¡Sigamos!».
    task(
      't-checkin',
      'Check-in de participantes',
      'Hall principal',
      dueCheckIn,
      [ids.ana, ids.valentina],
      [
        'Instalar las 3 mesas de registro',
        'Conectar los lectores de QR',
        'Imprimir la lista de inscritos',
        'Colocar los letreros de ingreso',
        'Avisar al equipo que ya abrimos puertas',
      ],
      3,
      { description: 'Pedir las llaves en recepción antes de las 7:00.' },
    ),
    // Pendiente a 45 min: NO lleva la marca «Próxima» (D-06).
    task(
      't-stand',
      'Armar el stand de patrocinadores',
      'Hall principal',
      dueStand,
      [ids.ana],
      ['Montar las 4 mesas', 'Colocar los banners', 'Probar las tomas de corriente', 'Dejar los folletos'],
      0,
    ),
    // En ejecución con varios responsables y observaciones compartidas (R10, R13.2).
    task(
      't-audio',
      'Montar el audio del teatro',
      'Teatro',
      dueAudio,
      [ids.luis, ids.sofia, ids.mateo],
      ['Instalar los parlantes', 'Conectar la consola', 'Probar los micrófonos inalámbricos', 'Dejar el plan de sonido'],
      2,
      { notes: 'Falta un cable XLR; ya lo pedí a bodega.' },
    ),
    // Completada: confirmó Sofía, Ana la comparte (aviso «Completada por otra persona»).
    task(
      't-kits',
      'Repartir kits de bienvenida',
      'Hall principal',
      at(now, -2 * HOUR),
      [ids.sofia, ids.ana],
      ['Contar los kits', 'Separarlos por equipo', 'Entregarlos a cada capitán', 'Anotar los faltantes'],
      4,
      { confirmedBy: ids.sofia, confirmedAt: iso(at(now, -95 * MINUTE)) },
    ),
    // Sin responsables: grupo «No asignadas».
    task(
      't-rotular',
      'Rotular las mesas de los equipos',
      'Aula 101',
      dueLabels,
      [],
      ['Imprimir los 12 rótulos', 'Pegarlos en cada mesa', 'Revisar que no falte ningún equipo'],
      0,
    ),
    // Nueva para Ana (aviso sin leer) y para mañana.
    task(
      't-desayuno',
      'Preparar el desayuno del sábado',
      'Cafetería del campus',
      dueBreakfast,
      [ids.ana],
      ['Confirmar el pedido con la cafetería', 'Montar la mesa de café', 'Rotular las opciones sin gluten'],
      0,
    ),
    // En 3 días.
    task(
      't-charla',
      'Charla inaugural',
      'Aula 101',
      dueTalk,
      [ids.valentina, ids.luis],
      ['Probar la presentación en el proyector', 'Reservar las dos primeras filas', 'Avisar al ponente'],
      0,
    ),
    // Pendiente de hoy, de otra persona.
    task(
      't-wifi',
      'Revisar el wifi del auditorio',
      'Auditorio',
      dueWifi,
      [ids.valentina],
      ['Probar la red con 5 celulares', 'Anotar la clave en el cartel', 'Avisar a sistemas si falla'],
      0,
    ),
    // Archivada: nadie debe verla (R17.2), pero queda guardada.
    task(
      't-catering',
      'Cotizar el catering del domingo',
      'Oficina del staff',
      at(now, 2 * DAY),
      [ids.ana],
      ['Pedir 3 cotizaciones', 'Comparar precios'],
      1,
      { archivedAt: iso(at(now, -DAY)) },
    ),
    // Completada por alguien dado de baja: no tiene responsables (R24.2) y conserva quién
    // confirmó (R24.4). El admin la ve como «Confirmó Diego Salazar (cuenta deshabilitada)».
    task(
      't-proyectores',
      'Probar los proyectores',
      'Aula 101',
      at(now, -17 * HOUR),
      [],
      ['Encender los 4 proyectores', 'Revisar la nitidez', 'Cambiar la lámpara si hace falta'],
      3,
      { confirmedBy: ids.diego, confirmedAt: iso(at(now, -18 * HOUR)) },
    ),
  ];

  const notices: StoredNotice[] = [];
  const notice = (
    studentId: string,
    taskId: string,
    type: NoticeType,
    createdAt: Date,
    read: boolean,
    data: StoredNoticeData,
    dueRef: Date | null = null,
  ): void => {
    notices.push({
      id: `n-${notices.length + 1}`,
      studentId,
      taskId,
      type,
      data,
      createdAt: iso(createdAt),
      readAt: read ? iso(at(createdAt, 5 * MINUTE)) : null,
      dueRef: dueRef ? iso(dueRef) : null,
    });
  };

  // Ana: el panel muestra de todo y, sin leer, deja la Señal en «¡Sigamos!»
  // (1 vencida · 1 en 25 min · 1 nueva) y la Campana en 3.
  notice(ids.ana, 't-desayuno', 'assigned', at(now, -8 * MINUTE), false, {
    title: 'Preparar el desayuno del sábado',
    place: 'Cafetería del campus',
    dueAt: iso(dueBreakfast),
  });
  notice(ids.ana, 't-kits', 'completed_by_other', at(now, -95 * MINUTE), false, {
    title: 'Repartir kits de bienvenida',
    actorName: 'Sofía Ruiz',
  });
  notice(ids.ana, 't-mentorias', 'overdue', dueMentoring, false, { title: 'Preparar la sala de mentorías del Reto 02', dueAt: iso(dueMentoring) }, dueMentoring);
  notice(ids.ana, 't-checkin', 'time_or_place_changed', at(now, -50 * MINUTE), true, {
    title: 'Check-in de participantes',
    dueAt: iso(dueCheckIn),
    changedField: 'time',
  });
  notice(ids.ana, 't-stand', 'assigned', at(now, -2 * HOUR), true, {
    title: 'Armar el stand de patrocinadores',
    place: 'Hall principal',
    dueAt: iso(dueStand),
  });
  notice(ids.ana, 't-audio', 'removed', at(now, -26 * HOUR), true, { title: 'Montar el audio del teatro' });
  notice(ids.ana, 't-catering', 'archived', at(now, -DAY), true, { title: 'Cotizar el catering del domingo' });

  notice(ids.luis, 't-charla', 'assigned', at(now, -3 * HOUR), true, {
    title: 'Charla inaugural',
    place: 'Aula 101',
    dueAt: iso(dueTalk),
  });
  notice(ids.luis, 't-mentorias', 'overdue', dueMentoring, false, { title: 'Preparar la sala de mentorías del Reto 02', dueAt: iso(dueMentoring) }, dueMentoring);

  notice(ids.sofia, 't-audio', 'assigned', at(now, -5 * HOUR), true, {
    title: 'Montar el audio del teatro',
    place: 'Teatro',
    dueAt: iso(dueAudio),
  });

  notice(ids.valentina, 't-wifi', 'assigned', at(now, -12 * MINUTE), false, {
    title: 'Revisar el wifi del auditorio',
    place: 'Auditorio',
    dueAt: iso(dueWifi),
  });

  notice(ids.mateo, 't-credenciales', 'overdue', at(now, -3 * HOUR), false, { title: 'Imprimir las credenciales del staff', dueAt: iso(at(now, -3 * HOUR)) }, at(now, -3 * HOUR));

  return {
    version: STATE_VERSION,
    seededAt: iso(now),
    sessionUserId: null,
    recovery: null,
    users,
    tasks,
    notices,
  };
}
