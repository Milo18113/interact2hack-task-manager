import type { Step, Task } from '../../../domain';

/**
 * Tareas de ejemplo del catálogo de componentes, con fechas relativas a `now` para que cada
 * estado se vea siempre (como el seed de demo). Solo se usa en `/__componentes`.
 */
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

const ANA = { id: 'ana', name: 'Ana Torres' };
const LUIS = { id: 'luis', name: 'Luis Mena' };

function steps(total: number, checked: number): Step[] {
  return Array.from({ length: total }, (_, index) => ({
    id: `paso-${index + 1}`,
    order: index + 1,
    text: `Paso ${index + 1}`,
    checked: index < checked,
    checkedBy: index < checked ? ANA.id : null,
    checkedAt: null,
  }));
}

function task(id: string, title: string, place: string, dueAt: Date, overrides: Partial<Task> = {}): Task {
  return {
    id,
    title,
    place,
    description: '',
    dueAt,
    notes: '',
    steps: steps(5, 0),
    assignees: [ANA],
    confirmation: null,
    archivedAt: null,
    ...overrides,
  };
}

export function galleryTasks(now: Date): Record<'overdue' | 'dueSoon' | 'pending' | 'unassigned' | 'completed', Task> {
  const at = (ms: number): Date => new Date(now.getTime() + ms);
  return {
    overdue: task('g-overdue', 'Preparar la sala de mentorías del Reto 02', 'Aula 204', at(-65 * MINUTE), {
      steps: steps(4, 2),
      assignees: [ANA, LUIS],
    }),
    dueSoon: task('g-due-soon', 'Check-in de participantes', 'Hall principal', at(25 * MINUTE), {
      steps: steps(5, 3),
      assignees: [ANA, LUIS],
    }),
    pending: task('g-pending', 'Preparar el desayuno del sábado', 'Cafetería del campus', at(26 * HOUR), {
      steps: steps(3, 0),
    }),
    unassigned: task('g-unassigned', 'Rotular las mesas de los equipos', 'Aula 101', at(30 * HOUR), {
      steps: steps(3, 0),
      assignees: [],
    }),
    completed: task('g-completed', 'Repartir kits de bienvenida', 'Hall principal', at(-2 * HOUR), {
      steps: steps(4, 4),
      assignees: [ANA, LUIS],
      confirmation: { by: LUIS, at: at(-95 * MINUTE) },
    }),
  };
}
