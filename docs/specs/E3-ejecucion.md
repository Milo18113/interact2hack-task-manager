# Spec E3 · Ejecución de tareas

**Prioridad:** Must · **Versión:** 1.0 · **Fecha:** 30 de noviembre de 2026
**Sub-reglas:** R8, R9, R10, R11.1–R11.4, R12.1–R12.3, R13.1, R13.2, R15.1, R15.2, R16.1, R16.3, R18.1–R18.4
**Pantallas y textos:** spec 01 §4.1–4.3 · **Datos:** spec 00 §2 (domain), §4 (`guardar_avance`, `confirmar_tarea`)
**Componentes:** Franja de tarea, Insignia de estado, Ítem de checklist, Detalle de tarea y confirmación, Campo de formulario, Aviso, Estados de pantalla (DESIGN.md)

## Alcance

El estudiante ve sus tareas agrupadas por estado, entra al detalle, marca los pasos del checklist compartido, escribe observaciones, guarda su avance y confirma la ejecución. El estado y la marca «próxima a vencer» se calculan solos con la hora actual.

## Historias

- **H-E3-1.** Como estudiante, quiero ver mis tareas con su lugar y su hora, ordenadas por lo más urgente, para saber a dónde ir sin preguntarle a nadie.
- **H-E3-2.** Como estudiante, quiero marcar los pasos a medida que los hago y guardar, para que mis compañeros de la tarea vean el avance.
- **H-E3-3.** Como estudiante, quiero confirmar la ejecución cuando todos los pasos están hechos, para que el administrador sepa que la tarea se cumplió.

## Criterios de aceptación

### Lista «Mis tareas»

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-E3-01 | Ana Torres es responsable de 4 tareas y no de una quinta; una de las suyas está archivada | abre «Mis tareas» | ve solo sus 3 tareas no archivadas. Abrir por URL la quinta o la archivada muestra «No encontramos esta página». | R18.1, R17.2 |
| AC-E3-02 | tareas suyas Vencida, En ejecución, Pendiente y Completada | abre la lista | los grupos aparecen como «Vencidas», «En ejecución», «Pendientes», «Completadas», en ese orden, cada uno con su conteo. | R18.2, R18.3, R19.3, D-05 |
| AC-E3-03 | dos tareas Pendientes que vencen hoy a las 10:00 y mañana a las 07:30, y dos Vencidas que vencieron a las 08:30 y a las 07:00 | abre la lista | en Pendientes va primero la de las 10:00; en Vencidas, la de las 08:30. | R18.3, R20, D-05 |
| AC-E3-04 | una tarea compartida con Luis Mena | se ve su franja | la meta lista «Ana Torres, Luis Mena». | R18.4 |
| AC-E3-05 | tareas que vencen hoy, mañana, en 3 días y una vencida | se ve la lista | las franjas dicen «Hoy», «Mañana», «En 3 días» y «Venció», con la hora a la derecha. | D-19 |
| AC-E3-06 | una tarea En ejecución que vence en 25 min y otra Pendiente que vence en 45 min | se ve la lista | solo la primera muestra «Próxima:» «25 min». | R16.1, R16.3, D-06 |
| AC-E3-07 | una tarea Pendiente que vence en exactamente 30 min | se ve la lista | muestra «Próxima: 30 min». A los 31 min no la muestra. | R16.1 |
| AC-E3-08 | una tarea Pendiente a 1 min de vencer | pasa el minuto con la lista abierta | sin recargar, la franja pasa al grupo Vencidas, con «Venció» y sin la marca «Próxima» (la vista recalcula al menos cada 30 s). | R9, R16.1 |
| AC-E3-09 | una tarea Completada | se ve su franja | la meta dice «Confirmó {nombre} · {hh:mm}», no lleva marca «Próxima» aunque su hora esté cerca, y se ve apagada (DESIGN.md §7.4). | R11.4, R16.1 |
| AC-E3-10 | un estudiante sin tareas | abre la lista | ve el texto de vacío de la spec 01 §4.1. | R18.1 |
| AC-E3-11 | la lista en el navegador | se recorre con Tab y se pulsa Enter sobre una franja | cada franja es un `<a href>` con el título como nombre accesible y abre el detalle. | D-13 |

