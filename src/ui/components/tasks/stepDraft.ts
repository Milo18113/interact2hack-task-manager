/**
 * Un paso mientras se edita (DESIGN.md §7.12). Vive junto al Editor de pasos porque es su modelo:
 * el formulario de tarea lo importa de aquí, no al revés.
 */
export interface StepDraft {
  /** Solo sirve para React y para recordar el foco; no se guarda. */
  key: string;
  /** Existe si el paso ya estaba guardado: así se conserva su avance al editar (R14.2). */
  id?: string;
  text: string;
}

let counter = 0;

export function createStepDraft(text = '', id?: string): StepDraft {
  counter += 1;
  return { key: `paso-${counter}`, id, text };
}
