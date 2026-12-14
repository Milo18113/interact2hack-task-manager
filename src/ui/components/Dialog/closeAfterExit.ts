/**
 * Cierra un `<dialog>` cuando termina su animación de salida (spec 12, L-07).
 *
 * El `<dialog>` nativo desaparece en el acto al llamar a `close()`, así que la salida no se vería.
 * Primero se marca con `data-closing` (el CSS le pone la animación de salida) y `close()` llega
 * cuando esas animaciones terminan. Sin animaciones (movimiento reducido, o jsdom en los tests, que
 * no implementa `getAnimations`) se cierra en el acto, igual que antes.
 *
 * Devuelve la función que cancela el cierre pendiente: si el diálogo se vuelve a abrir a mitad de
 * la salida, no se cierra.
 */
export function closeAfterExit(dialog: HTMLDialogElement): () => void {
  let cancelled = false;
  dialog.dataset.closing = '';
  // Mientras sale no acepta toques ni teclado: un Enter o un toque sobre «Confirmar ejecución» que
  // se desvanece no debe confirmar tras «Aún no» (revisión adversarial de la spec 12).
  dialog.inert = true;

  const finish = () => {
    if (cancelled) return;
    delete dialog.dataset.closing;
    dialog.inert = false;
    dialog.close();
  };

  // `getAnimations()` fuerza el cálculo de estilos, así que ya incluye la salida recién puesta.
  const animations = typeof dialog.getAnimations === 'function' ? dialog.getAnimations() : [];
  if (animations.length === 0) {
    finish();
  } else {
    void finishAfter(animations, finish);
  }

  return () => {
    cancelled = true;
    delete dialog.dataset.closing;
    dialog.inert = false;
  };
}

async function finishAfter(animations: readonly Animation[], finish: () => void): Promise<void> {
  // `allSettled`: una animación reemplazada por otra rechaza su `finished`, y aun así hay que cerrar.
  await Promise.allSettled(animations.map((animation) => animation.finished));
  finish();
}
