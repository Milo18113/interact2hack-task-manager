# Spec E2 · Gestión de tareas

**Prioridad:** Must · **Versión:** 1.0 · **Fecha:** 30 de noviembre de 2026
**Sub-reglas:** R6.1–R6.5, R7.1–R7.3, R14.1–R14.4, R17.1–R17.3, R19.4
**Pantallas y textos:** spec 01 §5.2–5.3 · **Datos:** spec 00 §3.1 (`tareas`, `pasos`, `responsables`), §4 (`guardar_tarea`, `archivar_tarea`)
**Componentes:** Campo de formulario, Editor de pasos del checklist, Selector de responsables, Botón, diálogo de §7.6 (DESIGN.md)

## Alcance

El administrador crea una tarea con título, fecha y hora de vencimiento, lugar, checklist y responsables (cero o más estudiantes activos); la edita, la reagenda y la archiva. Ve el detalle de cualquier tarea no archivada en solo lectura.

**Fuera:** categorías (R6.4), restaurar archivadas (R17.3), borrar para siempre (R17.1), historial de cambios (E6, Could).

## Historias

- **H-E2-1.** Como administrador, quiero crear una tarea con sus pasos, lugar y vencimiento, para que el staff sepa qué hacer, dónde y hasta cuándo.
- **H-E2-2.** Como administrador, quiero asignar una tarea a uno o varios estudiantes, o dejarla sin asignar, para repartir el trabajo cuando ya sepa quién está libre.
- **H-E2-3.** Como administrador, quiero reagendar una tarea vencida o completada, para corregir el plazo sin perder lo que ya se hizo.
- **H-E2-4.** Como administrador, quiero archivar una tarea, para sacarla del tablero sin perder su información.

## Criterios de aceptación

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-E2-01 | un administrador en «Crear tarea» | guarda título, fecha y hora, lugar, 3 pasos y 2 responsables | la tarea aparece en el tablero en el grupo **Pendientes** con «(0 de 3)» y sus dos responsables. | R6.1, R7.2, R9 |
| AC-E2-02 | el formulario de tarea | se guarda sin título, sin fecha o sin lugar | aparece el error bajo cada campo vacío y no se crea la tarea. | R6.2 |
| AC-E2-03 | el formulario con un solo paso | se intenta quitarlo | «Quitar» está deshabilitado con el motivo «La tarea necesita al menos un paso». | R6.2, D-22 |
| AC-E2-04 | una llamada directa a `guardar_tarea` con `pasos = []` | se ejecuta | la base responde `sin_pasos` y no crea la tarea. La UI muestra «Agrega al menos un paso.» | R6.2, D-22 |
| AC-E2-05 | el formulario con un paso escrito solo con espacios | se guarda | aparece «Escribe el paso {n} o quítalo.» y no se guarda. | R6.2 |
| AC-E2-06 | el formulario sin responsables | se guarda | la tarea se crea en el grupo **No asignadas**; la ayuda del Selector lo anticipa. | R6.3, R9 |
| AC-E2-07 | datos de prueba con un administrador y un estudiante dado de baja | se abre el Selector de responsables | ninguno de los dos aparece. | R7.1, R24.1, D-23 |
| AC-E2-08 | una llamada directa a `guardar_tarea` con el `id` de un administrador como responsable | se ejecuta | la base la rechaza (trigger de `responsables`). | R7.1 |
| AC-E2-09 | un estudiante con sesión | llama a `guardar_tarea` o `archivar_tarea` | la base responde `no_autorizado`. | R6.5, R7.3 |
| AC-E2-10 | una tarea Pendiente con Ana Torres | el administrador agrega a Luis Mena y guarda | Luis la ve en «Mis tareas» y recibe el aviso «Nueva tarea para ti». | R7.2, R7.3, R23.1 |
| AC-E2-11 | una tarea con Ana Torres y Luis Mena | el administrador quita a Luis y guarda | Luis deja de verla y recibe «Ya no es tuya · Te retiraron de «{titulo}»»; Ana no recibe nada. | R7.3, R18.1, R25.3 |
| AC-E2-12 | una tarea en ejecución con responsables | el administrador cambia su hora o su lugar | cada responsable recibe el aviso «Cambió la hora» / «Cambió el lugar» con el dato nuevo. Cambiar solo el título no genera aviso. | R25.2 |
| AC-E2-13 | una tarea **Vencida** con 1 de 3 pasos marcados | el administrador la reagenda para dentro de 2 horas | pasa a **En ejecución** con «(1 de 3)»; la ayuda del formulario lo anticipaba. | R14.1, R14.2, R14.4 |
| AC-E2-14 | una tarea **Vencida** sin pasos marcados y sin responsables | se reagenda para mañana | pasa a **No asignada**. | R14.4, R9 |
| AC-E2-15 | una tarea **Completada** confirmada por Sofía Ruiz | el administrador la reagenda | sigue **Completada**, conserva «Confirmó Sofía Ruiz…» y sus pasos marcados; el Editor de pasos queda bloqueado con su motivo. | R14.1–R14.3 |
| AC-E2-16 | una tarea cualquiera en su detalle | el administrador toca «Archivar» y confirma | vuelve al tablero con «Archivaste «{titulo}».»; la tarea ya no está en el tablero ni en la lista de sus responsables, y sigue en la base con `archivada_en`. | R17.1, R17.2 |
| AC-E2-17 | una tarea archivada | se abre `/tareas/{id}` (administrador o estudiante) | aparece «No encontramos esta página». No hay ninguna pantalla para ver o restaurar archivadas. | R17.2, R17.3 |
| AC-E2-18 | una tarea con responsables | se archiva | cada responsable recibe «Ya no es tuya · Se archivó «{titulo}». Ya no aparece en tu lista.» | R25.4 |
| AC-E2-19 | un administrador en el tablero | abre cualquier tarea | ve el detalle con checklist, observaciones y quién confirmó, **sin** poder marcar pasos ni escribir observaciones. | R19.4, R12.3 |
| AC-E2-20 | el formulario | se busca un campo de categoría | no existe. | R6.4 |
| AC-E2-21 | un administrador elige una fecha y hora que ya pasaron | guarda | se crea y aparece en **Vencidas**; bajo el campo se le avisó antes de guardar. | R9, R15.1 |

## Casos borde

- Quitar a todos los responsables de una tarea En ejecución → pasa a **No asignada** aunque tenga pasos marcados (R9: No asignada va antes que En ejecución).
- Agregar un responsable a una tarea **Completada**: se permite; la ve como Completada. No recibe aviso de asignación `[DECISIÓN DE SPEC]`: no hay nada que hacer.
- Editar el texto de un paso ya marcado en una tarea no completada: el paso sigue marcado.
- Quitar un paso no marcado de una tarea con todos los demás marcados: la tarea queda con todos los pasos marcados, lista para confirmar; **no** se confirma sola (R11.2: la confirma un responsable).
