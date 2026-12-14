# Cambios pedidos en el demo del 2 de diciembre

**Origen:** [docs/cliente/demo-2-dic.md](../cliente/demo-2-dic.md) · **Para:** presentación final, lunes 14 de diciembre
**Specs:** [08](../specs/08-guardar-y-confirmar.md), [09](../specs/09-lugares.md), [10](../specs/10-descripcion-de-tarea.md), [11](../specs/11-edicion-en-ejecucion-y-reabrir.md)

Las reglas que estas historias necesitan se propusieron en cada spec (`RP-NN.n`) y ya están en el PRD v1.3 (R12.4, R12.5, R6.6, R6.7, R25.6, R14.5, R14.6 y R28).

## H-CD-1 · Un solo botón en el detalle

> Como estudiante, quiero un solo botón claro en el detalle de mi tarea, para no dudar entre guardar y confirmar.

**Prioridad:** Must · **Spec:** 08 · **Estado:** Integrada en `master` · verificación alojada pendiente · **Responsable:** Milo (front)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-08-01 | una tarea con 3 de 5 pasos | Ana abre el detalle | hay un solo botón principal, «Guardar cambios», y ningún «Confirmar ejecución». |
| AC-08-03 | 4 de 5 pasos | Ana marca el 5.º y guarda | aparece «¿Confirmar la ejecución?». |

## H-CD-2 · Confirmar después de responder «Aún no»

> Como estudiante que respondió «Aún no» al terminar todos los pasos, quiero poder confirmar después con un toque, para no tener que desmarcar y volver a marcar un paso.

**Prioridad:** Must · **Spec:** 08 · **Estado:** Integrada en `master` · verificación alojada pendiente · **Responsable:** Milo (front)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-08-05 | el diálogo de confirmación abierto | Ana toca «Aún no» | el botón principal pasa a «Confirmar ejecución». |
| AC-08-07 | el botón dice «Confirmar ejecución» | Ana desmarca un paso | vuelve «Guardar cambios». |

## H-CD-3 · Elegir el lugar de una lista

> Como administrador, quiero elegir el lugar de una lista, para escribirlo igual en todas las tareas y no equivocarme de nombre.

**Prioridad:** Should · **Spec:** 09 · **Estado:** Integrada en `master` · verificación alojada pendiente · **Responsable:** Milo (front), Juanda (tabla `lugares`)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-09-01 | un admin en «Crear tarea» | abre «Lugar» | ve Casa Blanca, Patio interno Da Vinci, Salón Azul, Teatro Calderón y Teatro Shakespeare. |
| AC-09-03 | el combobox | escribe «Auditorio Norte» y guarda | la tarea se guarda con ese lugar. |

## H-CD-4 · Administrar la lista de lugares

> Como administrador, quiero agregar o quitar lugares de esa lista, para adaptarla a los espacios que de verdad usa el evento.

**Prioridad:** Should · **Spec:** 09 · **Estado:** Integrada en `master` · verificación alojada pendiente · **Responsable:** Milo (front), Juanda (RPC de lugares)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-09-06 | el diálogo «Editar lugares» (lápiz) | agrega «Coliseo» | aparece en la lista y en el combobox. |
| AC-09-07 | el diálogo | agrega «salón azul» | ve «Ya hay un lugar con ese nombre.» |

## H-CD-5 · Agregar una descripción a la tarea

> Como administrador, quiero agregar una descripción a la tarea, para dar el contexto que no cabe en el título ni en los pasos.

**Prioridad:** Should · **Spec:** 10 · **Estado:** Integrada en `master` · verificación alojada pendiente · **Responsable:** Milo (front), Juanda (columna `descripcion`)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-10-01 | un admin en «Crear tarea» | escribe una descripción y guarda | la tarea se crea con ella. |
| AC-10-02 | el formulario | deja la descripción vacía | la tarea se crea igual. |

## H-CD-6 · Leer la descripción en el detalle

> Como estudiante, quiero leer esa descripción en el detalle, junto al lugar y la hora, para entender la tarea antes de empezar.

**Prioridad:** Should · **Spec:** 10 · **Estado:** Integrada en `master` · verificación alojada pendiente · **Responsable:** Milo (front)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-10-04 | una tarea con descripción | Ana abre el detalle | la ve debajo del lugar, la hora y los responsables, antes del checklist. |
| AC-10-06 | el detalle | Ana escribe en observaciones y guarda | la descripción no cambia. |

## H-CD-7 · No editar una tarea en ejecución

> Como administrador, quiero que una tarea en ejecución no se pueda cambiar, para no mover el trabajo que el staff ya empezó.

**Prioridad:** Should · **Spec:** 11 · **Estado:** Integrada en `master` · verificación alojada pendiente · **Responsable:** Milo (front), Juanda (validación en `guardar_tarea`)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-11-01 | una tarea En ejecución | el admin abre «Editar» | título y pasos están bloqueados con su motivo. El vencimiento, el lugar y los responsables siguen habilitados. |
| AC-11-03 | una llamada a `guardar_tarea` que cambia los pasos de una En ejecución | se ejecuta | la base responde `tarea_en_ejecucion`. |

## H-CD-8 · Reabrir una tarea completada

> Como administrador, quiero reabrir una tarea que se confirmó por error o que hay que repetir, para que el staff la vuelva a hacer sin crear una tarea nueva.

**Prioridad:** Should · **Spec:** 11 · **Estado:** Integrada en `master` · verificación alojada pendiente · **Responsable:** Milo (front), Juanda (`reabrir_tarea`)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-11-05 | una tarea Completada confirmada por Sofía Ruiz | el admin toca «Reabrir» y confirma | pasa a En ejecución con sus pasos marcados y el historial conserva quién la había confirmado. |
| AC-11-07 | una tarea reabierta | sus responsables abren la app | reciben «Se reabrió «{titulo}»». |
