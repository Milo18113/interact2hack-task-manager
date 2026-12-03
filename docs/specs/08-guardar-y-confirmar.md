# Spec 08 · Un solo botón: guardar cambios y confirmar

**Épica:** E3 (cambio pedido en el demo del 2 dic) · **Prioridad:** Must para la presentación final · **Estado:** Pendiente (no implementado)
**Versión:** 1.0 · **Fecha:** 2 de diciembre de 2026 · **Origen:** [demo al cliente, cambio 1](../cliente/demo-2-dic.md) (profesor y cliente) y decisión de Milo sobre cómo se comporta el botón
**Reemplaza:** el comportamiento de botones de la [spec 04](04-ejecucion-de-tareas.md) (AC-E3-21 a AC-E3-24) y el criterio D-14 de DESIGN.md
**Backlog:** [Cambios del demo, H-CD-1](../backlog/E-cambios-demo-2-dic.md)

**Alcance.** En el detalle de tarea del estudiante hay **un solo botón principal**. Normalmente dice «Guardar cambios». Si el estudiante guarda con todos los pasos marcados, aparece el diálogo «¿Confirmar la ejecución?» (como hoy, R12.2). Si responde «Aún no» (por error o porque quiere revisar), el botón pasa a decir **«Confirmar ejecución»** mientras todos los pasos sigan marcados: en ese estado no hay nada que guardar, así que «Guardar cambios» no tendría sentido. Si desmarca un paso, vuelve «Guardar cambios».
Desaparece el botón «Confirmar ejecución» deshabilitado que hoy está dentro de la página (D-14) y el texto «Guardar avance» pasa a «Guardar cambios».
**Fuera:** cambios en la confirmación en sí (la RPC `confirmar_tarea` no cambia); vista del administrador (sigue en solo lectura).

## Historias

- **H-CD-1.** Como estudiante, quiero un solo botón claro en el detalle de mi tarea, para no dudar entre guardar y confirmar.
- **H-CD-2.** Como estudiante que respondió «Aún no» al terminar todos los pasos, quiero poder confirmar después con un toque, para no tener que desmarcar y volver a marcar un paso.

## Reglas del PRD que cubre

