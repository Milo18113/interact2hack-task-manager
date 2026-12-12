import type { RelativeDay } from '../../domain';
import { relativeDayLabel } from './tasks';

/**
 * Textos de «Mis tareas» y del detalle de tarea del estudiante (E3), copiados de
 * docs/specs/01-pantallas-y-textos.md §4.1 y §4.3 (y §5.2 para la vista del administrador).
 * Si un texto cambia, se cambia primero en la spec (AGENTS.md §7).
 */

export const MY_TASKS = {
  title: 'Mis tareas',
  empty: 'No tienes tareas asignadas. Cuando un administrador te asigne una, aparecerá aquí.',
} as const;

/** «A», «A y B», «A, B y C» (spec 01 §4.3). */
export function joinNames(names: readonly string[]): string {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} y ${names[names.length - 1]}`;
}

const lowerFirst = (text: string): string => text.charAt(0).toLowerCase() + text.slice(1);

function missingStepsText(missing: number): string {
  return missing === 1 ? 'Falta 1 paso por marcar' : `Faltan ${missing} pasos por marcar`;
}

export const TASK_DETAIL = {
  backToMyTasks: '‹ Mis tareas',
  backToBoard: '‹ Tablero',
  assignees: 'Responsables:',
  description: 'Descripción',
  notes: {
    label: 'Observaciones',
    help: 'Las ven todos los responsables de la tarea.',
    placeholder: 'Escribe algo que deba saber el resto del staff',
    empty: 'Sin observaciones.',
  },
  buttons: { save: 'Guardar avance', confirm: 'Confirmar ejecución', retry: 'Reintentar' },
  /** Ayuda de la barra inferior (spec 01 §4.3). */
  bar: {
    missing: (total: number): string => `Con los ${total} pasos marcados podrás confirmar la ejecución.`,
    allMarked: 'Están todos los pasos. Guarda para confirmar la ejecución.',
    overdue: (time: string): string => `Venció a las ${time}. Todavía puedes completarla.`,
    archived: 'Esta tarea se archivó y ya no se puede modificar.',
  },
  /**
   * Quién confirmó y cuándo (R11.4). La spec escribe «el {fecha en palabras}»; con «hoy», «ayer»
   * o «hace 3 días» ese «el» sobra en español, así que se omite.
   */
  confirmedBy: (name: string, day: RelativeDay, time: string, disabledAccount = false): string =>
    `Confirmó ${name}${disabledAccount ? ' (cuenta deshabilitada)' : ''} ${lowerFirst(relativeDayLabel(day))} a las ${time}.`,
  /** Motivo del botón «Confirmar ejecución» deshabilitado (D-14). */
  reason: {
    missing: missingStepsText,
    // [DECISIÓN DE SPEC] la spec no cubre «todos marcados pero sin guardar»: el botón sigue
    // deshabilitado y este texto dice por qué.
    saveFirst: 'Guarda tu avance para confirmar la ejecución.',
  },
  dialog: {
    title: '¿Confirmar la ejecución?',
    text: (names: readonly string[]): string =>
      names.length > 1
        ? `Se marcará como completada para ${joinNames(names)}. Quedará registrada a tu nombre.`
        : 'Se marcará como completada. Quedará registrada a tu nombre.',
    confirm: 'Confirmar ejecución',
    notYet: 'Aún no',
  },
  results: {
    saved: { title: 'Avance guardado', text: (marked: number, total: number, time: string): string => `${marked} de ${total} pasos · ${time}` },
    confirmed: { title: 'Completaste la tarea', text: (title: string, time: string): string => `Completaste «${title}» · ${time}` },
  },
  errors: {
    saveFailed: { title: 'No se pudo guardar tu avance', text: 'Tus pasos marcados siguen aquí.' },
    // [DECISIÓN DE SPEC] la spec solo define el error de guardar; confirmar usa el mismo patrón.
    confirmFailed: { title: 'No se pudo confirmar la ejecución' },
    incompleteSteps: (missing: number): string =>
      missing === 1
        ? 'Falta 1 paso por marcar. Alguien pudo desmarcarlo; revisa la lista.'
        : `Faltan ${missing} pasos por marcar. Alguien pudo desmarcar uno; revisa la lista.`,
    alreadyConfirmed: (name: string, time: string): string => `${name} ya confirmó esta tarea a las ${time}.`,
    archived: 'Esta tarea se archivó y ya no se puede modificar.',
  },
} as const;
