# Pulido para la entrega final

**Origen:** sesión de Milo del 13 de diciembre (animaciones según el manual de marca y pulido de la navegación hecha con prisa el 2 dic) · **Para:** presentación final, lunes 14 de diciembre
**Spec:** [12](../specs/12-pulido-ui.md)

No cambian reglas del PRD: son decisiones de diseño (DESIGN.md v1.3) aprobadas por Milo en el laboratorio de movimiento ([L-01 a L-09](../specs/12-pulido-ui/decisiones-laboratorio.md)).

## H-PU-1 · Ver con movimiento qué pasó

> Como estudiante, quiero que la app me muestre con movimiento qué pasó (se abrió la tarea, se guardó, se completó), para entender el resultado de cada toque sin leer todo.

**Prioridad:** Should · **Spec:** 12 · **Estado:** Implementada en `spec/12-pulido-ui` · **Responsable:** Milo (front)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-12-03 | la lista | Ana abre una Franja y vuelve | el detalle entra desde la derecha y sale hacia la derecha; la navegación no se mueve. |
| AC-12-04 | el detalle | Ana guarda | «Avance guardado» flota sobre la barra y se va solo. |
| AC-12-06 | el diálogo abierto | Ana confirma | una línea lima recorre los pasos y la insignia entra con el barrido. |
| AC-12-11 | movimiento reducido | Ana recorre lo anterior | nada se anima. |

## H-PU-2 · Una ayuda que no salta

> Como estudiante, quiero que la ayuda de la barra no cambie mientras marco pasos, para no distraerme con una frase que salta.

**Prioridad:** Should · **Spec:** 12 · **Estado:** Implementada en `spec/12-pulido-ui` · **Responsable:** Milo (front)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-12-01 | una tarea de 4 pasos | Ana marca y guarda | la ayuda dice siempre «Con los 4 pasos marcados podrás confirmar la ejecución.». |

## H-PU-3 · No olvidar confirmar

> Como estudiante que respondió «Aún no», quiero que el botón «Confirmar ejecución» me llame la atención, para no olvidar confirmar.

**Prioridad:** Should · **Spec:** 12 · **Estado:** Implementada en `spec/12-pulido-ui` · **Responsable:** Milo (front)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-12-05 | el diálogo abierto | Ana responde «Aún no» | el foco vuelve a «Confirmar ejecución» y 1 s después el botón destella dos veces. |

## H-PU-4 · Saber dónde estoy y con qué cuenta

> Como persona del staff, quiero ver en la navegación dónde estoy y con qué cuenta entré, también dentro de una tarea o un formulario.

**Prioridad:** Should · **Spec:** 12 · **Estado:** Implementada en `spec/12-pulido-ui` · **Responsable:** Milo (front)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-12-08 | el detalle de una tarea | Daniela mira el sidebar | «Tablero» se ve activo. |
| AC-12-09 | escritorio | Daniela mira el sidebar | el activo lleva un indicador morado y al pie dice «Daniela Cruz · Administrador». |
| AC-12-10 | cualquier ancho | se mira la marca | el logo tiene su zona de protección. |