### Detalle, pasos y observaciones

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-E3-12 | una tarea Pendiente de 5 pasos | Ana marca los pasos 1 y 2 y toca «Guardar avance» | ve «Avance guardado · 2 de 5 pasos»; la tarea pasa a **En ejecución**. | R12.1, R9 |
| AC-E3-13 | la misma tarea | Ana marca un paso y sale **sin** guardar | el paso no queda marcado y la tarea sigue Pendiente («marcado y guardado», R9). | R9, R12.1 |
| AC-E3-14 | Ana guardó los pasos 1 y 2 de una tarea compartida | Luis abre la tarea | ve los pasos 1 y 2 marcados. | R10 |
| AC-E3-15 | Ana y Luis abrieron la misma tarea con 0 pasos marcados | Ana marca y guarda el paso 1; después Luis marca y guarda el paso 3 sin recargar | quedan marcados el 1 y el 3: el guardado de Luis no desmarca el de Ana. | R10 |
| AC-E3-16 | una tarea con observaciones vacías | Ana escribe «Faltan 20 manillas» y guarda | Luis ve el mismo texto en el mismo campo. | R13.2 |
| AC-E3-17 | una tarea con todos los pasos marcados y observaciones vacías | se confirma | se confirma sin pedir observaciones. | R13.1 |
| AC-E3-18 | un administrador en el detalle | intenta marcar un paso o llama a `guardar_avance` | en la UI las casillas están deshabilitadas; la RPC responde `no_autorizado`. | R12.3 |
| AC-E3-19 | un estudiante que no es responsable | llama a `guardar_avance` o `confirmar_tarea` sobre esa tarea | la base responde `no_autorizado`. | R12.3, R11.2 |
| AC-E3-20 | un error de red al guardar | toca «Guardar avance» | ve el Aviso rojo «No se pudo guardar tu avance» con «Reintentar», y sus pasos marcados siguen en pantalla. | DESIGN.md §7.15 |

### Confirmación

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-E3-21 | una tarea con 3 de 5 pasos marcados | Ana está en el detalle | no hay forma de confirmar: la ayuda dice «Con los 5 pasos marcados podrás confirmar la ejecución.». Si existe un botón «Confirmar ejecución» deshabilitado, tiene `aria-describedby` hacia «Faltan 2 pasos por marcar». | R11.1, D-14 |
| AC-E3-22 | una tarea de Ana y Luis con 4 de 5 pasos guardados | Ana marca el 5.º y toca «Guardar avance» | se guarda y aparece el diálogo «¿Confirmar la ejecución?» con «Se marcará como completada para Ana Torres y Luis Mena. Quedará registrada a tu nombre.» | R12.2, D-15 |
| AC-E3-23 | el diálogo abierto | Ana toca «Confirmar ejecución» | ve «Completaste «{titulo}» · {hh:mm}»; la tarea queda **Completada** para Ana y para Luis, con «Confirmó Ana Torres · {hh:mm}». | R11.2–R11.4, D-15 |
| AC-E3-24 | el diálogo abierto | Ana toca «Aún no» o pulsa Esc | el diálogo se cierra; el avance queda guardado con 5 de 5 y la tarea sigue En ejecución. | R12.1, R12.2 |
| AC-E3-25 | una llamada directa a `confirmar_tarea` con un paso sin marcar | se ejecuta | la base responde `pasos_incompletos` y la tarea no cambia. | R11.1 |
| AC-E3-26 | Luis desmarcó y guardó un paso mientras Ana tenía el diálogo abierto | Ana confirma | la base responde `pasos_incompletos`; Ana ve «Falta 1 paso por marcar. Alguien pudo desmarcarlo; revisa la lista.» y el checklist se recarga. | R11.1, R10 |
| AC-E3-27 | Luis confirmó la tarea mientras Ana la tenía abierta | Ana confirma | la base responde `ya_confirmada`; Ana ve «Luis Mena ya confirmó esta tarea a las {hh:mm}.» | R11.3 |
| AC-E3-28 | una tarea Completada | Ana la abre | el checklist y las observaciones están en solo lectura y la barra dice «Confirmó {nombre} el {fecha} a las {hh:mm}.» | R11.3, R11.4 |
| AC-E3-29 | una tarea **Vencida** con 2 de 3 pasos | Ana marca el 3.º, guarda y confirma | la tarea pasa a **Completada** y sale del grupo Vencidas. La barra decía «Venció a las {hh:mm}. Todavía puedes completarla.» | R15.1, R15.2 |
| AC-E3-30 | una tarea Vencida | se ve en la lista | sigue visible, en el primer grupo. | R15.1 |

## Casos borde

- **Justo al vencer:** a la hora exacta de vencimiento (`now = dueAt`) la tarea ya es Vencida y no lleva «Próxima» (spec 00 §2).
- **Desmarcar:** un responsable puede desmarcar y guardar pasos de una tarea no completada; si queda en 0 pasos marcados, vuelve a Pendiente (R9).
- **Confirmar fuera de hora:** confirmar una Vencida no la marca «con retraso» en esta versión (S-07 sigue abierto con el cliente).
- **Hora del dispositivo desajustada:** el estado se calcula con la hora del dispositivo; la RPC usa la hora del servidor solo para registrar `confirmada_en` y generar avisos.
