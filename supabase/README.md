# Supabase

En el SQL Editor del proyecto remoto, aplica los archivos en este orden:

1. `schema.sql` para inicializar las tablas y las políticas de acceso.
2. `migrations/000_rpc_tareas.sql` para instalar las funciones de tareas.
3. `migrations/001_staff_task_execution.sql` para habilitar la atribución histórica y distinguir
   las tareas archivadas al guardar o confirmar desde un detalle abierto.
4. `migrations/002_staff_write_results.sql` para que las escrituras del staff devuelvan la tarea
   actualizada y un guardado de pasos pueda conservar las observaciones vigentes.
5. `migrations/003_admin_student_disable.sql` para instalar la baja transaccional de estudiantes.
6. `migrations/004_admin_write_consistency.sql` para proteger altas y ediciones de tareas.
7. `migrations/005_admin_account_consistency.sql` para guardar Auth y perfiles en la misma transacción.
8. `migrations/006_password_recovery_profile.sql`: instalaba la consulta previa de la recuperación; la 011 la elimina (DT-20).
9. `migrations/007_avisos.sql` para instalar los avisos y sus RPC.
10. `migrations/008_descripcion_tarea.sql` para guardar la descripción de la tarea.
11. `migrations/009_lugares.sql` para instalar el catálogo y sus RPC.
12. `migrations/010_reabrir_y_bloqueo.sql` para limitar la edición en ejecución, reabrir tareas y guardar su historial.
13. `migrations/011_recuperacion_sin_enumeracion.sql` para eliminar la RPC que revelaba qué correos tienen cuenta (DT-20). **En el proyecto alojado, aplícala después de publicar el frontend nuevo:** el bundle anterior todavía llama a esa RPC y `/recuperar` fallaría con un error genérico.
14. `migrations/012_reabrir_reinicia_checklist.sql` para desmarcar todos los pasos al reabrir una tarea, conservando el historial y los avisos.

El equipo reportó que el proyecto alojado ya tiene las migraciones aplicadas. Usa esta secuencia para inicializar una base nueva. La [verificación del proyecto alojado](../docs/specs/verificacion.md#recorrido-en-supabase-alojado) sigue pendiente.

Los avisos por hora se sincronizan mientras el estudiante tiene la aplicación abierta.
Las asignaciones hechas antes de la migración conservan sus tareas y pueden generar avisos de
vencimiento, sin crear avisos retroactivos de asignación.

Aplica cada archivo una sola vez.
Copia `.env.example` a `.env.local`, configura `VITE_DATA_SOURCE=supabase` y completa la URL y la clave pública del proyecto.
El inicio de sesión usa correo y contraseña y consulta el perfil en `public.perfiles`
por ID de Auth. Deshabilita el registro público desde la configuración de Auth del proyecto. El 13 de diciembre de 2026, la consulta de solo lectura confirmó que seguía habilitado. Para verificar la recuperación, configura las URLs de redirección para el origen que se usa en pruebas.

## Gestión de estudiantes

La función está implementada en `functions/admin-usuarios/` y se despliega por separado del frontend. El proyecto alojado respondió `204` al preflight el 13 de diciembre. Los pasos siguientes sirven para desplegarla en otro proyecto o actualizarla.
Confirma en el SQL Editor del proyecto de pruebas que están aplicadas las migraciones hasta
`005_admin_account_consistency.sql`. Luego ejecuta desde la raíz del repositorio:

```sh
npx supabase login
npx supabase functions deploy admin-usuarios --project-ref <referencia-del-proyecto> --use-api --no-verify-jwt
```

Usa la referencia del proyecto configurado en `VITE_SUPABASE_URL`. La función verifica el JWT
con Auth y consulta el perfil de administrador activo antes de escribir. Usa las credenciales de
servidor del entorno de funciones.

Para habilitar «Restablecer contraseña» (spec 13), vuelve a desplegar `admin-usuarios` con el comando anterior antes de publicar el frontend. La acción cambia la contraseña del estudiante activo mediante Auth y no requiere migraciones ni un envío por correo.

Si el preflight `OPTIONS /functions/v1/admin-usuarios` responde `404 NOT_FOUND`, comprueba el
despliegue en ese proyecto. Después del despliegue, el preflight debe responder `204`.
Desde la aplicación, crea un estudiante de prueba, inicia sesión con su contraseña inicial,
edita su perfil y dale de baja. Verifica que pierda el acceso y que deje de figurar en sus tareas.

La baja quita el acceso y las asignaciones antes de pedir el bloqueo a Auth. Si ese bloqueo
falla, vuelve a intentar «Dar de baja» desde el diálogo, o repite la acción `dar_de_baja`
para el mismo ID con la sesión de un administrador. Para un alta o una edición con respuesta
perdida, reintenta con el mismo formulario y los mismos datos.

## Datos de demo

`seed.sql` contiene usuarios ficticios con una contraseña conocida. Úsalo únicamente en una base local y descartable.

| Cuenta local | Perfil |
| --- | --- |
| `admin@example.test` | Administrador |
| `ana@example.test` | Estudiante con tareas compartidas con Luis |
| `luis@example.test` | Estudiante con una tarea vencida |

Las cuentas de demo usan `Interact2Hack-demo`.

Para crear o editar una tarea, llama a `guardar_tarea` con `titulo`, `vence_en`, `lugar`,
`pasos` como `[{ "texto": "Preparar el aula" }]` y `responsables` como un arreglo de UUID.
En edición incluye `id` de la tarea y el `id` de cada paso existente para conservar su avance.
La app llama a `guardar_tarea_con_descripcion`. Esta delega en `guardar_tarea_admin` para aplicar el ID de solicitud en altas y comparar los datos originales en ediciones.
Las RPC `guardar_avance_staff` y `confirmar_tarea_staff` devuelven la tarea actualizada.
En `guardar_avance_staff`, `observaciones: null` conserva el valor actual y `""` lo borra.
El tablero deriva sus estados y totales en el dominio, a partir de las tareas visibles.

## Descripción de tarea

Aplica `migrations/008_descripcion_tarea.sql` después de `007_avisos.sql` antes de publicar el
frontend de la spec 10. La app guarda mediante `guardar_tarea_con_descripcion`. Una descripción
ausente conserva la existente al editar y una cadena vacía la elimina.

## Edición en ejecución y reapertura

Aplica `010_reabrir_y_bloqueo.sql` después de `007_avisos.sql`. La migración mantiene los avisos de asignación, retiro y cambio de horario o lugar. `reabrir_tarea` recibe el ID de tarea y el instante de la confirmación vista por el administrador en milisegundos Unix.

## Catálogo de lugares

Aplica `migrations/009_lugares.sql` después de `008_descripcion_tarea.sql` antes de publicar el
frontend de la spec 09. La migración instala el catálogo inicial y las RPC de administrador.
Las tareas conservan su lugar como texto independiente del catálogo.
