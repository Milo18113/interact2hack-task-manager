# PRD · Organización del staff del Interact2Hack

**Versión:** 1.3 · **Fecha:** 14 de diciembre de 2026 (la 1.3 incorpora los cambios que el cliente pidió en el demo del 2 de diciembre: un solo botón en el detalle (R12.4, R12.5), descripción de la tarea (R6.6, R6.7, R25.6), lista de lugares del evento (R28), y una recuperación de contraseña que no revela qué correos tienen cuenta (R5.3); marca como validados de forma implícita los supuestos que el cliente vio sin objetar; la 1.2, del 1 de diciembre, reemplaza el resumen de novedades por avisos de cambios (R25) y la señal de urgencia (R27); la 1.1, del 30 de noviembre, separa cada regla en sub-reglas de una sola decisión, por el feedback del Avance 2; la 1.0 es del 25 de noviembre) · **Equipo:** Juan Burgos Landazuri y Emilio Puga
**Fuentes:** descripción del proyecto final (`docs/fuentes/descripcion-proyecto.md`), respuestas del cliente del 11 de noviembre y aclaraciones del profesor (A-xx) (`docs/cliente/preguntas.md`), y el demo al cliente del 2 de diciembre (`docs/cliente/demo-2-dic.md`).

Este documento describe **qué** debe hacer la herramienta y **qué no**. No describe cómo se construye: las tecnologías, los datos y las pantallas se deciden en las specs, y cómo se ve se define en `DESIGN.md`.

## 1. Problema y contexto

Durante el evento Interact2Hack 2027, el staff tiene que saber qué hacer, dónde y hasta cuándo. Los administradores, por su parte, tienen que saber en cualquier momento qué tareas ya se cumplieron, cuáles están en curso y cuáles se atrasaron.

La herramienta convierte cada tarea en un checklist paso a paso, con fecha y hora de vencimiento, lugar y uno o varios responsables. Una tarea queda ejecutada cuando todos sus pasos están marcados y un responsable confirma su ejecución.

Los administradores crean y asignan las tareas y siguen su cumplimiento en el tablero, desde una computadora. Los estudiantes del staff consultan sus tareas y las completan desde el celular, donde estén en ese momento `[SUPUESTO S-18]`.


## 2. Usuarios y perfiles

Hay dos perfiles: **administrador** y **estudiante (staff)**. Cada usuario tiene un solo perfil (R1). No hay usuario master: los administradores vienen creados de antemano (R2).

| Perfil | Puede | No puede |
| --- | --- | --- |
| **Administrador** | Crear, ver, editar y eliminar estudiantes. Crear, ver, editar, archivar y asignar tareas. Ver el detalle de cualquier tarea, con su checklist y sus observaciones. Ver el tablero de cumplimiento. Cambiar su propia contraseña. | Crear, editar ni eliminar administradores `[SUPUESTO S-01]`. Ser responsable de una tarea, marcar pasos o confirmar una tarea. |
| **Estudiante (staff)** | Ver la lista de sus tareas, pendientes y completadas. Entrar al detalle de una tarea suya. Marcar los pasos del checklist, escribir observaciones, guardar su avance y confirmar la ejecución. Ver sus avisos, el historial de sus avisos y la señal de urgencia. Cambiar su propia contraseña. | Ver tareas en las que no es responsable. Ver el tablero. Crear, editar, asignar ni archivar tareas. Gestionar usuarios. Editar su nombre, correo o teléfono `[SUPUESTO S-17]`. |

Todos entran con su correo y su contraseña. No hay registro: los administradores vienen creados de antemano y a los estudiantes los crea un administrador (R2, R3).

## 3. Objetivos y éxito

| Objetivo | Cómo sabrá el cliente que se cumplió |
| --- | --- |
| Que cada miembro del staff sepa qué hacer, dónde y hasta cuándo | Un estudiante abre la herramienta y ve sus tareas con el lugar y la fecha y hora de vencimiento, sin preguntarle a nadie. |
| Que los administradores conozcan el estado de todas las tareas sin preguntar | En el tablero ven primero lo vencido y lo que está en ejecución, con los responsables, el lugar y el vencimiento de cada tarea. |
| Que una tarea solo cuente como hecha si se hizo completa | Ninguna tarea aparece como completada con pasos sin marcar (R11). |
| Que las tareas se cumplan a tiempo | Al cerrar el evento, el tablero muestra cuántas tareas se completaron y cuántas siguen vencidas. El cliente no definió una meta numérica (ver puntos abiertos). |

## 4. Alcance (MoSCoW)

