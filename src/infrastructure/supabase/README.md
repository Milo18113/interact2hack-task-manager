# infrastructure/supabase

`createSupabaseServices.ts` conecta los ports con el cliente compartido de `src/lib/supabase.ts`
cuando `VITE_DATA_SOURCE=supabase`. El cliente usa la URL y la clave pública de `.env`.

- Auth y perfil usan la misma sesión que las consultas de tareas.
- Las lecturas de tareas respetan RLS. El adapter recupera el nombre de quien confirmó mediante
  `confirmantes_de_tareas`, que solo devuelve datos de tareas visibles.
- Las escrituras usan las RPC y devuelven errores de aplicación para que la interfaz muestre los
  textos de la spec. Guardar avance transmite solo los pasos modificados.
- Los avisos y las pantallas de gestión de estudiantes siguen disponibles en el demo en memoria.
  En Supabase quedan pendientes la tabla y RPC de avisos y la Edge Function `admin-usuarios`.

El [orden de aplicación en el SQL Editor](../../../supabase/README.md) está documentado junto a las migraciones.
