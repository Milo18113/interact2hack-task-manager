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
