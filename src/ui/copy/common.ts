import type { AppErrorCode } from '../../application/errors';

/**
 * Textos del marco común, copiados de docs/specs/01-pantallas-y-textos.md §2.
 * Si un texto cambia, se cambia primero en la spec.
 */
export const COMMON = {
  brand: 'Staff · Interact2Hack',
  // Nombre accesible del enlace de la marca: el logo lleva su propio alt y el texto «Staff» va aparte.
  brandLink: 'Staff Interact2Hack, ir al inicio',
  skipToContent: 'Saltar al contenido',
  nav: {
    label: 'Principal',
    board: 'Tablero',
    students: 'Estudiantes',
    myTasks: 'Mis tareas',
    account: 'Mi cuenta',
    signOut: 'Salir',
    // Perfil bajo el nombre, al pie del sidebar (spec 01 §2, spec 12).
    roles: { admin: 'Administrador', student: 'Staff' },
  },
  // [DECISIÓN] Enlaces de regreso de los formularios; la spec 01 solo define los del detalle de tarea
  // («‹ Mis tareas», «‹ Tablero»). Sin barra inferior en esas pantallas, este enlace es la vuelta.
  back: {
    board: '‹ Tablero',
    students: '‹ Estudiantes',
    task: '‹ Tarea',
  },
  loading: 'Cargando',
  retry: 'Reintentar',
  notFound: {
    title: 'No encontramos esta página',
    text: 'Puede que la tarea se haya archivado o que no sea tuya.',
    backHome: 'Volver al inicio',
  },
} as const;

/** Errores genéricos (spec 01 §2). Los específicos de cada pantalla viven en su propio módulo de copy. */
const GENERIC_ERROR: Partial<Record<AppErrorCode, string>> = {
  red: 'No hay conexión. Revisa tu internet e inténtalo otra vez.',
  sesion_vencida: 'Tu sesión terminó. Vuelve a ingresar.',
};

const UNKNOWN_ERROR = 'Algo salió mal. Inténtalo otra vez.';

/** Texto de un error genérico; nunca se muestra el mensaje crudo del adapter. */
export function genericErrorMessage(code: AppErrorCode): string {
  return GENERIC_ERROR[code] ?? UNKNOWN_ERROR;
}
