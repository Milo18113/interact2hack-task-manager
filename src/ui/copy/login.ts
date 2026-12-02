import { isAppError } from '../../application/errors';

export const loginCopy = {
  title: 'Ingresar',
  subtitle: 'Organización del staff del Interact2Hack',
  email: 'Correo',
  password: 'Contraseña',
  emptyEmail: 'Escribe tu correo.',
  emptyPassword: 'Escribe tu contraseña.',
  note: 'No hay registro: tu cuenta la crea un administrador.',
  loading: 'Cargando',
  retry: 'Reintentar',
};

const authErrors = {
  credenciales_invalidas: 'El correo o la contraseña no coinciden.',
  cuenta_deshabilitada: 'Tu cuenta está deshabilitada. Habla con un administrador del staff.',
  red: 'No hay conexión. Revisa tu internet e inténtalo otra vez.',
  sesion_vencida: 'Tu sesión terminó. Vuelve a ingresar.',
  desconocido: 'Algo salió mal. Inténtalo otra vez.',
};

export function authErrorMessage(error: unknown): string {
  const code = isAppError(error) ? error.code : 'desconocido';
  switch (code) {
    case 'credenciales_invalidas':
    case 'cuenta_deshabilitada':
    case 'red':
    case 'sesion_vencida':
      return authErrors[code];
    default:
      return authErrors.desconocido;
  }
}
