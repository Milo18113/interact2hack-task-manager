# E3 · Ejecución de tareas

**Épica del PRD:** E3 · **Prioridad:** Must · **Spec:** [04-ejecucion-de-tareas](../specs/04-ejecucion-de-tareas.md) · cambio del demo en [08-guardar-y-confirmar](../specs/08-guardar-y-confirmar.md)
**Reglas:** R8–R13.2, R15.1, R15.2, R16.1, R16.3, R18.1–R18.4

El estudiante ve sus tareas, entra al detalle, marca los pasos del checklist compartido, escribe observaciones, guarda su avance y confirma la ejecución.

## H-E3-1 · Ver mis tareas ordenadas por urgencia

> Como estudiante, quiero ver mis tareas con su lugar y su hora, ordenadas por lo más urgente, para saber a dónde ir sin preguntarle a nadie.

**Prioridad:** Must · **Estado:** Hecha (memoria) · RLS por verificar · **Responsable:** Milo (front), Juanda (RLS)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-E3-01 | Ana es responsable de 4 tareas, una archivada | abre «Mis tareas» | ve solo sus 3 tareas no archivadas. |
| AC-E3-02 | tareas suyas Vencida, En ejecución, Pendiente y Completada | abre la lista | los grupos van en ese orden, cada uno con su conteo. |
| AC-E3-06 | una tarea a 25 min y otra a 45 min | se ve la lista | solo la primera muestra «Próxima: 25 min». |

Más criterios: AC-E3-03 a 05 y 07 a 11 en la spec 04.

## H-E3-2 · Marcar pasos y guardar el avance

> Como estudiante, quiero marcar los pasos a medida que los hago y guardar, para que mis compañeros de la tarea vean el avance.

**Prioridad:** Must · **Estado:** Hecha (memoria) · Concurrencia por verificar en Supabase · **Responsable:** Milo (front), Juanda (`guardar_avance`)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-E3-12 | una tarea Pendiente de 5 pasos | Ana marca 2 y guarda | ve «Avance guardado · 2 de 5 pasos» y la tarea pasa a En ejecución. |
| AC-E3-14 | Ana guardó los pasos 1 y 2 de una tarea compartida | Luis abre la tarea | ve los pasos 1 y 2 marcados. |
| AC-E3-15 | Ana y Luis abrieron la misma tarea | Ana guarda el paso 1 y luego Luis el 3 sin recargar | quedan marcados el 1 y el 3. |

Más criterios: AC-E3-13 y 16 a 20 en la spec 04.

## H-E3-3 · Confirmar la ejecución

> Como estudiante, quiero confirmar la ejecución cuando todos los pasos están hechos, para que el administrador sepa que la tarea se cumplió.

**Prioridad:** Must · **Estado:** Hecha (memoria) · el comportamiento de los botones actualizado por la spec 08 · **Responsable:** Milo (front), Juanda (`confirmar_tarea`)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-E3-22 | una tarea de Ana y Luis con 4 de 5 pasos | Ana marca el 5.º y guarda | aparece «¿Confirmar la ejecución?» con los nombres de los responsables. |
| AC-E3-23 | el diálogo abierto | Ana confirma | la tarea queda Completada para los dos, con «Confirmó Ana Torres · {hh:mm}». |
| AC-E3-25 | una llamada directa a `confirmar_tarea` con un paso sin marcar | se ejecuta | la base responde `pasos_incompletos`. |
| AC-E3-29 | una tarea Vencida con 2 de 3 pasos | Ana marca el 3.º, guarda y confirma | pasa a Completada. |

Más criterios: AC-E3-21, 24, 26 a 28 y 30 en la spec 04.
