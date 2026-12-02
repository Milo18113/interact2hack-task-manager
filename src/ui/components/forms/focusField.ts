/**
 * Lleva el foco al primer campo con error tras un envío fallido. `Field` no reenvía `ref`, así que
 * se busca por id; sin el foco, un lector de pantalla no sabría que el envío no pasó.
 */
export function focusField(id: string): void {
  document.getElementById(id)?.focus();
}