| Prioridad | Funcionalidad |
| --- | --- |
| **Must** | Inicio de sesión con los dos perfiles, con los administradores creados de antemano. Gestión de estudiantes por los administradores. Cambio de contraseña por el propio usuario y recuperación por correo. Crear, editar, archivar y asignar tareas con fecha y hora de vencimiento, lugar, checklist y responsables. Lista de tareas del estudiante, con pendientes y completadas. Detalle de la tarea con el checklist compartido, observaciones, guardar avance y confirmar la ejecución. Estados y vencimiento de las tareas según las reglas R8 a R16. Tablero de cumplimiento para administradores (R19 a R22). Identidad visual del Interact2Hack. |
| **Should** | Avisos dentro de la herramienta: tarea nueva asignada, tarea próxima a vencer y tarea vencida (R23). Avisos de cambios en sus tareas: completada por otro responsable, cambio de hora o lugar, retiro o archivo (R25). Historial de avisos con los no leídos (R26). Señal de urgencia en la lista del estudiante (R27). Cambios pedidos en el demo del 2 de diciembre: un solo botón en el detalle (R12.4, R12.5), descripción de la tarea (R6.6, R6.7), lista de lugares del evento (R28), no editar el título ni los pasos de una tarea En ejecución (R14.6) y reabrir una completada (R14.5). |
| **Could** | Historial de cambios de cada tarea con sus fechas (P-16: «Extra si se puede»). Adjuntar evidencias al completar una tarea (P-18: «buen extra»). |
| **Won't (esta versión)** | Categorías de tareas. Aprobación del administrador para cerrar una tarea. Un checklist por responsable. Notificaciones por correo, mensajería o push. Usuarios con más de un perfil. Usuario master o super administrador. |

Los avisos los pidió el cliente (P-13). Van en Should porque la herramienta cumple su objetivo sin ellos: el estudiante ve sus tareas y sus estados en su lista. Se construyen después del flujo principal.

## 5. No-alcance

- Categorías de tareas («categorías no son relevantes»).
- Aprobación de un administrador para cerrar una tarea (P-08).
- Un checklist por responsable: todos comparten uno (P-07).
- Notificaciones fuera de la herramienta: correo, mensajería o push (P-13). El único correo que envía la herramienta es el de recuperación de contraseña (P-02).
- Borrar tareas para siempre: se archivan (P-17).
- Ver o restaurar tareas archivadas `[SUPUESTO S-10]`.
- Registro de usuarios por su cuenta.
- Usuarios con más de un perfil (P-05).
- Usuario master o super administrador (A-01).
- Uso sin conexión a internet `[SUPUESTO S-18]`.

## 6. Reglas de negocio

Cada regla (R1, R2…) agrupa sub-reglas (R2.1, R2.2…). **Cada sub-regla es una sola decisión**: un permiso, un dato o una validación. Las specs escriben sus criterios DADO / CUANDO / ENTONCES contra las sub-reglas. Citar la regla padre (por ejemplo, R18) equivale a citar todas sus sub-reglas.

