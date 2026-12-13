# Spec 11 · Edición de tareas en ejecución y reabrir completadas

**Épica:** E2 (cambios pedidos en el demo del 2 dic) · **Prioridad:** Should para la presentación final · **Estado:** En PR · Supabase por verificar
**Versión:** 1.0 · **Fecha:** 2 de diciembre de 2026 · **Origen:** [demo al cliente, cambios 4 y 5](../cliente/demo-2-dic.md) (notas de Juanda; el profesor pidió confirmar el cambio 4)
**Backlog:** [Cambios del demo, H-CD-7 y H-CD-8](../backlog/E-cambios-demo-2-dic.md)

**Alcance.** En una tarea En ejecución, el administrador puede cambiar el vencimiento, el lugar y los responsables. El título y los pasos quedan bloqueados. Una tarea Completada se puede reabrir, lo que conserva el avance y guarda la confirmación anterior con la autoría y la fecha de reapertura.

**Fuera:** historial completo de cambios de la tarea (E6, Could).

## Historias

- **H-CD-7.** Como administrador, quiero conservar el título y el checklist cuando el staff ya empezó, y poder ajustar el vencimiento, el lugar y los responsables.
- **H-CD-8.** Como administrador, quiero reabrir una tarea que se confirmó por error o que hay que repetir, para que el staff vuelva a confirmarla sin crear una tarea nueva.

## Reglas del PRD que cubre

