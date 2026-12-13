import type { PostgrestError } from '@supabase/supabase-js';
import { AppError } from '../../application/errors';

export function postgrestError(error: PostgrestError, status: number): AppError {
  const cause = { cause: error };
  switch (error.message) {
    case 'no_autorizado':
    case 'tarea_archivada':
    case 'tarea_editada':
    case 'tarea_en_ejecucion':
    case 'confirmacion_cambio':
    case 'descripcion_larga':
    case 'lugar_repetido':
    case 'ya_confirmada':
    case 'pasos_incompletos':
    case 'sin_pasos':
      return new AppError(error.message, undefined, cause);
    default:
      if (status === 0) return new AppError('red', undefined, cause);
      if (status === 401) return new AppError('sesion_vencida', undefined, cause);
      if (status === 403) return new AppError('no_autorizado', undefined, cause);
      return new AppError('desconocido', undefined, cause);
  }
}
