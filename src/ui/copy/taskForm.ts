import type { AppErrorCode } from '../../application/errors';
import { genericErrorMessage } from './common';
import { TASK_DETAIL } from './execution';

/**
 * Textos de la gestión de tareas del administrador (E2), copiados de
 * docs/specs/01-pantallas-y-textos.md §5.2 (acciones y diálogo de archivar) y §5.3 (formulario).
 * Si un texto cambia, se cambia primero en la spec (AGENTS.md §7).
 *
 * Los que la spec no define van marcados `[DECISIÓN]`: hay que pasarlos a la spec 01.
 */

export const IN_PROGRESS_LOCK = 'No se puede cambiar mientras está en ejecución.';

export const TASK_FORM = {
  titleCreate: 'Crear tarea',
  titleEdit: 'Editar tarea',
  submitCreate: 'Crear tarea',
  submitEdit: 'Guardar cambios',
  cancel: 'Cancelar',
  title: { label: 'Título', placeholder: 'Por ejemplo: Check-in de participantes' },
  due: { dateLabel: 'Fecha de vencimiento', timeLabel: 'Hora de vencimiento' },
  place: {
    label: 'Lugar o aula',
    help: 'Elige un lugar de la lista o escribe otro para esta tarea.',
    options: 'Lugares del evento',
    custom: 'Puedes guardar el lugar que escribiste para esta tarea.',
    edit: 'Editar lugares',
    newName: 'Nuevo lugar',
    add: 'Agregar',
    remove: 'Quitar',
    removeName: (name: string): string => `Quitar ${name}`,
    close: 'Cerrar',
    duplicate: 'Ya hay un lugar con ese nombre.',
    requiredName: 'Escribe el nombre del lugar.',
  },
  description: {
    label: 'Descripción (opcional)',
    count: (length: number): string => `${length} de 500 caracteres`,
    tooLong: 'La descripción admite hasta 500 caracteres.',
  },
  errors: {
    title: 'Escribe un título.',
    due: 'Elige la fecha y la hora de vencimiento.',
    place: 'Escribe el lugar o aula.',
    noSteps: 'Agrega al menos un paso.',
    stale: 'Alguien guardó otros cambios en esta tarea. Conserva lo que escribiste y vuelve a abrir el detalle antes de editarla.',
  },
  /** Ayuda del campo de fecha y hora (R14.3, R14.4) y aviso de fecha pasada (decisión de spec, AC-E2-21). */
  dueHelp: {
    pastDate: 'Esta fecha ya pasó: la tarea aparecerá como vencida.',
    rescheduleCompleted: 'La tarea sigue completada y conserva quién la confirmó.',
    rescheduleOverdue: 'Con la nueva fecha, la tarea vuelve a su estado según su avance.',
  },
  /** Aviso en edición cuando cambia la hora o el lugar y quedan responsables (R25.2). */
  timeOrPlaceChanged: 'Sus responsables verán que cambió la hora o el lugar.',
  /** [DECISIÓN] Error al guardar, con el mismo patrón que «No se pudo guardar tu avance» (spec 01 §4.3). */
  saveError: { title: 'No se pudo guardar la tarea', text: 'Lo que escribiste sigue aquí.' },
  /** [DECISIÓN] Cargar el formulario falla (estudiantes o tarea). */
  loadError: 'No pudimos cargar el formulario.',
} as const;

export const STEPS_EDITOR = {
  label: 'Pasos del checklist',
  placeholder: (n: number): string => `Describe el paso ${n}`,
  add: 'Agregar paso',
  remove: (n: number): string => `Quitar paso ${n}`,
  /** Motivo del botón «Quitar» deshabilitado con un solo paso (R6.2, D-22). */
  removeDisabledReason: 'La tarea necesita al menos un paso',
  /** Motivo de los pasos bloqueados en una tarea Completada (R14.2). */
  locked: 'Los pasos de una tarea completada no se pueden cambiar.',
  emptyStep: (n: number): string => `Escribe el paso ${n} o quítalo.`,
  /** [DECISIÓN] El reordenamiento no está en la spec; se agrega para que no dependa de arrastrar. */
  moveUp: (n: number): string => `Subir paso ${n}`,
  moveDown: (n: number): string => `Bajar paso ${n}`,
} as const;

export const ASSIGNEE_PICKER = {
  label: 'Responsables',
  search: 'Busca por nombre',
  help: 'Sin responsables, la tarea queda No asignada.',
  noMatches: (query: string): string => `Ningún estudiante activo coincide con «${query}».`,
  removeChip: (name: string): string => `Quitar a ${name}`,
  /** [DECISIÓN] No hay ningún estudiante activo que ofrecer. */
  noStudents: 'Todavía no hay estudiantes activos. Crea uno en Estudiantes.',
  /** [DECISIÓN] Nombre accesible de la lista y de los elegidos. */
  listLabel: 'Estudiantes activos',
  chosenLabel: 'Responsables elegidos',
} as const;

export const TASK_FORM_FLASH = {
  created: (title: string): string => `Creaste «${title}».`,
  edited: (title: string): string => `Guardaste los cambios de «${title}».`,
  archived: (title: string): string => `Archivaste «${title}».`,
} as const;

export const ARCHIVE_TASK = {
  edit: 'Editar',
  archive: 'Archivar',
  cancel: 'Cancelar',
  dialogTitle: (title: string): string => `¿Archivar «${title}»?`,
  dialogText: 'Dejará de verse en el tablero y en la lista de sus responsables. No se puede deshacer.',
  /** [DECISIÓN] Fallo al archivar; el diálogo sigue abierto para reintentar. */
  error: 'No se pudo archivar la tarea.',
} as const;

/** Mensaje de un error al guardar o archivar: los genéricos de la spec 01 §2, o el de la RPC `sin_pasos`. */
export function saveErrorMessage(code: AppErrorCode): string {
  if (code === 'sin_pasos') return TASK_FORM.errors.noSteps;
  if (code === 'tarea_archivada') return TASK_DETAIL.errors.archived;
  if (code === 'tarea_en_ejecucion') return 'La tarea está en ejecución. Vuelve al detalle y abre el formulario de nuevo.';
  if (code === 'tarea_editada') return TASK_FORM.errors.stale;
  if (code === 'ya_confirmada') return STEPS_EDITOR.locked;
  return genericErrorMessage(code);
}
