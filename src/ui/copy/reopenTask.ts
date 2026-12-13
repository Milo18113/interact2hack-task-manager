export const REOPEN_TASK = {
  action: 'Reabrir',
  title: '¿Reabrir la tarea?',
  text: 'La tarea volverá a estar pendiente de confirmar. Se conserva quién la había confirmado.',
  cancel: 'Cancelar',
  error: 'No pudimos reabrir la tarea.',
  stale: 'La confirmación cambió. Vuelve a cargar la tarea.',
  history: 'Historial de reaperturas',
  historyEntry: (confirmedBy: string, confirmedAt: string, reopenedBy: string, reopenedAt: string) =>
    `Confirmó ${confirmedBy} · ${confirmedAt} · Reabierta por ${reopenedBy} · ${reopenedAt}`,
} as const;
