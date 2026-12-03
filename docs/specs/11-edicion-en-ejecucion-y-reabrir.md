# Spec 11 · Edición de tareas en ejecución y reabrir completadas

**Épica:** E2 (cambios pedidos en el demo del 2 dic) · **Prioridad:** Should para la presentación final · **Estado:** Pendiente (no implementado) · **Bloqueada por preguntas al cliente** y necesita back
**Versión:** 1.0 · **Fecha:** 2 de diciembre de 2026 · **Origen:** [demo al cliente, cambios 4 y 5](../cliente/demo-2-dic.md) (notas de Juanda; el profesor pidió confirmar el cambio 4)
**Backlog:** [Cambios del demo, H-CD-7 y H-CD-8](../backlog/E-cambios-demo-2-dic.md)

**Alcance.** Dos cambios en lo que el administrador puede hacer con una tarea:
- **(a) No editar una tarea En ejecución.** Una vez que un responsable guardó al menos un paso, el administrador ya no puede cambiar la tarea. **A confirmar con el cliente**, porque choca con dos cosas que hoy existen: R25.2 avisa a los responsables cuando un administrador cambia la hora o el lugar de una tarea a su cargo (incluidas las En ejecución, AC-E2-12), y R14 permite reagendar.
- **(b) Reabrir una tarea Completada.** El administrador puede deshacer la confirmación para que los responsables la vuelvan a trabajar. Choca con R14.3 y con el supuesto S-08 («la tarea no se reabre»), que el equipo decidió en el Avance 2 porque el cliente no había dicho nada.
**Fuera:** historial completo de cambios de la tarea (E6, Could).

## Historias

- **H-CD-7.** Como administrador, quiero que una tarea en ejecución no se pueda cambiar, para no mover el trabajo que el staff ya empezó.
- **H-CD-8.** Como administrador, quiero reabrir una tarea que se confirmó por error o que hay que repetir, para que el staff la vuelva a hacer sin crear una tarea nueva.

## Reglas del PRD que cubre

