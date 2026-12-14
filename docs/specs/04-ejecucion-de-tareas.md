# Spec 04 · Ejecución de tareas

**Épica:** E3 · **Prioridad:** Must · **Estado:** Hecha (adapter en memoria) · Back en Supabase escrito, falta verificar en remoto
**Versión:** 1.1 · **Fecha:** 2 de diciembre de 2026 (la 1.0 del 30 nov era `E3-ejecucion.md`)
**Pantallas y textos:** spec 01 §4.1–4.3 · **Datos:** spec 00 §2 (domain), §4 (`guardar_avance`, `confirmar_tarea`)
**Componentes:** Franja de tarea, Insignia de estado, Ítem de checklist, Detalle de tarea y confirmación, Campo de formulario, Aviso, Estados de pantalla (DESIGN.md)
**Backlog:** [E3 · Ejecución de tareas](../backlog/E3-ejecucion-de-tareas.md)

**Alcance.** El estudiante ve sus tareas agrupadas por estado, entra al detalle, marca los pasos del checklist compartido, escribe observaciones, guarda su avance y confirma la ejecución. El estado y la marca «próxima a vencer» se calculan solos con la hora actual.
**Cambio pedido en el demo del 2 dic:** el comportamiento de los botones del detalle cambia en la [spec 08](08-guardar-y-confirmar.md) (un solo botón «Guardar cambios»). Hasta que se construya, rige lo de esta spec.

## Historias

- **H-E3-1.** Como estudiante, quiero ver mis tareas con su lugar y su hora, ordenadas por lo más urgente, para saber a dónde ir sin preguntarle a nadie.
- **H-E3-2.** Como estudiante, quiero marcar los pasos a medida que los hago y guardar, para que mis compañeros de la tarea vean el avance.
- **H-E3-3.** Como estudiante, quiero confirmar la ejecución cuando todos los pasos están hechos, para que el administrador sepa que la tarea se cumplió.

## Reglas del PRD que cubre

