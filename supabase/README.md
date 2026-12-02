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

Aplica cada archivo una sola vez. Las siguientes migraciones siguen el orden numérico.
Copia `.env.example` a `.env`, configura `VITE_DATA_SOURCE=supabase` y completa la URL y la clave pública del proyecto.
El inicio de sesión usa correo y contraseña y consulta el perfil en `public.perfiles`
por ID de Auth. Deshabilita el registro público desde la configuración de Auth del proyecto.

## Gestión de estudiantes

Después de aplicar hasta `005_admin_account_consistency.sql`, despliega la función desde la raíz del
repositorio con la CLI vinculada al proyecto de pruebas:

```powershell
npx.cmd supabase functions deploy admin-usuarios --no-verify-jwt
```

La función verifica el JWT con Auth y consulta el perfil de administrador activo antes de escribir.
Usa las credenciales de servidor del entorno de funciones. Verifica el proyecto vinculado antes del
despliegue y prueba las tres acciones con un administrador y con un estudiante.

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
La app usa `guardar_tarea_admin` para añadir el ID de solicitud en altas y los datos originales en ediciones.
Las RPC `guardar_avance_staff` y `confirmar_tarea_staff` devuelven la tarea actualizada.
En `guardar_avance_staff`, `observaciones: null` conserva el valor actual y `""` lo borra.
El tablero deriva sus estados y totales en el dominio, a partir de las tareas visibles.