[PRD §6](../prd/PRD.md#6-reglas-de-negocio): R6.5, R9, R11.3, R11.4, R14.1–R14.4, R25.2. Supuestos: S-05, S-08.

### El choque de (a) con el PRD v1.2

- **R25.2** existe justamente para que un estudiante se entere si cambian la hora o el lugar de una tarea a su cargo, en cualquier estado no completado. Si el administrador no puede editar una En ejecución, ese aviso solo aplica a Pendientes y Vencidas.
- **R14.1** permite reagendar Completadas y Vencidas. No dice nada de En ejecución, pero hoy el formulario permite cambiar la fecha de cualquier tarea no archivada.
- **Propuesta del equipo:** bloquear lo que afecta el trabajo hecho (título, pasos y responsables) y permitir hora y lugar, que son los que pueden cambiar por fuerza mayor durante el evento. Si el cliente quiere el bloqueo total, se quita también hora y lugar.

### El choque de (b) con el PRD v1.2

- **S-08 y R14.3:** «una tarea completada que se reagenda sigue Completada» y «la tarea no se reabre». Reabrir es una acción distinta de reagendar, así que R14 puede quedarse; S-08 hay que reescribirlo.
- **R11.4 y S-05:** se registra quién confirmó y cuándo. Al reabrir, ¿se pierde ese dato? La propuesta es conservar la confirmación anterior como historial y registrar quién reabrió y cuándo.
- **Won't del PRD:** «Aprobación del administrador para cerrar una tarea» sigue fuera: reabrir no es aprobar, es deshacer.

**Sub-reglas propuestas** (propuesta, no está en el PRD v1.2):

| Id | Regla propuesta |
| --- | --- |
| RP-11.1 | Un administrador no puede cambiar el título, los pasos ni los responsables de una tarea **En ejecución**. `[a confirmar con el cliente]` |
| RP-11.2 | Un administrador sí puede cambiar la fecha y hora y el lugar de una tarea En ejecución; sus responsables reciben el aviso de R25.2. `[a confirmar con el cliente: alternativa, bloqueo total]` |
| RP-11.3 | Un administrador puede **reabrir** una tarea Completada. |
| RP-11.4 | Al reabrir, se borra la confirmación vigente pero se conserva en el historial quién la había confirmado y cuándo; se registra quién la reabrió y cuándo. |
| RP-11.5 | Al reabrir, los pasos se conservan marcados y el estado se recalcula por R9 (En ejecución, o Vencida si ya pasó su hora). `[a confirmar con el cliente: alternativa, desmarcar todos]` |
| RP-11.6 | Los responsables reciben un aviso «Se reabrió «{titulo}»». |

## Pantallas

Wireframes en [`11-edicion-en-ejecucion-y-reabrir/wireframes/`](11-edicion-en-ejecucion-y-reabrir/wireframes/).

| Pantalla | Ruta | Qué cambia |
| --- | --- | --- |
| Detalle de tarea En ejecución (admin) | `/tareas/:id` | «Editar» cambia: abre el formulario con título, pasos y responsables bloqueados y su motivo, o (bloqueo total) se reemplaza por el texto «No se puede editar mientras está en ejecución». |
| Detalle de tarea Completada (admin) | `/tareas/:id` | Botón secundario «Reabrir» junto a «Editar» y «Archivar». |
| Diálogo «¿Reabrir la tarea?» | sobre `/tareas/:id` | «Volverá a aparecer como pendiente de confirmar para {responsables}. Se conserva quién la había confirmado.» con «Reabrir» y «Cancelar». |

## Criterios DADO / CUANDO / ENTONCES

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-11-01 | una tarea En ejecución con 2 de 5 pasos | el administrador abre «Editar» | el título, el Editor de pasos y el Selector de responsables están bloqueados con «No se puede cambiar mientras está en ejecución.»; la fecha y hora y el lugar sí se pueden cambiar. | RP-11.1, RP-11.2 |
| AC-11-02 | la misma tarea | el administrador cambia el lugar y guarda | cada responsable recibe «Cambió el lugar». | RP-11.2, R25.2 |
| AC-11-03 | una llamada directa a `guardar_tarea` que cambia los pasos de una tarea En ejecución | se ejecuta | la base responde `tarea_en_ejecucion` y no cambia nada. | RP-11.1 |
| AC-11-04 | una tarea Pendiente (sin pasos guardados) | el administrador la edita | puede cambiar todo, como hoy. | R6.5 |
| AC-11-05 | una tarea Completada confirmada por Sofía Ruiz | el administrador toca «Reabrir» y confirma | la tarea pasa a En ejecución con sus pasos marcados; ya no dice «Confirmó…»; el historial guarda «Confirmó Sofía Ruiz · {fecha} {hh:mm} · Reabierta por Daniela Cruz · {fecha} {hh:mm}». | RP-11.3–RP-11.5 |
| AC-11-06 | la misma tarea, ya con la hora pasada | se reabre | pasa a Vencida (R9). | RP-11.5, R9 |
| AC-11-07 | una tarea reabierta | sus responsables abren la app | reciben «Se reabrió «{titulo}»» y la tarea vuelve a su lista fuera de Completadas. | RP-11.6 |
| AC-11-08 | un estudiante | llama a la RPC de reabrir | la base responde `no_autorizado`. | RP-11.3, R6.5 |
| AC-11-09 | una tarea que no está Completada | se busca «Reabrir» | no aparece. | RP-11.3 |

## Tabla de archivos

| Archivo | Capa | Cambio |
| --- | --- | --- |
| `supabase/migrations/009_reabrir_y_bloqueo.sql` (nuevo) | base (Juanda) | `guardar_tarea` rechaza cambios de título, pasos y responsables en En ejecución; RPC `reabrir_tarea`; tabla o columnas de historial de confirmaciones (`reabierta_por`, `reabierta_en`). |
| `src/domain/task/status.ts`, `Task.ts` | domain | Qué campos se pueden editar según el estado; historial de confirmación. |
| `src/application/ports/TaskRepository.ts` | application | Método `reopen(id)`. |
| `src/infrastructure/memory/MemoryTaskRepository.ts`, `notices.ts` | infrastructure | Bloqueo, reabrir y aviso nuevo en el adapter de demo. |
| `src/infrastructure/supabase/SupabaseTaskRepository.ts` | infrastructure (Juanda) | `reopen` y error `tarea_en_ejecucion`. |
| `src/ui/components/tasks/TaskForm.tsx`, `StepsEditor.tsx`, `AssigneePicker.tsx` | ui | Campos bloqueados con su motivo. |
| `src/ui/pages/tasks/AdminTaskActions.tsx` | ui | Botón «Reabrir» y su diálogo. |
| `src/ui/copy/taskForm.ts`, `notices.ts` | ui | Textos nuevos y el aviso «Se reabrió». |

**Cambios en documentos:** PRD (RP-11.x, reescribir S-08, ajustar R25.2 si el bloqueo es total); DESIGN.md (estado bloqueado del formulario, aviso nuevo en §7.7); spec 01 §5.2 y §5.3; spec 00 (RPC y columnas).

## Verificación

1. Tests del formulario bloqueado, del diálogo de reabrir y del adapter en memoria.
2. Con Supabase: AC-11-03 y AC-11-08 llamando las RPC directamente.
3. Recorrido manual como `daniela.cruz@ejemplo.edu` y luego como un responsable.

## Resultados

No implementado. Depende de las respuestas del cliente.

| Pantalla | Ancho | Wireframe | Captura | ¿Coincide? |
| --- | --- | --- | --- | --- |
| Editar tarea En ejecución (campos bloqueados) | 1280 | `wireframes/editar-en-ejecucion-1280.png` | — (no implementado) | — |
| Detalle Completada con «Reabrir» | 1280 | `wireframes/detalle-completada-reabrir-1280.png` | — | — |
| Diálogo «¿Reabrir la tarea?» | 1280 | `wireframes/reabrir-dialogo-1280.png` | — | — |

## Pendientes

- **Ambos:** confirmar con el cliente (por escrito) el alcance del bloqueo (RP-11.1, RP-11.2) y qué pasa con los pasos al reabrir (RP-11.5). Hasta entonces la spec queda **bloqueada**.
- **Juanda · back:** migración `009`, RPC `reabrir_tarea`, validación en `guardar_tarea`, aviso «Se reabrió» cuando exista la tabla `avisos` (spec 06).
- **Milo · front:** formulario bloqueado, «Reabrir» con diálogo, adapter en memoria.
