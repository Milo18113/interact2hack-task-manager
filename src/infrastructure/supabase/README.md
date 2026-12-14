# infrastructure/supabase

`createSupabaseServices.ts` conecta los ports con el cliente compartido de `src/lib/supabase.ts`
cuando `VITE_DATA_SOURCE=supabase`. El cliente usa la URL y la clave pública de `.env`.

- Auth y perfil usan la misma sesión que las consultas de tareas.
- Las lecturas de tareas respetan RLS. El adapter recupera el nombre de quien confirmó mediante
  `confirmantes_de_tareas`, que solo devuelve datos de tareas visibles.
- Las escrituras usan las RPC y devuelven errores de aplicación para que la interfaz muestre los
  textos de la spec. Guardar avance transmite solo los pasos modificados.
- La gestión de estudiantes usa la Edge Function `admin-usuarios` y la RPC de baja de la
  migración `003_admin_student_disable.sql`.
- `SupabaseNoticeRepository` lee el historial protegido por RLS y llama las RPC de la
  migración `007_avisos.sql`. Conserva la instantánea de los avisos de tareas retiradas o archivadas.
- `SupabaseTaskRepository` guarda descripciones mediante la migración 008 y consulta el historial de reaperturas de la migración 010.
- `SupabasePlaceRepository` administra el catálogo de la migración 009.

El [índice de verificación](../../../docs/specs/verificacion.md) documenta el recorrido pendiente con cuentas reales.

El [orden de aplicación en el SQL Editor](../../../supabase/README.md) está documentado junto a las migraciones.
