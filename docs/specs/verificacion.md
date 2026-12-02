# Verificación del flujo del staff

## E3 · Ejecución de tareas

| Criterios | Evidencia automatizada | Pendiente en Supabase |
| --- | --- | --- |
| AC-E3-01–11 | Rutas reales con datos de demo, pruebas de lista y dominio, y consultas del adapter con respuestas simuladas. Se cubren visibilidad, orden, responsables, vencimiento, vacío y enlaces. | Verificar con cuentas reales que RLS oculte tareas ajenas y archivadas. Abrir una tarea con Tab y Enter en navegador. |
| AC-E3-12–17 | Detalle y repositorio de demo cubren guardado parcial, cambios sin guardar, avance compartido, cambios simultáneos, observaciones y confirmación sin observaciones. El adapter prueba el envío de cambios parciales y la respuesta de la misma escritura. | Abrir la misma tarea en dos sesiones, guardar pasos distintos y comprobar que ambos cambios y las observaciones persisten. |
| AC-E3-18–20 | Casillas de administrador en solo lectura, permisos en memoria, traducción de errores del adapter y conservación del borrador ante fallo de guardado en la UI. | Invocar ambas RPC como administrador y como estudiante ajeno. Simular una interrupción de red al guardar. |
| AC-E3-21–30 | Pruebas de diálogo, guardado sin confirmar, validación de pasos, confirmación concurrente, atribución y tareas vencidas. Los errores del adapter se prueban con respuestas simuladas. | Verificar resultados de las RPC con ambas sesiones, incluida la tarea archivada durante una edición y la atribución de un confirmante retirado. |

## Diseño

- D-01 a D-03 pasan con `npm run check:design`.
- D-05, D-06 y D-13 a D-15 tienen cobertura automatizada de comportamiento y estructura.
- Pendiente en navegador a 1280, 390 y 360 px, incluido desbordamiento horizontal (D-09), foco
  y retorno desde el diálogo (D-10), altura táctil (D-11) y acceso al último paso con la barra fija.
  También quedan pendientes las comprobaciones visuales de D-07, D-08, D-12 y D-19 a D-21.
- D-16 a D-18 corresponden a avisos y Señal de urgencia. Se mantienen en el demo y se verificarán
  contra Supabase cuando se integre E5.

Las migraciones `001_staff_task_execution.sql` y `002_staff_write_results.sql` quedan preparadas
para aplicar en ese orden en el SQL Editor. Las pruebas de regresión cubren las notas intactas
al guardar solo pasos, el bloqueo de edición durante el guardado, las respuestas de escritura
sin relectura y el refresco sin solicitudes simultáneas.
La verificación remota requiere una base de pruebas con la migración aplicada, un administrador
y dos estudiantes activos con una tarea compartida.

## E1, E2 y E4 · Administración

| Criterios | Evidencia automatizada | Pendiente en Supabase |
| --- | --- | --- |
| E1 · AC-E1-05–10, 12–13 y 19–21 | Rutas reales, gestión en memoria y pruebas del handler para autorización, validación, recuperación de respuestas perdidas y baja antes del bloqueo en Auth. | Desplegar `admin-usuarios` después de `005`. Probar alta, edición concurrente, correo repetido, rechazo de operaciones sobre administradores y baja con sesión abierta. Comprobar el retiro de asignaciones archivadas y la conservación de la confirmación. |
| E2 · AC-E2-01–21 | Formularios, checklist completado bloqueado, reasignación, reagendado, archivo y payloads del adapter. | Verificar escrituras, RLS y concurrencia. Las partes de avisos de AC-E2-10–12 y AC-E2-18 quedan para E5. |
| E4 · AC-E4-01–15 | Rutas reales, consulta paginada, grupos, conteos y refresco. | Verificar el refresco tras confirmar en otra sesión. Medir el indicador a 1280, 390 y 360 px (5/2/2 columnas), revisar foco y comprobar que no haya desbordamiento horizontal. |
