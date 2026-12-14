import type { AppErrorCode } from '../../application/errors';
import { genericErrorMessage } from './common';

/**
 * Textos de acceso y cuenta (E1), copiados de docs/specs/01-pantallas-y-textos.md §3.
 * Si un texto cambia, se cambia primero en la spec. Lo marcado «[no está en la spec]» es un texto
 * que la spec no define y que se agregó para que la pantalla funcione.
 */

export const LOGIN = {
  title: 'Ingresar',
  subtitle: 'Organización del staff del Interact2Hack',
  email: 'Correo',
  password: 'Contraseña',
  submit: 'Ingresar',
  // [no está en la spec] mientras se espera la respuesta.
  submitting: 'Ingresando…',
  forgot: 'Olvidé mi contraseña',
  note: 'No hay registro: tu cuenta la crea un administrador.',
  errors: {
    emailRequired: 'Escribe tu correo.',
    passwordRequired: 'Escribe tu contraseña.',
    invalidCredentials: 'El correo o la contraseña no coinciden.',
    accountDisabled: 'Tu cuenta está deshabilitada. Habla con un administrador del staff.',
  },
} as const;

/** Error de login: el mismo texto para correo inexistente y contraseña incorrecta (AC-E1-03). */
export function loginErrorMessage(code: AppErrorCode): string {
  if (code === 'credenciales_invalidas') return LOGIN.errors.invalidCredentials;
  if (code === 'cuenta_deshabilitada') return LOGIN.errors.accountDisabled;
  return genericErrorMessage(code);
}

export const RECOVER = {
  title: 'Recuperar contraseña',
  text: 'Solicita un enlace para cambiar tu contraseña con el correo de tu cuenta.',
  email: 'Correo',
  submit: 'Enviar enlace',
  // [no está en la spec] mientras se espera la respuesta.
  submitting: 'Enviando…',
  back: 'Volver a ingresar',
  // Texto neutro (DT-20): no confirma si el correo tiene cuenta.
  successTitle: 'Solicitud recibida',
  success: (email: string): string =>
    `Si recibes un enlace de recuperación en ${email}, ábrelo para continuar. Si no llega, revisa el correo no deseado y espera unos minutos antes de volver a pedirlo.`,

  errors: {
    emailRequired: 'Escribe tu correo.',
    rateLimited: 'Demasiadas solicitudes. Espera unos minutos antes de volver a intentarlo.',
    // Texto de spec 01 §5.5, reutilizado: la spec no define uno propio para esta pantalla.
    emailInvalid: 'Revisa el correo: debe tener la forma nombre@dominio.',
  },
} as const;

export const RESET = {
  title: 'Nueva contraseña',
  newPassword: 'Contraseña nueva',
  repeatPassword: 'Repite la contraseña',
  help: 'Mínimo 8 caracteres.',
  submit: 'Guardar contraseña',
  // [no está en la spec] mientras se espera la respuesta.
  submitting: 'Guardando…',
  success: 'Listo, ya tienes tu contraseña nueva.',
  linkExpired: 'El enlace venció o ya no es válido. Pide uno nuevo.',
  requestAnother: 'Pedir otro enlace',
  errors: {
    samePassword: 'La contraseña nueva debe ser distinta de la actual.',
    tooShort: 'La contraseña necesita al menos 8 caracteres.',
    mismatch: 'Las contraseñas no coinciden.',
  },
} as const;

export const ACCOUNT = {
  title: 'Mi cuenta',
  name: 'Nombre',
  email: 'Correo',
  phone: 'Teléfono',
  /** Solo para el estudiante (R4.4). */
  readOnlyNote: 'Si tus datos están mal, pídele a un administrador que los corrija.',
  sectionTitle: 'Cambiar contraseña',
  currentPassword: 'Contraseña actual',
  newPassword: 'Contraseña nueva',
  repeatPassword: 'Repite la contraseña',
  help: 'Mínimo 8 caracteres.',
  submit: 'Cambiar contraseña',
  // [no está en la spec] mientras se espera la respuesta.
  submitting: 'Cambiando…',
  success: 'Cambiaste tu contraseña.',
  errors: {
    // [no está en la spec] la spec solo define «no coincide»; este cubre el campo vacío.
    currentRequired: 'Escribe tu contraseña actual.',
    currentWrong: 'Tu contraseña actual no coincide.',
    tooShort: 'La contraseña necesita al menos 8 caracteres.',
    mismatch: 'Las contraseñas no coinciden.',
  },
} as const;