| Id | Regla |
| --- | --- |
| **R1** | **Perfiles** |
| R1.1 | Hay dos perfiles: **administrador** y **estudiante (staff)**. |
| R1.2 | Cada usuario tiene **un solo perfil**. |
| **R2** | **Administradores** |
| R2.1 | **No hay usuario master** ni super administrador. |
| R2.2 | Los administradores vienen **creados de antemano**. |
| R2.3 | Desde la herramienta, un administrador no crea, edita ni elimina a otros administradores `[SUPUESTO S-01]`. |
| **R3** | **Alta de estudiantes** |
| R3.1 | No hay registro: nadie crea su propia cuenta. |
| R3.2 | Solo un administrador crea estudiantes. |
| R3.3 | Al crear un estudiante, el administrador le asigna una **contraseña inicial**. |
| **R4** | **Datos de un usuario** |
| R4.1 | Cada usuario tiene **nombre, correo, teléfono** y perfil. |
| R4.2 | Un usuario entra con su **correo y su contraseña**. |
| R4.3 | Dos usuarios no pueden tener el mismo correo `[SUPUESTO S-19]`. |
| R4.4 | Solo un administrador edita el nombre, el correo y el teléfono de un estudiante; el estudiante no edita sus propios datos `[SUPUESTO S-17]`. |
| **R5** | **Contraseña** |
| R5.1 | Cada usuario puede **cambiar su propia contraseña** cuando quiera. |
| R5.2 | Si la olvida, la restablece con un **enlace que recibe en su correo**. |
| R5.3 | Al pedir el enlace, la herramienta responde **lo mismo exista o no el correo**: no revela qué correos tienen una cuenta. |
| R5.4 | Un administrador activo puede asignar una contraseña nueva a un estudiante activo desde su edición. El cambio no envía correo. El administrador comparte la contraseña por un canal privado y el estudiante puede cambiarla desde «Mi cuenta». |
| **R6** | **Datos de una tarea** |
| R6.1 | Una tarea tiene **título, fecha y hora de vencimiento, lugar o aula, checklist** y responsables. |
| R6.2 | Son obligatorios el título, la fecha y hora, el lugar y **al menos un paso** en el checklist `[SUPUESTO S-02]`. |
| R6.3 | Los responsables no son obligatorios: una tarea se puede guardar con **cero** responsables `[SUPUESTO S-02]`. |
| R6.4 | Las tareas **no tienen categorías**. |
| R6.5 | Solo un administrador crea, edita y archiva tareas. |
| R6.6 | Una tarea puede tener una **descripción** opcional que escribe un administrador. |
| R6.7 | La descripción es independiente de las observaciones (R13): los responsables la leen pero no la editan. |
| **R7** | **Responsables** |
| R7.1 | Solo los **estudiantes** pueden ser responsables de una tarea; un administrador nunca lo es. |
| R7.2 | Una tarea puede tener **uno o varios** responsables. |
| R7.3 | Solo un administrador asigna responsables o los retira de una tarea. |
| R8 | Una tarea está en uno de cinco estados: **No asignada**, **Pendiente**, **En ejecución**, **Completada** o **Vencida**. |
| R9 | El estado se decide con la primera condición que se cumpla, en este orden `[SUPUESTO S-03]`: 1) **Completada**: un responsable confirmó su ejecución. 2) **Vencida**: pasó su fecha y hora de vencimiento sin confirmarse. 3) **No asignada**: no tiene responsables. 4) **En ejecución**: tiene al menos un paso marcado y guardado. 5) **Pendiente**: tiene responsables y ningún paso marcado. |
| R10 | Todos los responsables de una tarea trabajan sobre **el mismo checklist**: un paso que marca uno queda marcado para todos. |
| **R11** | **Confirmación de la ejecución** |
| R11.1 | Una tarea solo se puede confirmar con **todos sus pasos marcados**. |
| R11.2 | La confirma **cualquiera de sus responsables**, sin aprobación de un administrador. |
| R11.3 | Al confirmarse, la tarea queda **completada para todos** sus responsables. |
| R11.4 | Se registra **quién la confirmó y cuándo** `[SUPUESTO S-05]`. |
| **R12** | **Guardar el avance** |
| R12.1 | Un responsable puede **guardar** los pasos marcados y las observaciones sin confirmar la tarea. |
| R12.2 | Si guarda con todos los pasos marcados, la herramienta le **pregunta si quiere confirmar** la ejecución `[SUPUESTO S-04]`. |
| R12.3 | Solo los responsables de una tarea marcan sus pasos, escriben sus observaciones y guardan su avance. Un administrador ve el detalle, pero no lo modifica. |
| R12.4 | En el detalle de una tarea, el responsable tiene **una sola acción principal**: guardar, mientras haya pasos sin marcar o cambios sin guardar. |
| R12.5 | Si al guardar con todo marcado responde que todavía no confirma (R12.2), la acción principal pasa a ser **confirmar la ejecución** mientras todos los pasos sigan marcados y no haya cambios sin guardar. |
| **R13** | **Observaciones** |
| R13.1 | Las **observaciones son opcionales** y no impiden confirmar una tarea. |
| R13.2 | Hay **un solo campo** de observaciones por tarea, compartido por sus responsables `[SUPUESTO S-06]`. |
| **R14** | **Reagendar, reabrir y editar en ejecución** |
| R14.1 | Un administrador puede reagendar una tarea **completada o vencida** fijando una nueva fecha y hora de vencimiento. |
| R14.2 | Al reagendar se conservan el avance del checklist y la confirmación registrada (R11.4). |
| R14.3 | Una tarea completada que se reagenda **sigue Completada**. |
| R14.4 | Una tarea vencida que se reagenda **recalcula su estado** según R9 con el nuevo vencimiento. |
| R14.5 | El administrador puede reabrir una tarea completada. Se desmarcan todos los pasos, se archiva la confirmación anterior con quién la reabrió y cuándo, se recalcula el estado por R9 y se avisa a los responsables. |
| R14.6 | En una tarea En ejecución, el administrador puede cambiar el vencimiento, el lugar y los responsables. El título y los pasos se bloquean. Los cambios de asignación conservan el avance. |
| **R15** | **Tareas vencidas** |
| R15.1 | Una tarea **vencida no desaparece**: se muestra con prioridad alta (primera sección, R19.3). |
| R15.2 | Sus responsables **todavía la pueden completar**; al confirmarla pasa a Completada `[SUPUESTO S-07]`. |
| **R16** | **Próxima a vencer** `[SUPUESTO S-09]` |
| R16.1 | Una tarea No asignada, Pendiente o En ejecución está **«próxima a vencer»** cuando faltan **30 minutos o menos** y el plazo aún no ha vencido. Es una marca, no un estado. |
| R16.2 | El tablero muestra la marca en la tarjeta de la tarea. |
| R16.3 | La lista del estudiante muestra la marca en sus tareas, igual que el tablero `[SUPUESTO S-13]`. |
| **R17** | **Archivar** |
| R17.1 | **Eliminar una tarea la archiva**: su información se conserva. |
| R17.2 | Una tarea archivada deja de verse en el tablero y en las listas de los estudiantes. |
| R17.3 | Una tarea archivada no se puede restaurar en esta versión `[SUPUESTO S-10]`. |
| **R18** | **Lista del estudiante** |
| R18.1 | Un estudiante solo ve las tareas **no archivadas en las que es responsable**. |
| R18.2 | Su lista muestra sus tareas pendientes y completadas. |
| R18.3 | La lista separa las tareas por estado, **en el mismo orden que el tablero** (R19.3, R20) `[SUPUESTO S-13]`. |
| R18.4 | En cada tarea suya, el estudiante ve también a los **demás responsables**. |
| **R19** | **Tablero** |
| R19.1 | **Solo los administradores ven el tablero.** |
| R19.2 | El tablero muestra **todas las tareas no archivadas** como tarjetas `[SUPUESTO S-11]`. |
| R19.3 | Las tarjetas se separan por estado en este orden: **Vencidas, En ejecución, Pendientes, No asignadas, Completadas** `[SUPUESTO S-11]`. |
| R19.4 | Un administrador puede abrir el detalle de cualquier tarea no archivada, con su checklist y sus observaciones. |
| R20 | Dentro de cada sección del tablero va primero la tarea cuya fecha y hora de vencimiento está **más cerca del momento actual** `[SUPUESTO S-12]`. |
| R21 | Cada tarjeta del tablero muestra el **estado, título, responsables, lugar y fecha y hora de vencimiento**, la marca «próxima a vencer» cuando aplica y el avance del checklist, por ejemplo «2 de 5 pasos» `[SUPUESTO S-14]`. |
| R22 | Sobre las tarjetas, el tablero muestra un resumen con **cuántas tareas hay en cada estado** `[SUPUESTO S-14]`. |
| **R23** | **Avisos** |
| R23.1 | Un estudiante recibe un aviso cuando se le **asigna una nueva tarea**. |
| R23.2 | Un estudiante recibe un aviso cuando una tarea a su cargo pasa a **«próxima a vencer»** (R16.1) `[SUPUESTO S-15]`. |
| R23.3 | Un estudiante recibe un aviso cuando una tarea a su cargo **vence** `[SUPUESTO S-15]`. |
| R23.4 | Los avisos se muestran **dentro de la aplicación**. |
| R23.5 | Los administradores no reciben avisos `[SUPUESTO S-15]`. |
| **R24** | **Dar de baja a un estudiante** `[SUPUESTO S-16]` |
| R24.1 | Dar de baja a un estudiante **deshabilita su cuenta**: pierde el acceso a la herramienta. |
| R24.2 | El estudiante dado de baja se **retira de la lista de responsables** de todas sus tareas, incluidas las completadas y las archivadas. |
| R24.3 | Las tareas de las que se lo retira recalculan su estado según R9. |
| R24.4 | Se conserva el registro de quién confirmó cada tarea (R11.4). |
| R24.5 | El administrador puede consultar las cuentas dadas de baja en «Estudiantes inactivos». Solo las cuentas activas se ofrecen para asignación. |
| **R25** | **Avisos de cambios en sus tareas** `[SUPUESTO S-20]` |
| R25.1 | Un estudiante recibe un aviso cuando **otro responsable completa** una tarea que comparte con él. |
| R25.2 | Un estudiante recibe un aviso cuando un administrador **cambia la fecha y hora de vencimiento o el lugar** de una tarea a su cargo. |
| R25.3 | Un estudiante recibe un aviso cuando un administrador **lo retira** de una tarea. |
| R25.4 | Un estudiante recibe un aviso cuando una tarea a su cargo **se archiva**. |
| R25.5 | Junto con R23.1 (tarea nueva) y R23.3 (tarea vencida), estos avisos cubren todo lo que cambia en las tareas de un estudiante; no hay un resumen aparte. |
| R25.6 | Cambiar la descripción de una tarea **no genera aviso** `[SUPUESTO S-25]`. |
| **R26** | **Historial de avisos** `[SUPUESTO S-21]` |
| R26.1 | Los avisos de R23 y R25 **se guardan**. |
| R26.2 | El estudiante puede consultar **todos sus avisos del evento**, del más reciente al más antiguo y con su hora. |
| R26.3 | El estudiante ve **cuántos avisos no ha leído**. |
| R26.4 | Al consultar sus avisos, quedan como leídos. |
| **R27** | **Señal de urgencia** `[SUPUESTO S-22]` |
| R27.1 | Solo los estudiantes ven la señal de urgencia; los administradores no. |
| R27.2 | La señal cuenta tres cosas de las tareas del estudiante: las **vencidas** sin confirmar (R9), las **próximas a vencer** (R16.1) y las **nuevas**, que son aquellas cuyo aviso de asignación (R23.1) todavía no ha leído (R26.4). |
| R27.3 | La señal aparece en la lista de tareas del estudiante **solo si al menos una** de las tres cuentas es mayor que cero. |
| R27.4 | La señal lleva un **mensaje corto de ánimo** que cambia según la urgencia (cuántas vencidas, próximas a vencer y nuevas hay). |
| R27.5 | Al tocar la señal se **abren los avisos** del estudiante (R26.2), que quedan como leídos (R26.4). |
| R27.6 | Las vencidas y las próximas a vencer se cuentan por el estado de la tarea, no por sus avisos: leer los avisos no las quita de la señal. Dejan de contar cuando la tarea se completa o deja de estar a su cargo; una próxima a vencer que vence pasa a contar como vencida. |
| R27.7 | Cada tarea cuenta **una sola vez**, en su tipo más urgente: vencida, luego próxima a vencer, luego nueva. |
| **R28** | **Lugares del evento** |
| R28.1 | El lugar de una tarea se elige de la **lista de lugares del evento** o se escribe uno nuevo. |
| R28.2 | La lista empieza con **Salón Azul, Patio interno Da Vinci, Casa Blanca, Teatro Shakespeare y Teatro Calderón**. |
| R28.3 | Solo un administrador agrega o quita lugares de la lista. |
| R28.4 | Dos lugares de la lista no pueden llamarse igual, sin distinguir mayúsculas. |
| R28.5 | Quitar un lugar de la lista no cambia las tareas que ya lo usan: conservan el nombre con que se guardaron `[SUPUESTO S-23]`. |
| R28.6 | Un lugar escrito a mano en una tarea vale solo para esa tarea; no se agrega a la lista `[SUPUESTO S-24]`. |

