# E4 · Tablero de cumplimiento

**Épica del PRD:** E4 · **Prioridad:** Must · **Spec:** [05-tablero](../specs/05-tablero.md)
**Reglas:** R15.1, R16.1, R16.2, R19.1–R19.4, R20, R21, R22

Los administradores ven todas las tareas separadas por estado, con lo vencido primero, y un resumen de cuántas hay en cada estado.

## H-E4-1 · Ver primero lo vencido y lo que está en ejecución

> Como administrador, quiero ver primero lo vencido y lo que está en ejecución, para saber dónde intervenir sin preguntarle a nadie.

**Prioridad:** Must · **Estado:** Hecha (memoria) · Supabase por verificar · **Responsable:** Milo (front), Juanda (lectura y RLS)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-E4-03 | datos con los cinco estados | se ve el tablero | los grupos van como Vencidas, En ejecución, Pendientes, No asignadas, Completadas. |
| AC-E4-05 | dos Vencidas que vencieron a las 07:00 y 08:30, a las 09:35 | se ve el grupo | va primero la de las 08:30. |
| AC-E4-07 | una tarea En ejecución de Ana y Luis, hoy 10:00, 2 de 5 pasos | se ve su franja | muestra el estado, el título, el lugar, los responsables, «Hoy (2 de 5)» y «10:00». |
| AC-E4-12 | el tablero abierto | un estudiante confirma una tarea | en 30 s como máximo, la tarea cambia de grupo sin recargar. |

Más criterios: AC-E4-01, 02, 04, 06, 08, 09, 13 a 15 en la spec 05.

## H-E4-2 · Ver cuántas tareas hay en cada estado

> Como administrador, quiero ver cuántas tareas hay en cada estado, para entender de un vistazo cómo va el evento.

**Prioridad:** Must · **Estado:** Hecha · **Responsable:** Milo (front)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-E4-10 | 1 vencida, 2 en ejecución, 3 pendientes, 1 no asignada y 1 completada | se ve el Indicador | muestra 1, 2, 3, 1, 1 y la celda de Vencidas va rellena. |
| AC-E4-11 | 0 No asignadas | se ve el tablero | el grupo no aparece y su celda dice «0». |
