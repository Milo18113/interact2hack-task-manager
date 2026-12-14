/**
 * Errores que un adapter puede devolver, con los códigos de las RPC (spec 00 §4) más los
 * de Auth y red. La UI los traduce con los textos de la spec 01; nunca muestra el mensaje crudo.
 */
export type AppErrorCode =
  | 'no_autorizado'
  | 'pasos_incompletos'
  | 'ya_confirmada'
  | 'tarea_archivada'
  | 'tarea_editada'
  | 'tarea_en_ejecucion'
  | 'confirmacion_cambio'
  | 'descripcion_larga'
  | 'sin_pasos'
  | 'correo_repetido'
  | 'lugar_repetido'
  | 'credenciales_invalidas'
  | 'contrasena_repetida'
  | 'limite_solicitudes_recuperacion'
  | 'cuenta_deshabilitada'
  | 'sesion_vencida'
  | 'no_encontrada'
  | 'red'
  | 'desconocido';

export class AppError extends Error {
  readonly code: AppErrorCode;

  constructor(code: AppErrorCode, message?: string, options?: { cause?: unknown }) {
    super(message ?? code, options);
    this.name = 'AppError';
    this.code = code;
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}
