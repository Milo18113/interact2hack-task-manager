import { isAppError } from '../../../application/errors';
import type { AppErrorCode } from '../../../application/errors';

/** El código de un error del adapter; cualquier otra cosa que se lance es `desconocido`. */
export function toAppErrorCode(error: unknown): AppErrorCode {
  return isAppError(error) ? error.code : 'desconocido';
}
