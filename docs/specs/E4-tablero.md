# Spec E4 · Tablero de cumplimiento

**Prioridad:** Must · **Versión:** 1.0 · **Fecha:** 30 de noviembre de 2026
**Sub-reglas:** R16.1, R16.2, R19.1–R19.4, R20, R21, R22, R15.1
**Pantallas y textos:** spec 01 §5.1 · **Datos:** spec 00 §2 (`sortForBoard`, `countByStatus`)
**Componentes:** Indicador del tablero de cumplimiento, Franja de tarea, Insignia de estado, Botón (DESIGN.md)

## Alcance

Pantalla del administrador con un resumen de cuántas tareas hay en cada estado y todas las tareas no archivadas agrupadas por estado, con lo vencido primero.

**Fuera:** filtros, búsqueda, metas numéricas de cumplimiento (punto abierto del PRD), vista de archivadas (R17.3).

## Historias

- **H-E4-1.** Como administrador, quiero ver primero lo vencido y lo que está en ejecución, para saber dónde intervenir sin preguntarle a nadie.
- **H-E4-2.** Como administrador, quiero ver cuántas tareas hay en cada estado, para entender de un vistazo cómo va el evento.

## Criterios de aceptación

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-E4-01 | un estudiante con sesión | abre `/tablero` | es redirigido a `/mis-tareas`; ninguna consulta suya devuelve tareas ajenas (RLS). | R19.1 |
| AC-E4-02 | datos de demo con los cinco estados y una tarea archivada | el administrador abre el tablero | ve todas las no archivadas y ninguna archivada. | R19.2, R17.2 |
| AC-E4-03 | los mismos datos | se ve el tablero | los grupos aparecen como «Vencidas», «En ejecución», «Pendientes», «No asignadas», «Completadas». | R19.3, D-05 |
| AC-E4-04 | tres tareas En ejecución que vencen a las 10:00, 14:30 y mañana 09:00, con la hora actual 09:35 | se ve el grupo | el orden es 10:00, 14:30, mañana 09:00. | R20, D-05 |
| AC-E4-05 | dos Vencidas que vencieron a las 07:00 y a las 08:30, con la hora actual 09:35 | se ve el grupo | va primero la de las 08:30 (más cerca del momento actual). | R20 |
| AC-E4-06 | dos Completadas, una que vencía ayer a las 18:00 y otra hoy a las 09:00 | se ve el grupo | va primero la de hoy a las 09:00. | R20 |
| AC-E4-07 | una tarea En ejecución de Ana Torres y Luis Mena en Hall principal, hoy 10:00, 2 de 5 pasos | se ve su franja | muestra la Insignia «En ejecución», el título, «Hall principal», «Ana Torres, Luis Mena», «Hoy (2 de 5)» y «10:00». | R21, D-19 |
| AC-E4-08 | una tarea No asignada | se ve su franja | la meta dice «Sin responsables». | R21 |
| AC-E4-09 | una No asignada, una Pendiente y una En ejecución a 20 min de vencer, y una Completada a 20 min | se ve el tablero | las tres primeras muestran «Próxima: 20 min»; la Completada no. | R16.1, R16.2, D-06 |
| AC-E4-10 | 1 vencida, 2 en ejecución, 3 pendientes, 1 no asignada y 1 completada | se ve el Indicador | muestra 1, 2, 3, 1, 1 en el orden de R19.3, y la celda de Vencidas va rellena. Con 0 vencidas, la celda va normal con «0». | R22, DESIGN.md §7.11 |
| AC-E4-11 | un grupo sin tareas (p. ej. 0 No asignadas) | se ve el tablero | el grupo no aparece y su celda del Indicador dice «0». | R22, DESIGN.md §7.15 |
| AC-E4-12 | el tablero abierto | un estudiante confirma una tarea o vence una tarea | al volver a la pestaña o a más tardar en 30 s, la tarea cambia de grupo y el Indicador se actualiza, sin recargar a mano. | R9, R22 |
| AC-E4-13 | el tablero | se cuentan bloques sólidos morados | solo hay uno: el botón «Crear tarea». | D-08 |
| AC-E4-14 | el tablero a 1280, 390 y 360 px | se mide el ancho | no hay scroll horizontal; el Indicador va a 5, 2 y 2 columnas (DESIGN.md §6). | D-09 |
| AC-E4-15 | una franja del tablero | se activa | abre el detalle de solo lectura del administrador (E2, AC-E2-19). | R19.4, D-13 |

## Casos borde

- El conteo del Indicador y los grupos salen del mismo cálculo (`countByStatus` sobre la lista ya filtrada), así nunca difieren.
- Una tarea reagendada cambia de grupo en el siguiente cálculo (R14.4).
- Una tarea cuyo único responsable fue dado de baja aparece en No asignadas, salvo que esté Vencida o Completada (R24.3, R9).
