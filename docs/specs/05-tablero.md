# Spec 05 · Tablero de cumplimiento

**Épica:** E4 · **Prioridad:** Must · **Estado:** Hecha (adapter en memoria) · Lectura en Supabase escrita, falta verificar en remoto
**Versión:** 1.1 · **Fecha:** 2 de diciembre de 2026 (la 1.0 del 30 nov era `E4-tablero.md`)
**Pantallas y textos:** spec 01 §5.1 · **Datos:** spec 00 §2 (`sortForBoard`, `countByStatus`)
**Componentes:** Indicador del tablero de cumplimiento, Franja de tarea, Insignia de estado, Botón (DESIGN.md)
**Backlog:** [E4 · Tablero](../backlog/E4-tablero.md)

**Alcance.** Pantalla del administrador con un resumen de cuántas tareas hay en cada estado y todas las tareas no archivadas agrupadas por estado, con lo vencido primero.
**Fuera:** filtros, búsqueda, metas numéricas de cumplimiento (punto abierto del PRD), vista de archivadas (R17.3).

## Historias

- **H-E4-1.** Como administrador, quiero ver primero lo vencido y lo que está en ejecución, para saber dónde intervenir sin preguntarle a nadie.
- **H-E4-2.** Como administrador, quiero ver cuántas tareas hay en cada estado, para entender de un vistazo cómo va el evento.

## Reglas del PRD que cubre

[PRD §6](../prd/PRD.md#6-reglas-de-negocio): R15.1, R16.1, R16.2, R19.1–R19.4, R20, R21, R22. Supuestos: S-11, S-12, S-14.

## Pantallas

Wireframes en [`05-tablero/wireframes/`](05-tablero/wireframes/) · capturas en [`05-tablero/capturas/`](05-tablero/capturas/).

| Pantalla | Ruta | Perfil | Qué hace |
| --- | --- | --- | --- |
| Tablero | `/tablero` | Admin | Indicador con conteos por estado (5, 3 o 2 columnas según el ancho) y secciones Vencidas → Completadas con franjas «Hoy (2 de 5)». Botón «Crear tarea». |
| Tablero vacío | `/tablero` | Admin | Estado vacío con «Crear tarea» y sin Indicador. |

## Criterios DADO / CUANDO / ENTONCES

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

### Casos borde

- El conteo del Indicador y los grupos salen del mismo cálculo (`countByStatus` sobre la lista ya filtrada), así nunca difieren.
- Una tarea reagendada cambia de grupo en el siguiente cálculo (R14.4).
- Una tarea cuyo único responsable fue dado de baja aparece en No asignadas, salvo que esté Vencida o Completada (R24.3, R9).

## Tabla de archivos

| Archivo | Capa | Qué hace |
| --- | --- | --- |
| `src/domain/task/sort.ts` | domain | `sortForBoard` y `countByStatus` (R19.3, R20, R22). |
| `src/domain/task/status.ts`, `dueSoon.ts`, `progress.ts` | domain | Estado, «próxima a vencer» y avance «2 de 5». |
| `src/domain/time/relativeDay.ts` | domain | «Mañana (2 de 5)». |
| `src/application/ports/TaskRepository.ts` (`listForBoard`) | application | Contrato de lectura del tablero. |
| `src/infrastructure/memory/MemoryTaskRepository.ts` | infrastructure | Todas las no archivadas para el admin. |
| `src/infrastructure/supabase/SupabaseTaskRepository.ts`, `pagedRows.ts` | infrastructure (Juanda) | Lectura paginada con RLS. |
| `supabase/schema.sql` (políticas `leer_*`) | base (Juanda) | El estudiante no lee tareas ajenas (AC-E4-01). |
| `src/ui/pages/board/BoardPage.tsx` | ui | Pantalla, `FlashNotice` y «Crear tarea». |
| `src/ui/components/board/BoardView.tsx`, `BoardIndicator.tsx`, `BoardSection.tsx` (+ `.css`) | ui | Vista, Indicador (§7.11) y secciones. |
| `src/ui/hooks/board/useBoardTasks.ts` | ui | Carga y refresco cada 30 s y al volver a la pestaña. |
| `src/ui/copy/board.ts` | ui | Textos (spec 01 §5.1). |
| `src/ui/pages/board/BoardPage.test.tsx`, `src/ui/components/board/board.test.tsx` | tests | Orden, conteos, «Próxima», refresco, vacío. |

## Verificación

1. `npx vitest run src/ui/pages/board src/ui/components/board src/domain/task/sort.test.ts`.
2. `npm run check:design`.
3. Recorrido manual como `daniela.cruz@ejemplo.edu`: grupos en orden de R19.3, celda de Vencidas rellena, «Próxima: n min»; confirmar una tarea como estudiante en otra pestaña y ver que el tablero cambia en menos de 30 s.
4. D-05, D-06, D-08, D-09 (a 1280, 800, 390 y 360 px), D-14.

## Resultados

**Tests (2 dic, todos en verde):** `BoardPage.test.tsx` 12 · `board.test.tsx` 13 → **25**, más `sort.test.ts` (8), `status.test.ts` (8) y `dueSoon.test.ts` (7), compartidos con la spec 04.

| Criterios | Evidencia automatizada | Pendiente en Supabase |
| --- | --- | --- |
| AC-E4-01 | Guards en `app.test.tsx`. | Comprobar con un estudiante real que la RLS no devuelve tareas ajenas. |
| AC-E4-02–13, 15 | Rutas reales, consulta paginada, grupos, conteos, «Próxima» 25 vs 45 min, refresco con timers falsos, un solo bloque morado. | Verificar el refresco tras confirmar en otra sesión. |
| AC-E4-14 | Medido con Chrome headless (1 dic): Indicador a 5, 3, 2 y 2 columnas a 1280, 800, 390 y 360 px; `scrollWidth` igual al ancho en los cuatro. | Repetir con datos reales. |

**Diseño:** D-01 a D-03 en verde; D-05 y D-06 con tests; D-09 medido. D-08: el enlace «Saltar al contenido» ya no cuenta como bloque morado en reposo (arreglado el 1 dic).

**Capturas:**

| Pantalla | Ancho | Wireframe | Captura | ¿Coincide? |
| --- | --- | --- | --- | --- |
| Tablero | 1280 | [wireframe](05-tablero/wireframes/tablero-1280.png) | [captura](05-tablero/capturas/tablero-1280.png) | Sí |
| Tablero | 800 | [wireframe](05-tablero/wireframes/tablero-800.png) | [captura](05-tablero/capturas/tablero-800.png) | Sí |
| Tablero | 390 | [wireframe](05-tablero/wireframes/tablero-390.png) | [captura](05-tablero/capturas/tablero-390.png) | Parcial: la quinta celda del Indicador (Completadas) ocupa toda la fila (decisión de E4); el wireframe la deja a media fila. |
| Tablero vacío | 1280 | [wireframe](05-tablero/wireframes/tablero-vacio-1280.png) | [captura](05-tablero/capturas/tablero-vacio-1280.png) | Parcial: el estado vacío no va dentro de una caja con borde como en el wireframe; mismo texto y botón. |

## Pendientes

- **Juanda · back:** verificar `listForBoard` contra Supabase con datos de los cinco estados.
- **Ambos · docs:** los textos del aviso de actualización fallida y del error de carga están marcados `[DECISIÓN DE SPEC]` en `copy/board.ts`; pasarlos a la spec 01 §5.1.
- Punto abierto del PRD: qué cifra de cumplimiento sería un éxito (sin respuesta del cliente).