## 7. Épicas

| Id | Épica | Descripción | Prioridad |
| --- | --- | --- | --- |
| E1 | Acceso y usuarios | Inicio de sesión con correo y contraseña, sin registro. Los administradores vienen creados de antemano y gestionan a los estudiantes; cada usuario puede cambiar y recuperar su contraseña, sin que la recuperación revele qué correos tienen cuenta (R1 a R5, R24). | Must |
| E2 | Gestión de tareas | El administrador crea, edita, asigna y archiva tareas con su fecha y hora de vencimiento, lugar de la lista del evento, descripción, checklist y responsables; no edita el título ni los pasos de una tarea En ejecución y puede reabrir una completada (R6, R7, R14, R17, R28). | Must |
| E3 | Ejecución de tareas | El estudiante ve sus tareas, entra al detalle, marca los pasos del checklist compartido, escribe observaciones, guarda su avance y confirma la ejecución. Los estados y el vencimiento se actualizan solos (R8 a R16, R18). | Must |
| E4 | Tablero de cumplimiento | Los administradores ven todas las tareas separadas por estado, con lo vencido primero, y un resumen de cuántas hay en cada estado (R19 a R22). | Must |
| E5 | Avisos | El staff recibe avisos dentro de la aplicación por nuevas asignaciones, tareas próximas a vencer y tareas vencidas; también recibe avisos cuando otro responsable completa una tarea compartida, cuando cambian la hora o el lugar, y cuando lo retiran o se archiva una tarea; puede consultar el historial de sus avisos, y una señal de urgencia le muestra cuántas tareas tiene vencidas, próximas a vencer y nuevas (R23, R25, R26, R27). | Should |
| E6 | Historial y evidencias | Registro de los cambios de cada tarea con sus fechas, y adjuntos como evidencia al completarla (P-16, P-18). | Could |

