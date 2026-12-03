# Demo al cliente · 2 de diciembre de 2026

**Formato:** presentación en clase, 10 minutos (7 de demostración y 3 de preguntas).
**Presentó:** Emilio Puga. **Tomó notas:** Juan Burgos.
**Qué se mostró:** el recorrido principal con el adapter en memoria y datos de demo del Interact2Hack. Primero como administrador en escritorio: crear una tarea con checklist, lugar, vencimiento y responsables, y revisar el tablero. Después como estudiante en el celular: la Señal de urgencia, los avisos, el detalle con el checklist compartido, guardar y confirmar. También la navegación nueva (barra inferior en el celular y sidebar en escritorio).

## Aprobado

El cliente aprobó **todo el recorrido mostrado**:

- El administrador crea una tarea con checklist, lugar y vencimiento, y la asigna a uno o varios estudiantes (E2).
- El estudiante ve sus tareas en el celular, marca los pasos y confirma la ejecución (E3).
- El tablero muestra el cumplimiento: vencidas, en ejecución, pendientes, no asignadas y completadas, con la marca «Próxima a vencer» (E4).
- La Señal de urgencia, la Campana y el Panel de avisos (E5).
- La navegación: barra de pestañas inferior en el celular y sidebar en escritorio.

## Pidió cambiar

| # | Cambio | Quién lo pidió | Spec que lo recoge |
| --- | --- | --- | --- |
| 1 | **Un solo botón en el detalle de tarea: «Guardar cambios».** Al guardar con todos los pasos marcados aparece el diálogo para confirmar la ejecución. Si el estudiante responde que no (por error o porque quiere revisar), el botón pasa a ser «Confirmar ejecución» mientras todos los pasos sigan marcados. Nota de Juanda: «Solo mostrar botón de confirmar ejecución cuando todas las tareas están marcadas». | Profesor y cliente | `docs/specs/08-guardar-y-confirmar.md` |
| 2 | **El lugar es una lista desplegable (combobox)** con Salón Azul, Patio interno Da Vinci, Casa Blanca, Teatro Shakespeare y Teatro Calderón, con opción de escribir uno nuevo. El administrador administra la lista (agregar y quitar) con un botón de ícono de lápiz junto al campo. | Profesor y cliente (Juanda anotó los lugares) | `docs/specs/09-lugares.md` |
| 3 | **Campo «Descripción»** (notas opcionales que el administrador agrega a la tarea), independiente de las observaciones del estudiante. En el detalle aparece debajo del lugar, la hora y los responsables. | Profesor y cliente | `docs/specs/10-descripcion-de-tarea.md` |
| 4 | **El administrador no puede editar una tarea En ejecución.** | Cliente (nota de Juanda); el profesor pidió confirmarlo | `docs/specs/11-edicion-en-ejecucion-y-reabrir.md` |
| 5 | **El administrador puede reabrir una tarea completada.** | Cliente (nota de Juanda) | `docs/specs/11-edicion-en-ejecucion-y-reabrir.md` |

Notas originales de Juanda durante la demo, sin editar:

- Solo mostrar boton de confirmar ejecucion cuando todas las tareas estan marcadas
- Lugar de tarea es una lista despegable(salon azul, patio interno davinci, casa blanca, teatro sheakespear, teatro calderon), con opcion de "otro". Admin puede administrar esta lista
- Notas opcionales que el admin añade a las tareas
- admin Reabrir tareas completadas
- admin NO puede editar tareas en ejecucion

## Nota del profesor sobre la interfaz

- El padding del logo en la esquina superior izquierda «está raro». Queda **en standby**: se revisa después de los cambios del cliente (ver `docs/deuda-tecnica.md`).

## Preguntas que siguen abiertas

1. **No editar tareas En ejecución (cambio 4):** confirmar con el cliente si el bloqueo es total o si el administrador todavía puede **reagendar** una tarea en ejecución (cambiar solo la fecha y hora) o agregar responsables. Hoy R14 permite reagendar.
2. **Reabrir completadas (cambio 5):** choca con R14 y S-08, que dicen que una tarea completada conserva su estado al reagendarse y que no se reabre. Hay que definir qué pasa al reabrir: ¿los pasos se desmarcan o se conservan?, ¿se borra quién confirmó y cuándo (R11, S-05)?, ¿los responsables reciben un aviso?
3. **Lugares (cambio 2):** ¿«Otro» agrega el lugar a la lista para todos o solo vale para esa tarea? ¿Qué pasa con las tareas que usan un lugar que se quita de la lista?
4. **Descripción (cambio 3):** ¿es obligatoria u opcional?, ¿los estudiantes reciben un aviso si cambia (como con la hora y el lugar, R25.2)?
5. **Supuestos mostrados en la demo que el cliente no objetó.** Se consideran validados de forma implícita, pero hay que confirmarlos por escrito:
   - S-02: obligatorios título, fecha y hora, lugar y al menos un paso; responsables opcionales.
   - S-03: orden de condiciones del estado (Completada, Vencida, No asignada, En ejecución, Pendiente).
   - S-04: guardar con todo marcado pregunta si se confirma (el cambio 1 lo mantiene y lo amplía).
   - S-05: se registra quién confirmó y cuándo.
   - S-06: un solo campo de observaciones compartido.
   - S-07: una tarea vencida se puede completar.
   - S-09: «Próxima a vencer» con 30 minutos o menos.
   - S-11 y S-12: el tablero muestra todas las tareas no archivadas, en el orden Vencidas, En ejecución, Pendientes, No asignadas, Completadas, y dentro de cada sección lo más cercano al ahora primero.
   - S-13: la lista del estudiante usa el mismo orden que el tablero.
   - S-14: avance del checklist en cada tarjeta y conteo por estado.
   - S-15, S-20, S-21 y S-22: avisos solo para estudiantes, historial de avisos y Señal de urgencia.
   - S-18: administradores en computadora y estudiantes en el celular, con internet.
6. **Puntos abiertos del PRD que no se tocaron:** cuántos administradores y estudiantes usarán la herramienta (P-11), qué cifra de cumplimiento sería un éxito y qué pasa con las tareas y los usuarios al terminar el evento.

## Siguiente paso

Los cambios 1 a 5 son el insumo de las últimas specs (08 a 11) para la presentación final del **lunes 14 de diciembre, 12:00 a 14:00, aula MS209**. El orden y el estado de cada una están en el tablero (`docs/backlog/README.md`).
