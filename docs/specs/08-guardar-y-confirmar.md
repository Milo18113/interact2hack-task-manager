# Spec 08 · Un solo botón: guardar cambios y confirmar

**Épica:** E3 (cambio pedido en el demo del 2 dic) · **Prioridad:** Must para la presentación final · **Estado:** integrada en `master` · verificación en Supabase alojado pendiente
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

**Sub-reglas propuestas.** Ya están en el PRD v1.3 como R12.4 (RP-08.1 y RP-08.4) y R12.5 (RP-08.3); RP-08.2 es R12.2. Los criterios siguen citando los RP:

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
| Detalle con todo marcado tras «Aún no» | `/tareas/:id` | «Confirmar ejecución» con ícono `check`; ayuda: «Todos los pasos están marcados.» **Actualizado por la [spec 12](12-pulido-ui.md) (L-01):** la ayuda sigue siendo «Con los 5 pasos marcados podrás confirmar la ejecución.» y el botón destella dos veces. |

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

| Archivo | Capa | Cambio |
| --- | --- | --- |
| `src/domain/task/confirmation.ts` (+ test) | domain | Deriva la acción del avance guardado y el borrador. |
| `src/ui/hooks/execution/useTaskDetail.ts` | ui | Usa la acción derivada y protege los borradores después de un error de confirmación. |
| `src/ui/components/tasks-student/TaskDetailView.tsx`, `TaskDetail.css` | ui | Una acción en la barra fija, con retorno del foco al cerrar el diálogo. Retira los estilos del control anterior. |
| `src/ui/components/tasks-student/ConfirmRow.tsx` | ui | Se elimina (era el «Confirmar ejecución» dentro de la página). |
| `src/ui/copy/execution.ts` | ui | «Guardar avance» → «Guardar cambios»; ayuda «Todos los pasos están marcados.». |
| `src/ui/pages/tasks/TaskDetailPage.test.tsx` | tests | AC-08-01 a AC-08-11. |
| `DESIGN.md`, spec 01 y brand board | docs | Actualizan el comportamiento del botón, el texto y los criterios D-14 y D-15. |

## Verificación

1. `npx vitest run src/domain/task/confirmation.test.ts src/ui/pages/tasks/TaskDetailPage.test.tsx`.
2. Recorrido manual como `ana.torres@ejemplo.edu`: marcar el último paso, guardar, «Aún no», confirmar con el botón; desmarcar y ver que vuelve «Guardar cambios».
3. D-08, D-10 (foco vuelve al botón al cerrar el diálogo), D-11, D-15.

## Resultados

Pasaron `typecheck`, `lint`, `test` (335 tests), `check:design` y `build`. Vite emitió el aviso de tamaño del bundle. [Revisión adversarial](08-guardar-y-confirmar/revision-adversarial.md).

| Criterio | Resultado automatizado |
| --- | --- |
| AC-08-01 | ✅ Una acción de guardado con pasos pendientes. |
| AC-08-02 | ✅ Guardar un avance parcial no abre el diálogo. |
| AC-08-03 | ✅ Guardar todos los pasos abre el diálogo con los responsables. |
| AC-08-04 | ✅ La confirmación completa la tarea y muestra su atribución. |
| AC-08-05 | ✅ «Aún no» y el evento de cierre conservan el avance y cambian la acción. Esc y retorno del foco verificados en Chromium. |
| AC-08-06 | ✅ La acción vuelve a abrir el diálogo. |
| AC-08-07 | ✅ Desmarcar un paso vuelve a mostrar «Guardar cambios». |
| AC-08-08 | ✅ Editar observaciones vuelve a mostrar «Guardar cambios». |
| AC-08-09 | ✅ Al volver a una tarea con todo guardado aparece «Confirmar ejecución». |
| AC-08-10 | ✅ La respuesta `pasos_incompletos` recarga el checklist y muestra el error. |
| AC-08-11 | ✅ Clase de ancho completo y una sola acción primaria en el DOM. Medido en Chromium a 1280, 390 y 360 px, sin desbordamiento horizontal y con alto táctil de al menos 44 px. |

Wireframes y capturas:

Las capturas de 390 px muestran las transiciones del wireframe con el tema y la navegación reales.
La ayuda está dentro de la barra según DESIGN.md §7.6. Durante el diálogo, la barra de fondo
muestra la acción guardada en contorno para que el diálogo tenga la única acción primaria.

| Pantalla | Capturas |
| --- | --- |
| Guardar cambios | [1280](08-guardar-y-confirmar/capturas/guardar-cambios-1280.png) · [390](08-guardar-y-confirmar/capturas/guardar-cambios-390.png) · [360](08-guardar-y-confirmar/capturas/guardar-cambios-360.png) |
| Diálogo de confirmación | [1280](08-guardar-y-confirmar/capturas/confirmar-dialogo-1280.png) · [390](08-guardar-y-confirmar/capturas/confirmar-dialogo-390.png) · [360](08-guardar-y-confirmar/capturas/confirmar-dialogo-360.png) |
| Confirmar ejecución | [1280](08-guardar-y-confirmar/capturas/boton-confirmar-1280.png) · [390](08-guardar-y-confirmar/capturas/boton-confirmar-390.png) · [360](08-guardar-y-confirmar/capturas/boton-confirmar-360.png) |

## Pendientes

- **Equipo:** verificar el flujo de guardar y confirmar con dos sesiones de staff en Supabase alojado. La spec ya está integrada en `master`.
- **Equipo:** aprobar RP-08.1 a RP-08.4 antes de llevarlas al PRD.
- `[DECISIÓN DE SPEC]` a revisar: AC-08-08 (editar observaciones devuelve «Guardar cambios») y AC-08-09 (abrir una tarea con todo marcado muestra «Confirmar ejecución» directamente).
