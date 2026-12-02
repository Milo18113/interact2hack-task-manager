/**
 * Textos del tablero (admin), copiados de docs/specs/01-pantallas-y-textos.md §5.1.
 * Si un texto cambia, se cambia primero en la spec (AGENTS.md §7).
 * Los títulos de grupo («Vencidas · 1») y la franja salen de `copy/tasks.ts`.
 */
export const BOARD = {
  title: 'Tablero',
  createTask: 'Crear tarea',
  /** Nombre accesible del Indicador (lista de cinco celdas, una por estado). */
  summaryLabel: 'Resumen por estado',
  empty: {
    title: 'Todavía no hay tareas',
    text: 'Crea la primera y asígnala a tu staff.',
  },
  // [DECISIÓN DE SPEC] La spec 01 no define qué dice el tablero cuando no carga; se redactó en
  // el tono del marco común (spec 01 §2). El texto del motivo sale de `genericErrorMessage`.
  loadError: {
    title: 'No se pudo cargar el tablero',
  },
  // [DECISIÓN DE SPEC] Si falla una actualización automática, el tablero conserva lo último que
  // cargó (en un evento la conexión se cae a ratos) y avisa en vez de mostrar datos viejos en silencio.
  refreshFailed: 'No se pudo actualizar el tablero. Ves lo último que cargó.',
} as const;