## 8. Supuestos y puntos abiertos

| Id | Supuesto | Por qué lo decidimos así | Pregunta para el cliente | Estado |
| --- | --- | --- | --- | --- |
| S-01 | Un administrador no crea, edita ni elimina a otros administradores desde la herramienta (R2). | A-01 elimina el usuario master que pedía P-02 y dice que los administradores vienen creados de antemano, pero no si un administrador puede gestionar a otros. Lo limitamos para que ningún administrador pueda dejar al sistema sin administradores. | ¿Un administrador puede crear, editar o eliminar a otros administradores desde la herramienta, o esa lista es fija? | `[SUPUESTO]` · sin validar: preguntar al cliente |
| S-02 | Título, fecha y hora, lugar y al menos un paso son obligatorios; los responsables no (R6). | Una tarea sin pasos no se puede completar (P-06), y existe el estado «No asignado» (P-15), así que se puede crear sin responsables. | ¿Hay algún dato de la tarea que pueda quedar vacío? | Validado de forma implícita en el demo del 2 dic (el cliente lo vio y no lo objetó); falta confirmarlo por escrito |
| S-03 | El orden de condiciones que decide el estado (R9). | El cliente nombró los cinco estados (P-15) pero no cuándo se pasa de uno a otro. | ¿Una tarea pasa a «En ejecución» cuando se marca el primer paso, o cuando el estudiante indica que empezó? | Validado de forma implícita en el demo del 2 dic (el cliente lo vio y no lo objetó); falta confirmarlo por escrito |
| S-04 | Guardar con todos los pasos marcados pregunta si se confirma la ejecución (R12). | La descripción tiene un solo botón de guardar. La pregunta permite elegir cuándo confirmar la ejecución. | ¿Guardar con todo marcado debe completar la tarea, o completar es una acción aparte? | Validado en el demo del 2 dic: el cliente lo mantuvo y lo amplió con un solo botón (R12.4, R12.5) |
| S-05 | Se registra quién confirmó la tarea y cuándo (R11). | Con un checklist compartido (P-07), el administrador necesita saber quién la cerró. El historial completo de cambios es un extra (P-16). | ¿Necesitan ver quién completó cada tarea? | Validado de forma implícita en el demo del 2 dic (el cliente lo vio y no lo objetó); falta confirmarlo por escrito |
| S-06 | Un solo campo de observaciones por tarea, compartido (R13). | El checklist es uno solo para todos (P-07); seguimos la misma lógica. | ¿Cada responsable escribe sus propias observaciones o son unas solas para la tarea? | Validado de forma implícita en el demo del 2 dic (el cliente lo vio y no lo objetó); falta confirmarlo por escrito |
| S-07 | Una tarea vencida se puede seguir completando (R15). | El cliente dijo que «no desaparece» (P-14), pero no si se puede completar. Bloquearla impediría terminar trabajo atrasado. | ¿Una tarea vencida se puede completar? ¿Debe quedar marcada como completada con retraso? | Validado de forma implícita en el demo del 2 dic (el cliente lo vio y no lo objetó); falta confirmarlo por escrito |
| S-08 | Un administrador puede reagendar una tarea completada o vencida con una nueva fecha y hora; se conservan el avance y la confirmación (R14.1–R14.4). | El cliente no dijo qué pasa con una tarea completada por error o vencida. Reagendar permite corregir el plazo sin borrar lo que el estudiante confirmó (S-05). | El equipo confirmó la reapertura explícita de tareas completadas (R14.5). | Aclarado en la spec 11 |
| S-09 | «Próxima a vencer» = faltan 30 minutos o menos (R16). | La descripción habla de «tareas próximas a vencer» sin una cifra. El equipo fijó 30 minutos para que la marca señale solo lo inminente durante el evento. | ¿Con cuánta anticipación una tarea debe considerarse próxima a vencer? | Validado de forma implícita en el demo del 2 dic (el cliente lo vio y no lo objetó); falta confirmarlo por escrito |
| S-10 | Las tareas archivadas no las ve nadie y no se restauran (R17). | El cliente dijo «Que se archive nomas, no sea visible» (P-17), sin decir si alguien las consulta después. | ¿Un administrador necesita ver o recuperar las tareas archivadas? | `[SUPUESTO]` · sin validar: preguntar al cliente |
| S-11 | El tablero muestra todas las tareas no archivadas, y las Pendientes van después de En ejecución (R19). | El cliente dijo «las n tareas» y el orden «vencidas, … en ejecución, sin asignar, completadas» (P-04), sin mencionar las pendientes ni el valor de «n». | ¿El tablero muestra todas las tareas o un número fijo? ¿Dónde van las pendientes? | Validado de forma implícita en el demo del 2 dic (el cliente lo vio y no lo objetó); falta confirmarlo por escrito |
| S-12 | Dentro de cada sección va primero lo más cercano al momento actual (R20). | El cliente dijo «más reciente a antiguo» (P-04, clave). Para una vencida, la más reciente es la que venció hace menos; para una futura, la que vence antes. | ¿Las tareas que vencen antes van primero? | Validado de forma implícita en el demo del 2 dic (el cliente lo vio y no lo objetó); falta confirmarlo por escrito |
| S-13 | La lista del estudiante usa las mismas secciones y el mismo orden que el tablero (R18). | El cliente solo describió el orden del tablero. Usar el mismo evita dos lógicas distintas. | ¿La lista del estudiante debe ordenarse igual que el tablero? | Validado de forma implícita en el demo del 2 dic (el cliente lo vio y no lo objetó); falta confirmarlo por escrito |
| S-14 | El tablero muestra el avance del checklist en cada tarjeta y un resumen con la cantidad de tareas por estado (R21, R22). | La descripción dice que el tablero «es un resumen general del estado de las tareas», pero el cliente no dijo qué cifras lleva (P-09). | ¿Qué cifras quieren ver en el resumen del tablero? | Validado de forma implícita en el demo del 2 dic (el cliente lo vio y no lo objetó); falta confirmarlo por escrito |
| S-15 | Los avisos son para los responsables: tarea asignada, próxima a vencer y vencida. Los administradores no reciben avisos (R23). | El cliente dijo «para vencimiento o nuevas tareas» (P-13), sin decir para quién ni en qué momento del vencimiento. | ¿Los administradores también deben recibir avisos? ¿El aviso de vencimiento es antes, al vencer o ambos? | Validado de forma implícita en el demo del 2 dic (el cliente lo vio y no lo objetó); falta confirmarlo por escrito |
| S-16 | Dar de baja a un estudiante deshabilita su cuenta y lo retira de todas sus tareas, incluidas las completadas y archivadas; se conserva quién confirmó cada una (R24). | La descripción permite eliminar usuarios, pero no dice qué pasa con sus tareas. Deshabilitar en vez de borrar conserva el registro de confirmación (R11). | Al eliminar un estudiante, ¿se lo quita de sus tareas, se bloquea la eliminación o se reasignan sus tareas? | `[SUPUESTO]` · sin validar: preguntar al cliente |
| S-17 | El estudiante no edita su nombre, correo ni teléfono; solo su contraseña (sección 2). | El cliente solo habló de que el usuario cambie su contraseña (P-10). | ¿El estudiante puede editar sus propios datos? | `[SUPUESTO]` · sin validar: preguntar al cliente |
| S-18 | Los administradores usan una computadora y los estudiantes el celular, con conexión a internet durante el evento (sección 1). | Así lo plantean las instrucciones del Avance 2; el cliente no habló del contexto de uso ni de la conectividad. | ¿Habrá internet estable para el staff en todo el campus? ¿Los administradores también la usarán desde el celular? | Validado de forma implícita en el demo del 2 dic (el cliente lo vio y no lo objetó); falta confirmarlo por escrito |
| S-19 | Dos usuarios no pueden tener el mismo correo (R4). | El correo es el dato con el que se entra y al que llega la recuperación de contraseña (P-02); si se repite, no se sabría a qué cuenta entrar. Ninguna fuente lo exige. | ¿Debe ser obligatorio que no se repita el correo entre usuarios? | `[SUPUESTO]` · sin validar: preguntar al cliente |
| S-20 | Además de los avisos de R23, el estudiante recibe avisos cuando otro responsable completa una tarea compartida, cuando cambian la hora o el lugar de una tarea suya, y cuando lo retiran o se archiva una tarea (R25). | El cliente pidió avisos «para vencimiento o nuevas tareas» (P-13). Un cambio de hora o de lugar sin aviso puede hacer que el estudiante llegue tarde o al aula equivocada. En la versión 1.1 esto era un resumen de novedades aparte; se reemplazó por avisos porque duplicaba el historial de avisos (R26) con otra lógica de conteo. Exige registrar quién confirmó (S-05) y cuándo se editó, retiró o archivó cada tarea. | ¿Qué cambios en sus tareas debe saber el estudiante? | Validado de forma implícita en el demo del 2 dic (el cliente lo vio y no lo objetó); falta confirmarlo por escrito |
| S-21 | Los avisos de R23 y R25 se guardan y el estudiante puede consultarlos todos, con el número de no leídos (R26). | El cliente pidió avisos dentro de la aplicación (P-13), pero no si se pueden volver a ver. Sin historial, un aviso que no se leyó a tiempo se pierde. El evento dura tres días, así que no hace falta limitarlo. | ¿El estudiante necesita consultar los avisos anteriores? | Validado de forma implícita en el demo del 2 dic (el cliente lo vio y no lo objetó); falta confirmarlo por escrito |
| S-22 | La lista del estudiante muestra una señal de urgencia con cuántas tareas tiene vencidas, próximas a vencer y nuevas sin leer, con un mensaje corto de ánimo; al tocarla abre sus avisos (R27). | La lista ordena por estado (R18.3), pero un estudiante que abre la herramienta necesita ver de un vistazo si algo exige atención ya. Contar en vez de destacar una sola tarea respeta el orden del PRD. Las nuevas se cuentan por aviso sin leer para que informen sin molestar: desaparecen en cuanto el estudiante revisa sus avisos. | ¿Le sirve al staff un resumen de lo urgente al abrir la herramienta? | Validado de forma implícita en el demo del 2 dic (el cliente lo vio y no lo objetó); falta confirmarlo por escrito |
| S-23 | Quitar un lugar de la lista no cambia las tareas que ya lo usan (R28.5). | Cambiar en silencio el lugar de tareas ya asignadas mandaría al staff a otro sitio sin aviso. | ¿Qué pasa con las tareas que usan un lugar que se quita de la lista? | `[SUPUESTO]` · pregunta abierta del demo del 2 dic |
| S-24 | Un lugar escrito a mano vale solo para esa tarea y no se agrega a la lista (R28.6). | La lista la administra el administrador (R28.3); que crezca sola con cada lugar escrito la llenaría de variantes del mismo sitio. | ¿«Otro» agrega el lugar a la lista para todos o solo vale para esa tarea? | `[SUPUESTO]` · pregunta abierta del demo del 2 dic |
| S-25 | Cambiar la descripción no genera aviso (R25.6). | R25.2 avisa solo los cambios que hacen llegar tarde o a otro sitio (hora y lugar); la descripción es contexto. | ¿Los estudiantes deben recibir un aviso si cambia la descripción? | `[SUPUESTO]` · pregunta abierta del demo del 2 dic |

