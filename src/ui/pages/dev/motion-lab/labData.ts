import type { Step, Task } from '../../../../domain';
import type { IconName } from '../../../components';
import type { NoticeTone } from '../../../components/Notice/Notice';

/**
 * Datos del laboratorio de movimiento (`/__movimiento`, solo en desarrollo). Tareas realistas del
 * Interact2Hack en los lugares que dio el cliente el 2 de diciembre, con fechas relativas a `now`
 * para que siempre haya una vencida, una próxima a vencer, una pendiente y una completada.
 */
const MINUTE = 60_000;

const ANA = { id: 'ana', name: 'Ana Torres' };
const LUIS = { id: 'luis', name: 'Luis Mena' };
const SOFIA = { id: 'sofia', name: 'Sofía Ruiz' };

function steps(texts: readonly string[], checked: number): Step[] {
  return texts.map((text, index) => ({
    id: `paso-${index + 1}`,
    order: index + 1,
    text,
    checked: index < checked,
    checkedBy: index < checked ? ANA.id : null,
    checkedAt: null,
  }));
}

function task(id: string, title: string, place: string, dueAt: Date, overrides: Partial<Task>): Task {
  return {
    id,
    title,
    place,
    description: '',
    dueAt,
    notes: '',
    steps: [],
    assignees: [ANA],
    confirmation: null,
    archivedAt: null,
    ...overrides,
  };
}

export function labTasks(now: Date): Task[] {
  const at = (minutes: number): Date => new Date(now.getTime() + minutes * MINUTE);
  return [
    task('lab-checkin', 'Check-in de participantes', 'Salón Azul', at(25), {
      description: 'Los capitanes firman por todo su equipo. Si falta alguien, avisa por el grupo del staff.',
      steps: steps(
        [
          'Montar la mesa de registro',
          'Imprimir la lista de equipos',
          'Entregar las credenciales',
          'Revisar que cada capitán firme',
          'Reportar los ausentes',
        ],
        3,
      ),
      assignees: [ANA, LUIS],
    }),
    task('lab-mentorias', 'Preparar la sala de mentorías del Reto 02', 'Casa Blanca', at(-40), {
      steps: steps(['Ordenar las mesas', 'Conectar el proyector', 'Pegar la señalética', 'Dejar agua en cada mesa'], 2),
      assignees: [ANA, SOFIA],
    }),
    task('lab-audio', 'Probar el audio de la inauguración', 'Teatro Shakespeare', at(180), {
      steps: steps(['Probar los micrófonos inalámbricos', 'Revisar la consola', 'Cargar la música de entrada'], 0),
    }),
    task('lab-kits', 'Repartir kits de bienvenida', 'Patio interno Da Vinci', at(-120), {
      steps: steps(['Contar los kits', 'Separarlos por equipo', 'Entregarlos a cada capitán'], 3),
      assignees: [ANA, LUIS],
      confirmation: { by: LUIS, at: at(-95) },
    }),
  ];
}

export interface LabNotice {
  id: string;
  tone: NoticeTone;
  icon: IconName;
  title: string;
  time: string;
  text: string;
}

/**
 * Avisos de ejemplo. En la app los arma `copy/notices.ts` desde las entidades; aquí van ya redactados
 * con los mismos textos de la spec 01 §4.2, porque el laboratorio solo prueba el movimiento.
 */
export function labNotices(timeOf: (minutesAgo: number) => string): LabNotice[] {
  return [
    { id: 'n1', tone: 'amber', icon: 'hourglass', title: 'Próxima a vencer', time: timeOf(2), text: '«Check-in de participantes» vence en 25 min · faltan 2 pasos' },
    { id: 'n2', tone: 'lime', icon: 'play', title: 'Nueva tarea para ti', time: timeOf(9), text: '«Probar el audio de la inauguración» · Teatro Shakespeare' },
    { id: 'n3', tone: 'purple', icon: 'pin', title: 'Cambió el lugar', time: timeOf(31), text: '«Preparar la sala de mentorías del Reto 02» ahora es en Casa Blanca' },
    { id: 'n4', tone: 'red', icon: 'alert', title: 'Tarea vencida', time: timeOf(40), text: '«Preparar la sala de mentorías del Reto 02» venció. Todavía puedes completarla.' },
    { id: 'n5', tone: 'gray', icon: 'check', title: 'Completada por otra persona', time: timeOf(95), text: 'Luis Mena completó «Repartir kits de bienvenida»' },
  ];
}
