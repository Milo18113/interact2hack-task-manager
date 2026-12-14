# Feedback del Avance 3 (demo de la herramienta)

**Equipo:** Juan Burgos Landazuri y Emilio Puga · **Recibido:** 2 de diciembre de 2026 · **Actualizado:** 14 de diciembre de 2026

## Origen

Demo en clase del 2 de diciembre, con los datos de demo: el recorrido del administrador en escritorio y el del estudiante en el celular. Los puntos salen de las notas tomadas en la demo ([acta](../cliente/demo-2-dic.md)).

Se aprobó todo el recorrido mostrado: crear y asignar tareas con checklist, ejecutarlas y confirmarlas desde el celular, el tablero, la Señal de urgencia con la Campana y el Panel de avisos, y la navegación.

## Qué hicimos con cada punto

| Id | Punto | Quién | Qué se hizo | Dónde |
| --- | --- | --- | --- | --- |
| F3-1 | El padding del logo en la esquina superior izquierda «está raro». | Profesor | El logo vuelve a 48 px de alto con su zona de protección del brandboard: franja de 96 px en escritorio y encabezado de 80 px en celular. | [Spec 12](../specs/12-pulido-ui.md), `DESIGN.md` §7.16 y D-29, [deuda técnica](../deuda-tecnica.md) (DT-10, pagada) |
| F3-2 | Un solo botón en el detalle de tarea; confirmar aparece solo con todos los pasos marcados. | Profesor y cliente | El botón es «Guardar cambios». Guardar con todo marcado pregunta si se confirma; si la respuesta es que todavía no, el botón pasa a «Confirmar ejecución» mientras nada cambie. | [Spec 08](../specs/08-guardar-y-confirmar.md), PRD R12.4 y R12.5 |
| F3-3 | El lugar se elige de una lista que el administrador administra, con opción de escribir otro. | Profesor y cliente | Lista desplegable con los cinco lugares del evento y opción de escribir uno nuevo. El administrador agrega y quita lugares desde el formulario de la tarea. | [Spec 09](../specs/09-lugares.md), PRD R28 |
| F3-4 | Un campo de descripción en la tarea, aparte de las observaciones del estudiante. | Profesor y cliente | Descripción opcional que escribe el administrador; el staff la lee debajo del lugar, la hora y los responsables. | [Spec 10](../specs/10-descripcion-de-tarea.md), PRD R6.6, R6.7 y R25.6 |
| F3-5 | El administrador no puede editar una tarea En ejecución. El profesor pidió confirmar el alcance. | Cliente y profesor | El equipo definió un bloqueo parcial: no se cambian el título ni los pasos; sí la fecha y hora, el lugar y los responsables, conservando el avance y avisando a los afectados. | [Spec 11](../specs/11-edicion-en-ejecucion-y-reabrir.md), PRD R14.6 |
| F3-6 | El administrador puede reabrir una tarea completada. | Cliente | La tarea se reabre con los pasos marcados, queda en el historial quién la había confirmado y quién la reabrió, y sus responsables reciben un aviso. | [Spec 11](../specs/11-edicion-en-ejecucion-y-reabrir.md), PRD R14.5 |

Todo está integrado en `master`, y el [PRD](../prd/PRD.md) recoge estos cambios desde la versión 1.3.

## Qué queda abierto

- **Probar en el proyecto alojado** lo que construyeron las specs 08 a 11 ([recorrido de aceptación](../specs/verificacion.md#recorrido-en-supabase-alojado)).
- **Preguntas para el cliente** sobre lo que decidimos como supuesto: qué pasa con las tareas al quitar un lugar de la lista (S-23), si un lugar escrito a mano entra a la lista (S-24) y si cambiar la descripción debe avisar (S-25).
