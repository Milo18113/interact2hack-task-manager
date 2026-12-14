# Verificación · índice

Desde el 2 de diciembre la verificación de cada funcionalidad vive en la sección **Resultados** de su spec, junto con los tests, los criterios D-xx comprobados, la tabla de capturas comparadas con los wireframes y lo que falta probar contra Supabase.

| Spec | Resultados |
| --- | --- |
| 02 · Acceso y usuarios | [02-acceso-y-usuarios.md#resultados](02-acceso-y-usuarios.md#resultados) |
| 03 · Gestión de tareas | [03-gestion-de-tareas.md#resultados](03-gestion-de-tareas.md#resultados) |
| 04 · Ejecución de tareas | [04-ejecucion-de-tareas.md#resultados](04-ejecucion-de-tareas.md#resultados) |
| 05 · Tablero | [05-tablero.md#resultados](05-tablero.md#resultados) |
| 06 · Avisos y Señal | [06-avisos-y-senal.md#resultados](06-avisos-y-senal.md#resultados) |
| 07 · Navegación | [07-navegacion.md#resultados](07-navegacion.md#resultados) |
| 08 · Guardar y confirmar | [Resultados](08-guardar-y-confirmar.md#resultados) |
| 09 · Lugares | [Resultados](09-lugares.md#resultados) |
| 10 · Descripción | [Resultados](10-descripcion-de-tarea.md#resultados) |
| 11 · Edición en ejecución y reapertura | [Resultados](11-edicion-en-ejecucion-y-reabrir.md#resultados) |

## Resultado de la rama integrada

El 13 de diciembre de 2026, en `master` (`dfc29a8`), pasaron las 355 pruebas de 29 archivos, typecheck, lint, D-01 a D-03 y build. Vite emitió un aviso de tamaño del paquete. Las pruebas automatizadas y las comprobaciones locales de PostgreSQL que documenta cada spec cubren parte del recorrido.

## Comandos comunes

```sh
npm test
npm run lint
npm run typecheck
npm run check:design   # D-01, D-02 y D-03
npm run build
```

## Diseño (resumen)

- D-01 a D-03 pasan con `npm run check:design`.
- D-05, D-06, D-13 a D-18, D-22 y D-23 tienen cobertura automatizada.
- D-09 y D-24 a D-26 se midieron con Chrome headless el 1 y 2 de diciembre a 360, 390, 800 y 1280 px.
- Quedan por recorrer a mano D-07, D-10, D-11, D-12 y D-19 a D-21.

## Recorrido en Supabase alojado

El equipo reportó que aplicó las migraciones `000`–`010`. El 13 de diciembre se comprobó que `admin-usuarios` responde `204` al preflight y que Auth mantiene habilitado el registro público. Antes de dar por aprobada la verificación de acceso, deshabilita el registro público y comprueba la recuperación por correo con la URL de prueba. Consulta la [configuración de Supabase](../../supabase/README.md).

Usa un administrador, dos estudiantes activos asignados a la misma tarea y, para verificar aislamiento, un estudiante ajeno. Abre sesiones independientes y usa datos de prueba.

| Área | Comprobación pendiente |
| --- | --- |
| Acceso y estudiantes (02) | Ingreso y salida por perfil, recuperación normal y con enlace vencido, alta, edición y baja. Comprueba que la baja revoca acceso y retira asignaciones. |
| Tareas, tablero y catálogo (03, 05, 09, 10) | Crear, editar, asignar, reagendar y archivar. Ver los cinco estados y sus conteos. Agregar y quitar un lugar del catálogo, usar uno personalizado y guardar la descripción. Comprueba que quitar un lugar conserva el texto de las tareas existentes. |
| Ejecución y permisos (04, 08) | Guardar pasos distintos desde dos sesiones, comprobar que ambos cambios persisten, completar el checklist y probar «Aún no» y «Confirmar ejecución». Verificar que un estudiante ajeno carece de acceso y que una tarea archivada deja de mostrarse. |
| Avisos y Señal (06) | Probar asignación, cambios, retiro, archivo, avisos por tiempo y lectura. Revisar los límites de 31 y 30 minutos y que la sincronización simultánea no duplique avisos. |
| Edición en ejecución y reapertura (11) | Cambiar responsables, vencimiento y lugar sin perder avance. Verificar el bloqueo de título y pasos, el rechazo de esas ediciones por RPC y el rechazo de reapertura por un estudiante. Reabrir como administrador y confirmar historial, avisos y nuevo estado. |

Todavía queda confirmar con el cliente las decisiones de [lugares](09-lugares.md#pendientes) y [descripción](10-descripcion-de-tarea.md#pendientes). El recorrido usa el comportamiento implementado en esas specs.

Registra los resultados junto al criterio correspondiente de cada spec y anota el entorno y la fecha de la prueba.
