/**
 * Validaciones de formularios de E1 (correo y contraseña). Viven en la UI y no en el domain porque
 * solo sirven para avisar rápido en pantalla; la base las vuelve a exigir (spec 00 §6 y §7).
 */

/** R3.3 y spec 01 §3.3: la contraseña necesita al menos 8 caracteres. */
export const MIN_PASSWORD_LENGTH = 8;

// Forma «nombre@dominio.ext»: sin espacios, una sola arroba y un punto en el dominio. No intenta
// ser el RFC completo: el objetivo es atrapar errores de tipeo, no rechazar correos raros pero válidos.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

export function isPasswordLongEnough(value: string): boolean {
  return value.length >= MIN_PASSWORD_LENGTH;
}