[PRD §6](../prd/PRD.md#6-reglas-de-negocio): R11.1, R11.2, R12.1, R12.2 (se mantienen). Supuesto S-04 (se amplía).

**Sub-reglas propuestas** (propuesta, no está en el PRD v1.2; se agregan al PRD cuando el equipo las apruebe):

| Id | Regla propuesta |
| --- | --- |
| RP-08.1 | En el detalle de una tarea, el responsable tiene **un solo botón principal**. Mientras haya pasos sin marcar o cambios sin guardar, el botón es «Guardar cambios». |
| RP-08.2 | Guardar con todos los pasos marcados pregunta si quiere confirmar la ejecución (igual que R12.2). |
| RP-08.3 | Si responde que no, el botón principal pasa a ser «Confirmar ejecución» mientras todos los pasos sigan marcados y no haya cambios sin guardar. |
| RP-08.4 | Si desmarca un paso o hace un cambio sin guardar, el botón vuelve a ser «Guardar cambios». |

## Pantallas

Wireframes en [`08-guardar-y-confirmar/wireframes/`](08-guardar-y-confirmar/wireframes/) (no hay capturas hasta que se implemente).

| Pantalla | Ruta | Estado del botón |
| --- | --- | --- |
| Detalle con pasos pendientes | `/tareas/:id` | «Guardar cambios» con ícono `save`; ayuda arriba: «Con los 5 pasos marcados podrás confirmar la ejecución.» |
| Diálogo «¿Confirmar la ejecución?» | sobre `/tareas/:id` | Aparece al guardar con todo marcado: «Confirmar ejecución» y «Aún no». |
| Detalle con todo marcado tras «Aún no» | `/tareas/:id` | «Confirmar ejecución» con ícono `check`; ayuda: «Todos los pasos están marcados.» |

## Criterios DADO / CUANDO / ENTONCES

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-08-01 | una tarea con 3 de 5 pasos marcados | Ana abre el detalle | hay un solo botón principal, «Guardar cambios», y no existe ningún botón «Confirmar ejecución» (ni deshabilitado). | RP-08.1 |
| AC-08-02 | la misma tarea | Ana marca el 4.º paso y toca «Guardar cambios» | se guarda («Avance guardado · 4 de 5 pasos») y no aparece el diálogo. | R12.1, RP-08.1 |
| AC-08-03 | una tarea con 4 de 5 pasos | Ana marca el 5.º y toca «Guardar cambios» | se guarda y aparece «¿Confirmar la ejecución?» con los nombres de los responsables. | R12.2, RP-08.2, D-15 |
| AC-08-04 | el diálogo abierto | Ana toca «Confirmar ejecución» | la tarea queda Completada, como hoy (AC-E3-23). | R11.2–R11.4 |
| AC-08-05 | el diálogo abierto | Ana toca «Aún no» o pulsa Esc | el diálogo se cierra y el botón principal ahora dice «Confirmar ejecución». | RP-08.3 |
| AC-08-06 | el botón dice «Confirmar ejecución» | Ana lo toca | aparece el mismo diálogo de confirmación. | RP-08.3, R12.2 |
| AC-08-07 | el botón dice «Confirmar ejecución» | Ana desmarca un paso | el botón vuelve a «Guardar cambios». | RP-08.4 |
| AC-08-08 | el botón dice «Confirmar ejecución» | Ana escribe en observaciones | el botón vuelve a «Guardar cambios»; al guardar, como todo sigue marcado, vuelve a aparecer el diálogo. | RP-08.4 `[DECISIÓN DE SPEC]` |
| AC-08-09 | una tarea con 5 de 5 pasos ya guardados y sin confirmar (por ejemplo, Luis respondió «Aún no») | Ana abre el detalle | el botón ya dice «Confirmar ejecución». | RP-08.3 `[DECISIÓN DE SPEC]` |
| AC-08-10 | Luis desmarcó un paso mientras Ana tenía «Confirmar ejecución» | Ana lo toca y confirma | la base responde `pasos_incompletos` y Ana ve el mensaje de AC-E3-26; el botón vuelve a «Guardar cambios». | R11.1, R10 |
| AC-08-11 | el detalle a 390 px | se mira la barra de acción fija | el botón principal va a ancho completo y es el único bloque morado de la pantalla. | D-08 |

### Casos borde

- **Tarea vencida:** el botón se comporta igual; la ayuda sigue diciendo «Venció a las {hh:mm}. Todavía puedes completarla.» (R15.2).
- **Tarea completada:** no hay botón principal; la barra dice quién confirmó (AC-E3-28).
- **Administrador:** no ve el botón (R12.3).

## Tabla de archivos

Archivos que cambiarán (todos existen hoy):

| Archivo | Capa | Cambio |
| --- | --- | --- |
| `src/domain/task/confirmation.ts` (+ test) | domain | Función pura que decide el botón principal (`save` o `confirm`) a partir de pasos marcados, cambios sin guardar y si el estudiante respondió «Aún no». |
| `src/ui/hooks/execution/useTaskDetail.ts` | ui | Guarda el estado «respondió Aún no» y lo limpia al desmarcar o cambiar algo. |
| `src/ui/components/tasks-student/TaskDetailView.tsx`, `DetailActionBar.tsx` | ui | Un solo botón principal que cambia de texto e ícono. |
| `src/ui/components/tasks-student/ConfirmRow.tsx` | ui | Se elimina (era el «Confirmar ejecución» dentro de la página). |
| `src/ui/components/tasks-student/ConfirmDialog.tsx` | ui | Sin cambios de comportamiento; «Aún no» avisa al hook. |
| `src/ui/copy/execution.ts` | ui | «Guardar avance» → «Guardar cambios»; ayuda «Todos los pasos están marcados.». |
| `src/ui/pages/tasks/TaskDetailPage.test.tsx` | tests | AC-08-01 a AC-08-11. |

**Cambios en documentos que hay que hacer al implementar** (no se editan en esta spec):
- DESIGN.md §7.6: un solo botón principal con dos textos; quitar la mención del botón deshabilitado.
- DESIGN.md D-14: pasa a «No existe un «Confirmar ejecución» deshabilitado; la ayuda dice cuántos pasos faltan». D-15: agregar «al responder «Aún no», el botón pasa a «Confirmar ejecución»».
- Spec 01 §4.3: textos «Guardar cambios» y la ayuda nueva.
- PRD: agregar RP-08.1 a RP-08.4 como sub-reglas de R12 y actualizar S-04.

## Verificación

1. `npx vitest run src/domain/task/confirmation.test.ts src/ui/pages/tasks/TaskDetailPage.test.tsx`.
2. Recorrido manual como `ana.torres@ejemplo.edu`: marcar el último paso, guardar, «Aún no», confirmar con el botón; desmarcar y ver que vuelve «Guardar cambios».
3. D-08, D-10 (foco vuelve al botón al cerrar el diálogo), D-11, D-15.

## Resultados

No implementado. Wireframes y capturas:

| Pantalla | Ancho | Wireframe | Captura | ¿Coincide? |
| --- | --- | --- | --- | --- |
| Detalle con pasos pendientes | 390 | `wireframes/guardar-cambios-390.png` | — (no implementado) | — |
| Diálogo de confirmación | 390 | `wireframes/confirmar-dialogo-390.png` | — | — |
| Botón «Confirmar ejecución» tras «Aún no» | 390 | `wireframes/boton-confirmar-390.png` | — | — |

## Pendientes

- **Milo · front:** implementar en una rama `spec/08-guardar-y-confirmar` con su PR y revisión adversarial.
- **Juanda · back:** nada; la RPC no cambia.
- **Ambos · docs:** aprobar RP-08.1 a RP-08.4 y llevarlas al PRD; actualizar DESIGN.md y la spec 01 como se indica arriba.
- `[DECISIÓN DE SPEC]` a revisar: AC-08-08 (editar observaciones devuelve «Guardar cambios») y AC-08-09 (abrir una tarea con todo marcado muestra «Confirmar ejecución» directamente).