**Puntos abiertos:**

- ¿Cuántos administradores y estudiantes usarán la herramienta? (P-11 quedó sin respuesta.)
- ¿Qué cifra de cumplimiento considerarían un éxito al cerrar el evento?
- ¿Qué pasa con las tareas y los usuarios cuando termina el evento?

## 9. Trazabilidad

| Regla | Origen |
| --- | --- |
| R1.1 | Descripción («perfiles») y A-01 |
| R1.2 | P-05 |
| R2.1 | A-01. A-01 corrige P-02: no hay usuario master. |
| R2.2 | A-01 |
| R2.3 | S-01 |
| R3.1 | Descripción («no es necesario un proceso de registro») |
| R3.2 | Descripción («gestión de usuarios») y A-01 |
| R3.3 | P-10 («Inicialmente el admin asigna una contraseña») |
| R4.1 | P-12 (nombre, correo, teléfono) y P-05 (perfil) |
| R4.2 | Descripción («el acceso al sistema es mediante login») y P-02 |
| R4.3 | S-19 |
| R4.4 | Descripción («gestión de usuarios») y S-17 |
| R5.1 | P-10 |
| R5.2 | P-02 |
| R5.3 | Decisión del equipo por seguridad (DT-20 de `docs/deuda-tecnica.md`): avisar «no existe esa cuenta» dejaba armar la lista de correos del staff |
| R6.1 | Descripción («Como crear las tareas») y P-09 (título) |
| R6.2 | P-06 y S-02 |
| R6.3 | P-15 (estado «No asignado») y S-02 |
| R6.4 | Extras («categorías no son relevantes») |
| R6.5 | Descripción («gestión de tareas» del administrador) |
| R6.6 y R6.7 | Cambio 3 del demo del 2 de diciembre (profesor y cliente); spec 10 |
| R7.1 | P-05 |
| R7.2 | Descripción («uno o varios estudiantes») |
| R7.3 | Descripción («asignación de tareas» del administrador) |
| R8 | P-15 |
| R9 | P-15, P-14 y S-03 |
| R10 | P-07 |
| R11.1 | P-06 |
| R11.2 | P-08 y P-07 (clave) |
| R11.3 | P-07 (clave) |
| R11.4 | S-05 |
| R12.1 | Descripción («el botón de guardar») |
| R12.2 | S-04 |
| R12.3 | Descripción («Funcionalidades del estudiante») y sección 2 |
| R12.4 y R12.5 | Cambio 1 del demo del 2 de diciembre (profesor y cliente); amplía S-04; spec 08 |
| R13.1 | P-01 |
| R13.2 | S-06 |
| R14.1 a R14.4 | Decisión del equipo sobre reagendar tareas completadas o vencidas (S-08) |
| R14.5 y R14.6 | Cambios 4 y 5 del demo del 2 de diciembre y alcance acordado por el equipo en la spec 11 |
| R15.1 | P-14 |
| R15.2 | S-07 |
| R16.1 | Descripción («tareas próximas a vencer») y decisión del equipo sobre el umbral de 30 minutos (S-09) |
| R16.2 | Descripción («tablero de cumplimiento», tareas próximas a vencer) |
| R16.3 | S-13 |
| R17.1 | P-17. La descripción dice «eliminar tareas»; manda la respuesta del cliente: se archivan. |
| R17.2 | P-17 («no sea visible») |
| R17.3 | S-10 |
| R18.1 | Descripción («ver lista de tareas asignadas») |
| R18.2 | P-03 |
| R18.3 | S-13 |
| R18.4 | P-07 (varios responsables comparten la tarea) |
| R19.1 | Descripción (el tablero está entre las funcionalidades del administrador) |
| R19.2 | P-04 y S-11 |
| R19.3 | P-04 (clave) y S-11 |
| R19.4 | P-03 («los administradores pueden consultar las tareas de todos») y P-08 |
| R20 | P-04 (clave) y S-12 |
| R21 | P-09, P-04 (clave) y S-14 |
| R22 | Descripción («resumen general del estado de las tareas») y S-14 |
| R23.1 | P-13 («nuevas tareas») |
| R23.2 | P-13 («vencimiento») y S-15 |
| R23.3 | P-13 («vencimiento») y S-15 |
| R23.4 | P-13 («Dentro de la aplicación») |
| R23.5 | S-15 |
| R24.1 | Descripción («eliminar usuarios») y S-16 |
| R24.2 a R24.4 | Decisión del equipo sobre deshabilitación y retiro de asignaciones (S-16); R24.4 se apoya en R11.4 |
| R25.1 | P-13 y S-20; se apoya en R11.4 (quién confirmó) |
| R25.2 | S-20 y R14 (reagendar cambia la hora) |
| R25.3 | S-20 y R7.3 |
| R25.4 | S-20 y R17.1 |
| R25.5 | S-20 |
| R25.6 | S-25 y spec 10 |
| R26.1 | P-13, R23, R25 y S-21 |
| R26.2 a R26.4 | S-21 |
| R27.1 | S-22; sigue S-15 (solo estudiantes) |
| R27.2 | S-22, R9, R16.1, R23.1 y R26.4 |
| R27.3 a R27.7 | S-22 |
| R28.1 a R28.4 | Cambio 2 del demo del 2 de diciembre (profesor y cliente; Juanda anotó los lugares); spec 09 |
| R28.5 | S-23 |
| R28.6 | S-24 |
