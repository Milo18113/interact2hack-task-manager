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