[PRD §6](../prd/PRD.md#6-reglas-de-negocio): R8, R9, R10, R11.1–R11.4, R12.1–R12.3, R13.1, R13.2, R15.1, R15.2, R16.1, R16.3, R18.1–R18.4. Supuestos: S-03, S-04, S-05, S-06, S-07, S-09, S-13.

## Pantallas

Wireframes en [`04-ejecucion-de-tareas/wireframes/`](04-ejecucion-de-tareas/wireframes/) · capturas en [`04-ejecucion-de-tareas/capturas/`](04-ejecucion-de-tareas/capturas/).

| Pantalla | Ruta | Perfil | Qué hace |
| --- | --- | --- | --- |
| Mis tareas | `/mis-tareas` | Estudiante | Franjas agrupadas por estado en el orden de R19.3, con fecha en palabras y la Señal de urgencia arriba (spec 06). |
| Detalle de tarea | `/tareas/:id` | Estudiante | Encabezado, checklist compartido, observaciones, barra de acción fija con «Guardar avance». Regreso «‹ Mis tareas». |
| Diálogo «¿Confirmar la ejecución?» | sobre `/tareas/:id` | Estudiante | Aparece al guardar con todos los pasos marcados (R12.2). |
| Detalle de tarea completada | `/tareas/:id` | Estudiante | Checklist y observaciones en solo lectura con «Confirmó {nombre}…». |

## Criterios DADO / CUANDO / ENTONCES

La [spec 08](08-guardar-y-confirmar.md) define el botón único del detalle que reemplazó el flujo original de los criterios de guardado y confirmación. La [spec 11](11-edicion-en-ejecucion-y-reabrir.md) define la reapertura por el administrador.

### Lista «Mis tareas»

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-E3-01 | Ana Torres es responsable de 4 tareas y no de una quinta; una de las suyas está archivada | abre «Mis tareas» | ve solo sus 3 tareas no archivadas. Abrir por URL la quinta o la archivada muestra «No encontramos esta página». | R18.1, R17.2 |
| AC-E3-02 | tareas suyas Vencida, En ejecución, Pendiente y Completada | abre la lista | los grupos aparecen como «Vencidas», «En ejecución», «Pendientes», «Completadas», en ese orden, cada uno con su conteo. | R18.2, R18.3, R19.3, D-05 |
| AC-E3-03 | dos tareas Pendientes que vencen hoy a las 10:00 y mañana a las 07:30, y dos Vencidas que vencieron a las 08:30 y a las 07:00 | abre la lista | en Pendientes va primero la de las 10:00; en Vencidas, la de las 08:30. | R18.3, R20, D-05 |
| AC-E3-04 | una tarea compartida con Luis Mena | se ve su franja | la meta lista «Ana Torres, Luis Mena». | R18.4 |
| AC-E3-05 | tareas que vencen hoy, mañana, en 3 días y una vencida | se ve la lista | las franjas dicen «Hoy», «Mañana», «En 3 días» y «Venció», con la hora a la derecha. | D-19 |
| AC-E3-06 | una tarea En ejecución que vence en 25 min y otra Pendiente que vence en 45 min | se ve la lista | solo la primera muestra «Próxima:» «25 min». | R16.1, R16.3, D-06 |
| AC-E3-07 | una tarea Pendiente que vence en exactamente 30 min | se ve la lista | muestra «Próxima: 30 min». A los 31 min no la muestra. | R16.1 |
| AC-E3-08 | una tarea Pendiente a 1 min de vencer | pasa el minuto con la lista abierta | sin recargar, la franja pasa al grupo Vencidas, con «Venció» y sin la marca «Próxima» (la vista recalcula al menos cada 30 s). | R9, R16.1 |
| AC-E3-09 | una tarea Completada | se ve su franja | la meta dice «Confirmó {nombre} · {hh:mm}», no lleva marca «Próxima» aunque su hora esté cerca, y se ve apagada (DESIGN.md §7.4). | R11.4, R16.1 |
| AC-E3-10 | un estudiante sin tareas | abre la lista | ve el texto de vacío de la spec 01 §4.1. | R18.1 |
| AC-E3-11 | la lista en el navegador | se recorre con Tab y se pulsa Enter sobre una franja | cada franja es un `<a href>` con el título como nombre accesible y abre el detalle. | D-13 |

### Detalle, pasos y observaciones

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-E3-12 | una tarea Pendiente de 5 pasos | Ana marca los pasos 1 y 2 y toca «Guardar avance» | ve «Avance guardado · 2 de 5 pasos»; la tarea pasa a **En ejecución**. | R12.1, R9 |
| AC-E3-13 | la misma tarea | Ana marca un paso y sale **sin** guardar | el paso no queda marcado y la tarea sigue Pendiente («marcado y guardado», R9). | R9, R12.1 |
| AC-E3-14 | Ana guardó los pasos 1 y 2 de una tarea compartida | Luis abre la tarea | ve los pasos 1 y 2 marcados. | R10 |
| AC-E3-15 | Ana y Luis abrieron la misma tarea con 0 pasos marcados | Ana marca y guarda el paso 1; después Luis marca y guarda el paso 3 sin recargar | quedan marcados el 1 y el 3: el guardado de Luis no desmarca el de Ana. | R10 |
| AC-E3-16 | una tarea con observaciones vacías | Ana escribe «Faltan 20 manillas» y guarda | Luis ve el mismo texto en el mismo campo. | R13.2 |
| AC-E3-17 | una tarea con todos los pasos marcados y observaciones vacías | se confirma | se confirma sin pedir observaciones. | R13.1 |
| AC-E3-18 | un administrador en el detalle | intenta marcar un paso o llama a `guardar_avance` | en la UI las casillas están deshabilitadas; la RPC responde `no_autorizado`. | R12.3 |
| AC-E3-19 | un estudiante que no es responsable | llama a `guardar_avance` o `confirmar_tarea` sobre esa tarea | la base responde `no_autorizado`. | R12.3, R11.2 |
| AC-E3-20 | un error de red al guardar | toca «Guardar avance» | ve el Aviso rojo «No se pudo guardar tu avance» con «Reintentar», y sus pasos marcados siguen en pantalla. | DESIGN.md §7.15 |

### Confirmación

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-E3-21 | una tarea con 3 de 5 pasos marcados | Ana está en el detalle | no hay forma de confirmar: la ayuda dice «Con los 5 pasos marcados podrás confirmar la ejecución.». Si existe un botón «Confirmar ejecución» deshabilitado, tiene `aria-describedby` hacia «Faltan 2 pasos por marcar». | R11.1, D-14 |
| AC-E3-22 | una tarea de Ana y Luis con 4 de 5 pasos guardados | Ana marca el 5.º y toca «Guardar avance» | se guarda y aparece el diálogo «¿Confirmar la ejecución?» con «Se marcará como completada para Ana Torres y Luis Mena. Quedará registrada a tu nombre.» | R12.2, D-15 |
| AC-E3-23 | el diálogo abierto | Ana toca «Confirmar ejecución» | ve «Completaste «{titulo}» · {hh:mm}»; la tarea queda **Completada** para Ana y para Luis, con «Confirmó Ana Torres · {hh:mm}». | R11.2–R11.4, D-15 |
| AC-E3-24 | el diálogo abierto | Ana toca «Aún no» o pulsa Esc | el diálogo se cierra; el avance queda guardado con 5 de 5 y la tarea sigue En ejecución. | R12.1, R12.2 |
| AC-E3-25 | una llamada directa a `confirmar_tarea` con un paso sin marcar | se ejecuta | la base responde `pasos_incompletos` y la tarea no cambia. | R11.1 |
| AC-E3-26 | Luis desmarcó y guardó un paso mientras Ana tenía el diálogo abierto | Ana confirma | la base responde `pasos_incompletos`; Ana ve «Falta 1 paso por marcar. Alguien pudo desmarcarlo; revisa la lista.» y el checklist se recarga. | R11.1, R10 |
| AC-E3-27 | Luis confirmó la tarea mientras Ana la tenía abierta | Ana confirma | la base responde `ya_confirmada`; Ana ve «Luis Mena ya confirmó esta tarea a las {hh:mm}.» | R11.3 |
| AC-E3-28 | una tarea Completada | Ana la abre | el checklist y las observaciones están en solo lectura y la barra dice «Confirmó {nombre} el {fecha} a las {hh:mm}.» | R11.3, R11.4 |
| AC-E3-29 | una tarea **Vencida** con 2 de 3 pasos | Ana marca el 3.º, guarda y confirma | la tarea pasa a **Completada** y sale del grupo Vencidas. La barra decía «Venció a las {hh:mm}. Todavía puedes completarla.» | R15.1, R15.2 |
| AC-E3-30 | una tarea Vencida | se ve en la lista | sigue visible, en el primer grupo. | R15.1 |

### Casos borde

- **Justo al vencer:** a la hora exacta de vencimiento (`now = dueAt`) la tarea ya es Vencida y no lleva «Próxima» (spec 00 §2).
- **Desmarcar:** un responsable puede desmarcar y guardar pasos de una tarea no completada; si queda en 0 pasos marcados, vuelve a Pendiente (R9).
- **Confirmar fuera de hora:** confirmar una Vencida no la marca «con retraso» en esta versión (S-07 sigue abierto con el cliente).
- **Hora del dispositivo desajustada:** el estado se calcula con la hora del dispositivo; la RPC usa la hora del servidor solo para registrar `confirmada_en` y generar avisos.

## Tabla de archivos

| Archivo | Capa | Qué hace |
| --- | --- | --- |
| `src/domain/task/status.ts` | domain | Estado por R9 con la hora inyectada. |
| `src/domain/task/dueSoon.ts` | domain | «Próxima a vencer» con 30 min o menos (R16.1). |
| `src/domain/task/sort.ts` | domain | Orden por grupos (R19.3) y lo más cercano al ahora primero (R20). |
| `src/domain/task/progress.ts` | domain | «n de m pasos». |
| `src/domain/task/confirmation.ts` | domain | Se puede confirmar solo con todo marcado (R11.1); guardar con todo marcado pide preguntar (R12.2); `diffSteps` para enviar solo lo cambiado (R10). |
| `src/domain/time/relativeDay.ts` | domain | «Hoy», «Mañana», «En n días», «Venció», «Ayer», «Hace n días» en `America/Guayaquil`. |
| `src/application/use-cases/loadMyTasks.ts`, `confirmTask.ts` | application | Lista del estudiante y confirmación con traducción de errores de la RPC. |
| `src/infrastructure/memory/MemoryTaskRepository.ts` | infrastructure | `listMine`, `saveProgress`, `confirm` con las reglas de R10–R12. |
| `src/infrastructure/supabase/SupabaseTaskRepository.ts` | infrastructure (Juanda) | Lectura con RLS y RPC `guardar_avance` / `confirmar_tarea`. |
| `supabase/migrations/000_rpc_tareas.sql`, `001_staff_task_execution.sql`, `002_staff_write_results.sql` | base (Juanda) | `guardar_avance`, `confirmar_tarea` (rechaza `pasos_incompletos`, `ya_confirmada`), atribución y resultados de escritura. |
| `src/ui/pages/my-tasks/MyTasksPage.tsx` | ui | Lista «Mis tareas» con la Señal. |
| `src/ui/pages/tasks/TaskDetailPage.tsx` | ui | Detalle para estudiante (y admin en solo lectura). |
| `src/ui/components/tasks-student/*` | ui | `StudentTaskGroups`, `TaskDetailView`, `TaskDetailHeader`, `ChecklistSection`, `NotesSection`, `ConfirmRow`, `ConfirmDialog`, `DetailActionBar`, `FeedbackNotice`. |
| `src/ui/components/TaskStrip/`, `StatusBadge/`, `ChecklistItem/` | ui | Franja de tarea (§7.4), Insignia (§7.3), Ítem de checklist (§7.5). |
| `src/ui/hooks/execution/useMyTasks.ts`, `useTaskDetail.ts`, `useNow.ts`, `useDisabledAccountIds.ts`, `toAppErrorCode.ts` | ui | Carga, recálculo cada 30 s, cuentas deshabilitadas y errores. |
| `src/ui/copy/execution.ts`, `tasks.ts` | ui | Textos (spec 01 §4.1–4.3). |
| Tests: `src/domain/task/*.test.ts`, `src/domain/time/relativeDay.test.ts`, `src/application/use-cases/use-cases.test.ts`, `src/ui/pages/my-tasks/MyTasksPage.test.tsx`, `src/ui/pages/tasks/TaskDetailPage.test.tsx`, `src/ui/copy/copy.test.ts`, `src/ui/pages/tasks/executionHarness.tsx` (soporte) | tests | Reglas puras, casos de uso y pantallas. |

## Verificación

1. `npx vitest run src/domain src/application src/ui/pages/my-tasks src/ui/pages/tasks/TaskDetailPage.test.tsx src/ui/copy/copy.test.ts`.
2. `npm run check:design`.
3. Recorrido manual como `ana.torres@ejemplo.edu` (`?reset-demo` para resembrar): orden de grupos, «Próxima: 25 min», abrir una tarea, marcar y guardar, guardar con todo marcado → diálogo → confirmar → la tarea pasa a Completadas; abrir la misma tarea como `luis.mena@ejemplo.edu` y ver el avance compartido.
4. Con Supabase: dos sesiones sobre la misma tarea (AC-E3-15, 26, 27) y RPC como admin y como estudiante ajeno (AC-E3-18, 19).
5. D-05, D-06, D-13, D-14, D-15, D-19 y, a 390 y 360 px, D-09 y la barra de acción fija sin tapar el último paso.

## Resultados

**Tests (2 dic, todos en verde):** domain de tareas y fechas 36 (`status` 8, `sort` 8, `dueSoon` 7, `confirmation` 8, `relativeDay` 5) · casos de uso 3 · `MyTasksPage.test.tsx` 13 · `TaskDetailPage.test.tsx` 19 · `copy.test.ts` 8 → **79**, más `SupabaseTaskRepository.test.ts` (12, compartido con la spec 03) y `memory.test.ts`.

| Criterios | Evidencia automatizada | Pendiente en Supabase |
| --- | --- | --- |
| AC-E3-01–11 | Rutas reales con datos de demo, pruebas de lista y dominio, y consultas del adapter con respuestas simuladas: visibilidad, orden, responsables, vencimiento, vacío y enlaces. | Verificar con cuentas reales que RLS oculte tareas ajenas y archivadas. Abrir una tarea con Tab y Enter en el navegador. |
| AC-E3-12–17 | Detalle y repositorio de demo: guardado parcial, cambios sin guardar, avance compartido, cambios simultáneos, observaciones y confirmación sin observaciones. El adapter prueba el envío de cambios parciales y la respuesta de la misma escritura. | Abrir la misma tarea en dos sesiones, guardar pasos distintos y comprobar que ambos cambios y las observaciones persisten. |
| AC-E3-18–20 | Casillas del admin en solo lectura, permisos en memoria, traducción de errores del adapter y conservación del borrador si falla el guardado. | Invocar ambas RPC como administrador y como estudiante ajeno. Simular una interrupción de red al guardar. |
| AC-E3-21–30 | Diálogo, guardado sin confirmar, validación de pasos, confirmación concurrente, atribución y tareas vencidas. Errores del adapter con respuestas simuladas. | Verificar resultados de las RPC con ambas sesiones, incluida la tarea archivada durante una edición y la atribución de un confirmante retirado. |

**Diseño:** D-01 a D-03 pasan con `npm run check:design`. D-05, D-06 y D-13 a D-15 tienen cobertura automatizada. En las capturas de trabajo (1 dic, Chrome headless) «Mis tareas» y el detalle no tuvieron scroll horizontal a 390, 360 y 1280 px. Quedan por recorrer a mano D-07, D-08, D-10, D-11, D-12, D-19 a D-21.

**Capturas:**

| Pantalla | Ancho | Wireframe | Captura | ¿Coincide? |
| --- | --- | --- | --- | --- |
| Mis tareas | 390 | [wireframe](04-ejecucion-de-tareas/wireframes/mis-tareas-390.png) | [captura](04-ejecucion-de-tareas/capturas/mis-tareas-390.png) | Sí |
| Mis tareas | 1280 | [wireframe](04-ejecucion-de-tareas/wireframes/mis-tareas-1280.png) | [captura](04-ejecucion-de-tareas/capturas/mis-tareas-1280.png) | Parcial: las franjas van en cuadrícula de hasta 3 columnas (wireframe: una columna ancha por grupo). |
| Detalle, checklist a medias | 390 | [wireframe](04-ejecucion-de-tareas/wireframes/detalle-estudiante-390.png) | [captura](04-ejecucion-de-tareas/capturas/detalle-estudiante-390.png) | Parcial: la captura agrega el botón «Confirmar ejecución» deshabilitado dentro de la página (D-14), que el wireframe no dibuja. |
| Detalle, checklist a medias | 1280 | [wireframe](04-ejecucion-de-tareas/wireframes/detalle-estudiante-1280.png) | [captura](04-ejecucion-de-tareas/capturas/detalle-estudiante-1280.png) | Parcial: igual que en 390 («Confirmar ejecución» deshabilitado en la página) y «Guardar avance» va en la barra de acción fija también en escritorio. |
| Diálogo «¿Confirmar la ejecución?» | 390 | [wireframe](04-ejecucion-de-tareas/wireframes/confirmar-dialogo-390.png) | [captura](04-ejecucion-de-tareas/capturas/confirmar-dialogo-390.png) | Parcial: los botones van apilados con «Confirmar ejecución» arriba (wireframe: en fila, «Aún no» primero). |
| Detalle de tarea completada | 390 | [wireframe](04-ejecucion-de-tareas/wireframes/detalle-completada-390.png) | [captura](04-ejecucion-de-tareas/capturas/detalle-completada-390.png) | Parcial: «Confirmó Sofía Ruiz…» va en la barra inferior y no bajo los datos de la tarea. |

## Pendientes

- Verificar en Supabase la acción única de la spec 08 y la reapertura de la spec 11.
- **Juanda · back:** pruebas de concurrencia y RLS en remoto (columna «Pendiente en Supabase»).
- **Milo · front (capturas del 2 dic):** el diálogo «¿Confirmar la ejecución?» apila «Confirmar ejecución» arriba y «Aún no» abajo; el wireframe y el diálogo «Dar de baja» ponen la opción segura primero. Decidir un orden único para los diálogos al rehacer el detalle en la spec 08.
- `[DECISIÓN DE SPEC]` sin revisar: «Ayer» y «Hace n días» para completadas (spec 00 §2.1); checklist de una completada en solo lectura (spec 00 §4); «Confirmó Ana Torres hoy a las 09:35» sin «el»; botón «Confirmar ejecución» dentro de la página además de la barra (D-14), que la spec 08 elimina.
- Supuesto S-07 sigue abierto con el cliente: confirmar una vencida no la marca «con retraso».