[PRD §6](../prd/PRD.md#6-reglas-de-negocio): R6.5, R9, R11.3, R11.4, R14.1–R14.6, R23.1, R25.2 y R25.3. Supuestos: S-05, S-08.

Reagendar conserva la confirmación vigente (R14.3). Reabrir crea una entrada de historial y limpia la confirmación vigente (R14.5).

**Reglas confirmadas** (R14.5 y R14.6):

| Id | Regla |
| --- | --- |
| RP-11.1 | Un administrador no puede cambiar el título ni los pasos de una tarea **En ejecución**. |
| RP-11.2 | Un administrador sí puede cambiar la fecha y hora, el lugar y los responsables de una tarea En ejecución. Se conserva el avance guardado y se emiten los avisos correspondientes. |
| RP-11.3 | Un administrador puede **reabrir** una tarea Completada. |
| RP-11.4 | Al reabrir, se borra la confirmación vigente pero se conserva en el historial quién la había confirmado y cuándo; se registra quién la reabrió y cuándo. |
| RP-11.5 | Al reabrir, los pasos se conservan marcados y el estado se recalcula por R9 (Vencida si ya pasó su hora; No asignada si está a tiempo y no tiene responsables; En ejecución en los demás casos). |
| RP-11.6 | Los responsables reciben un aviso «Se reabrió «{titulo}»». |

## Pantallas

Wireframes en [`11-edicion-en-ejecucion-y-reabrir/wireframes/`](11-edicion-en-ejecucion-y-reabrir/wireframes/).

| Pantalla | Ruta | Qué cambia |
| --- | --- | --- |
| Detalle de tarea En ejecución (admin) | `/tareas/:id` | «Editar» cambia: abre el formulario con título y pasos bloqueados con su motivo, y el Selector de responsables habilitado. |
| Detalle de tarea Completada (admin) | `/tareas/:id` | Botón secundario «Reabrir» junto a «Editar» y «Archivar». |
| Diálogo «¿Reabrir la tarea?» | sobre `/tareas/:id` | «La tarea volverá a estar pendiente de confirmar. Se conserva quién la había confirmado.» con «Reabrir» y «Cancelar». |

## Criterios DADO / CUANDO / ENTONCES

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-11-01 | una tarea En ejecución con 2 de 5 pasos | el administrador abre «Editar» | el título y el Editor de pasos están bloqueados con «No se puede cambiar mientras está en ejecución.»; la fecha y hora, el lugar y los responsables sí se pueden cambiar. | RP-11.1, RP-11.2 |
| AC-11-02 | la misma tarea | el administrador cambia el lugar y guarda | cada responsable recibe «Cambió el lugar». | RP-11.2, R25.2 |
| AC-11-03 | una llamada directa a `guardar_tarea` que cambia los pasos de una tarea En ejecución | se ejecuta | la base responde `tarea_en_ejecucion` y no cambia nada. | RP-11.1 |
| AC-11-04 | una tarea Pendiente (sin pasos guardados) | el administrador la edita | puede cambiar todo, como hoy. | R6.5 |
| AC-11-05 | una tarea Completada confirmada por Sofía Ruiz | el administrador toca «Reabrir» y confirma | la tarea pasa a En ejecución con sus pasos marcados; ya no dice «Confirmó…»; el historial guarda «Confirmó Sofía Ruiz · {fecha} {hh:mm} · Reabierta por Daniela Cruz · {fecha} {hh:mm}». | RP-11.3–RP-11.5 |
| AC-11-06 | la misma tarea, ya con la hora pasada | se reabre | pasa a Vencida (R9). | RP-11.5, R9 |
| AC-11-07 | una tarea reabierta | sus responsables abren la app | reciben «Se reabrió «{titulo}»» y la tarea vuelve a su lista fuera de Completadas. | RP-11.6 |
| AC-11-08 | un estudiante | llama a la RPC de reabrir | la base responde `no_autorizado`. | RP-11.3, R6.5 |
| AC-11-09 | una tarea que no está Completada | se busca «Reabrir» | no aparece. | RP-11.3 |
| AC-11-10 | una tarea En ejecución con pasos guardados | el administrador cambia los responsables | el avance se conserva, los estudiantes agregados reciben el aviso de asignación y los retirados pierden acceso y reciben el aviso de retiro. | RP-11.2, R23.1, R25.3 |

## Tabla de archivos

| Archivo | Capa | Cambio |
| --- | --- | --- |
| `supabase/migrations/010_reabrir_y_bloqueo.sql` (nuevo) | base (Juanda) | `guardar_tarea` rechaza cambios de título y pasos en En ejecución; RPC `reabrir_tarea`; tabla `reaperturas_tarea` y aviso `reabierta`. |
| `src/domain/task/Task.ts`, `src/domain/notice/Notice.ts` | domain | Historial de confirmación y nuevo tipo de aviso. |
| `src/application/ports/TaskRepository.ts` | application | Método `reopen(id, confirmedAt)`. |
| `src/infrastructure/memory/MemoryTaskRepository.ts`, `mappers.ts`, `state.ts` | infrastructure | Bloqueo, reabrir y aviso nuevo en el adapter de demo. |
| `src/infrastructure/supabase/SupabaseTaskRepository.ts`, `taskRows.ts`, `SupabaseNoticeRepository.ts` | infrastructure | RPC, lectura del historial y mapeo del aviso. |
| `src/ui/components/tasks/TaskForm.tsx`, `StepsEditor.tsx` | ui | Campos bloqueados con su motivo. |
| `src/ui/pages/tasks/AdminTaskActions.tsx`, `ReopenTaskAction.tsx`, `src/ui/components/tasks-student/ReopeningHistory.tsx` | ui | Acción, diálogo e historial. |
| `src/ui/copy/taskForm.ts`, `notices.ts` | ui | Textos nuevos y el aviso «Se reabrió». |

**Cambios en documentos:** PRD (R14.5, R14.6, S-08); DESIGN.md (§7.2 y §7.7); spec 01 (textos); spec 00 (RPC y datos).

## Verificación

- `npm run typecheck`, `npm run lint`, `npm run check:design` y `npm run build` pasaron.
- `npm test`: 343 pruebas pasaron.
- Chromium en modo memoria a 1280, 390 y 360 px. Se verificó que las pantallas no tienen desplazamiento horizontal, que se puede reasignar desde el formulario y que el diálogo funciona a los tres anchos. Se verificó el aviso con una estudiante a 360 px.
- [Revisión adversarial](11-edicion-en-ejecucion-y-reabrir/revision-adversarial.md).

## Resultados

| Criterio | Resultado |
| --- | --- |
| AC-11-01 | Título y pasos en solo lectura con su motivo, fecha, hora, lugar y responsables editables. Chromium y pruebas UI. |
| AC-11-02 | Cambiar lugar u hora notifica a quienes siguen asignados. Pruebas del adapter de memoria. |
| AC-11-03 | El adapter de memoria rechaza los cambios. Falta el ensayo de RPC directa en Supabase. |
| AC-11-04 | El formulario conserva la edición de tareas pendientes. Prueba UI. |
| AC-11-05 | Historial y pasos marcados conservados al reabrir. Pruebas de memoria y Chromium. |
| AC-11-06 | Reapertura tras el vencimiento vuelve a Vencida. Pruebas de memoria y Chromium. |
| AC-11-07 | Aviso y tarea reabierta visibles para el staff. Pruebas de memoria y Chromium. |
| AC-11-08 | El adapter de memoria rechaza al estudiante. Falta el ensayo de RPC directa en Supabase. |
| AC-11-09 | «Reabrir» se muestra para Completadas. Prueba UI y Chromium. |
| AC-11-10 | Reasignación conserva el checklist. Pruebas de memoria cubren los avisos y el retiro de acceso. |

| Pantalla | Capturas | Comparación con el wireframe de 1280 px |
| --- | --- | --- |
| Editar tarea | [1280](11-edicion-en-ejecucion-y-reabrir/capturas/editar-en-ejecucion-1280.png) · [390](11-edicion-en-ejecucion-y-reabrir/capturas/editar-en-ejecucion-390.png) · [360](11-edicion-en-ejecucion-y-reabrir/capturas/editar-en-ejecucion-360.png) | El wireframe original bloqueaba responsables. La pantalla mantiene el selector habilitado según la regla aprobada y usa las dos columnas del formulario de la app. |
| Detalle completado | [1280](11-edicion-en-ejecucion-y-reabrir/capturas/detalle-completada-reabrir-1280.png) · [390](11-edicion-en-ejecucion-y-reabrir/capturas/detalle-completada-reabrir-390.png) · [360](11-edicion-en-ejecucion-y-reabrir/capturas/detalle-completada-reabrir-360.png) | La acción secundaria «Reabrir» acompaña a «Editar» y «Archivar» en el detalle de la app. |
| Diálogo | [1280](11-edicion-en-ejecucion-y-reabrir/capturas/reabrir-dialogo-1280.png) · [390](11-edicion-en-ejecucion-y-reabrir/capturas/reabrir-dialogo-390.png) · [360](11-edicion-en-ejecucion-y-reabrir/capturas/reabrir-dialogo-360.png) | Usa el diálogo del sistema de diseño y el texto vigente de la spec 01. |
| Historial | [1280](11-edicion-en-ejecucion-y-reabrir/capturas/historial-reapertura-1280.png) · [390](11-edicion-en-ejecucion-y-reabrir/capturas/historial-reapertura-390.png) · [360](11-edicion-en-ejecucion-y-reabrir/capturas/historial-reapertura-360.png) | La confirmación anterior aparece en el historial después de reabrir. |

[Aviso de reapertura a 360 px](11-edicion-en-ejecucion-y-reabrir/capturas/aviso-reapertura-360.png).

## Pendientes

- Aplicar `010_reabrir_y_bloqueo.sql` en Supabase con `007_avisos.sql` ya aplicada. Verificar AC-11-03 y AC-11-08 con sesiones de administrador y de estudiante, y recorrer la reapertura y los avisos contra el remoto.
- Revisar y consolidar las ramas de las specs previas al integrar en `master`. Esta rama incorpora el commit de la spec 06 por su dependencia de avisos.
