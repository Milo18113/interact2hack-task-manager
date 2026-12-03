# Spec 10 · Descripción de la tarea

**Épica:** E2 y E3 (cambio pedido en el demo del 2 dic) · **Prioridad:** Should para la presentación final · **Estado:** Pendiente (no implementado) · Necesita back
**Versión:** 1.0 · **Fecha:** 2 de diciembre de 2026 · **Origen:** [demo al cliente, cambio 3](../cliente/demo-2-dic.md) (profesor y cliente)
**Backlog:** [Cambios del demo, H-CD-5 y H-CD-6](../backlog/E-cambios-demo-2-dic.md)

**Alcance.** La tarea gana un campo **«Descripción»**, opcional, que escribe el administrador al crearla o editarla: contexto, indicaciones o a quién buscar. Es **independiente de las observaciones** (R13), que escriben los responsables. En el detalle aparece **debajo del lugar, la hora y los responsables**, antes del checklist.
**Fuera:** formato enriquecido (negritas, enlaces), adjuntos (E6, Could).

## Historias

- **H-CD-5.** Como administrador, quiero agregar una descripción a la tarea, para dar el contexto que no cabe en el título ni en los pasos.
- **H-CD-6.** Como estudiante, quiero leer esa descripción en el detalle, junto al lugar y la hora, para entender la tarea antes de empezar.

## Reglas del PRD que cubre

[PRD §6](../prd/PRD.md#6-reglas-de-negocio): R6.1 (datos de la tarea), R6.5 (solo el admin edita tareas), R12.3 (el estudiante no edita la tarea), R13.1 y R13.2 (las observaciones siguen igual y separadas).

**Sub-reglas propuestas** (propuesta, no está en el PRD v1.2):

| Id | Regla propuesta |
| --- | --- |
| RP-10.1 | Una tarea puede tener una **descripción** opcional, de hasta 500 caracteres, que escribe un administrador. `[el límite es DECISIÓN DE SPEC]` |
| RP-10.2 | La descripción es independiente de las observaciones: los responsables la leen pero no la editan. |
| RP-10.3 | En el detalle, la descripción va debajo del lugar, la fecha y hora y los responsables. |
| RP-10.4 | Cambiar la descripción no genera aviso (R25.2 solo avisa hora y lugar). `[a confirmar con el cliente]` |

## Pantallas

Wireframes en [`10-descripcion-de-tarea/wireframes/`](10-descripcion-de-tarea/wireframes/).

| Pantalla | Ruta | Qué cambia |
| --- | --- | --- |
| Formulario de tarea | `/tareas/nueva`, `/tareas/:id/editar` | Campo de texto largo «Descripción (opcional)» debajo de «Lugar», con contador de caracteres. |
| Detalle de tarea | `/tareas/:id` (estudiante y admin) | Bloque «Descripción» en `--texto-base` debajo de lugar, hora y responsables; si está vacía, no se muestra nada. |

## Criterios DADO / CUANDO / ENTONCES

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-10-01 | un administrador en «Crear tarea» | escribe «Pedir las llaves en recepción antes de las 7:00» y guarda | la tarea se crea con esa descripción. | RP-10.1 |
| AC-10-02 | el formulario | deja la descripción vacía y guarda | la tarea se crea igual. | RP-10.1 |
| AC-10-03 | el formulario | escribe 501 caracteres | ve el contador en rojo y «La descripción admite hasta 500 caracteres.»; no se guarda. | RP-10.1 |
| AC-10-04 | una tarea con descripción | Ana abre el detalle | ve la descripción debajo del lugar, la hora y los responsables, y antes del checklist. | RP-10.3 |
| AC-10-05 | una tarea sin descripción | Ana abre el detalle | no hay bloque vacío ni título «Descripción». | RP-10.3 |
| AC-10-06 | el detalle de una tarea con descripción y observaciones | Ana escribe en observaciones y guarda | la descripción no cambia y no se puede editar desde el detalle. | RP-10.2, R13.2 |
| AC-10-07 | un estudiante | llama a `guardar_avance` intentando cambiar la descripción | la descripción no cambia (la RPC no la acepta). | RP-10.2, R12.3 |
| AC-10-08 | una tarea con responsables | el administrador cambia solo la descripción | no se genera ningún aviso. | RP-10.4 |

## Tabla de archivos

| Archivo | Capa | Cambio |
| --- | --- | --- |
| `supabase/migrations/008_descripcion_tarea.sql` (nuevo) | base (Juanda) | `alter table tareas add column descripcion text not null default ''` con `check (length(descripcion) <= 500)`; `guardar_tarea` acepta el parámetro. |
| `src/domain/task/Task.ts` | domain | Campo `description`. |
| `src/infrastructure/memory/*`, `src/infrastructure/supabase/taskRows.ts`, `SupabaseTaskRepository.ts` | infrastructure | Leer y guardar la descripción. |
| `src/ui/components/tasks/TaskForm.tsx`, `taskFormModel.ts` | ui | Campo y validación. |
| `src/ui/components/tasks-student/TaskDetailHeader.tsx` | ui | Bloque «Descripción» bajo los metadatos. |
| `src/ui/copy/taskForm.ts`, `execution.ts` | ui | Textos. |

**Cambios en documentos:** DESIGN.md §7.6 (encabezado del detalle con descripción); spec 01 §4.3, §5.2 y §5.3; spec 00 (columna nueva); PRD (RP-10.x como sub-reglas de R6).

## Verificación

1. Tests del formulario y del detalle (AC-10-01 a 06, 08) con el adapter en memoria.
2. Con Supabase: AC-10-07 llamando la RPC como estudiante.
3. Recorrido manual a 390 y 1280 px; la descripción larga no provoca scroll horizontal (D-09).

## Resultados

No implementado.

| Pantalla | Ancho | Wireframe | Captura | ¿Coincide? |
| --- | --- | --- | --- | --- |
| Formulario con «Descripción» | 1280 | `wireframes/tarea-form-descripcion-1280.png` | — (no implementado) | — |
| Detalle con descripción | 390 | `wireframes/detalle-descripcion-390.png` | — | — |

## Pendientes

- **Juanda · back:** migración `008_descripcion_tarea.sql` y parámetro en `guardar_tarea`.
- **Milo · front:** formulario, detalle y adapter en memoria.
- **Preguntas abiertas para el cliente:** si la descripción es opcional u obligatoria y si cambiarla debe avisar a los responsables (RP-10.4).
