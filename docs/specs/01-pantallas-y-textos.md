# Spec 01 · Pantallas y textos

**Versión:** 1.2 · **Fecha:** 2 de diciembre de 2026 (la 1.1 reemplazó la Tarjeta de Novedades por la Señal de urgencia, §4.4; la 1.2 reemplaza la navegación del encabezado por la barra inferior y el sidebar, §2)
**Cubre:** todas las épicas. Esta spec es la **fuente de todos los textos** de la interfaz (DESIGN.md §9). El código los copia tal cual en `src/ui/copy/`; si un texto falta aquí, se agrega aquí primero.

Convenciones:

- Tono directo y en «tú» (brandboard §11, H-26). Verbos claros en los botones.
- Los componentes y tokens se citan por su nombre de DESIGN.md; esta spec no repite valores.
- `{llaves}` = dato variable. Las comillas «» alrededor de `{titulo}` son parte del texto.
- Los textos en Big Shoulders (`--fuente-display`) se escriben aquí en tipo oración; el CSS los pasa a mayúsculas.
- Horas en 24 h `hh:mm`. Fechas en palabras según spec 00 §2.1.

## 1. Rutas y guards

| Ruta | Perfil | Pantalla | Guard |
| --- | --- | --- | --- |
| `/` | Cualquiera | Redirige: sin sesión → `/ingresar`; administrador → `/tablero`; estudiante → `/mis-tareas`. | — |
| `/ingresar` | Sin sesión | Inicio de sesión | Con sesión → redirige como `/`. |
| `/recuperar` | Sin sesión | Pedir enlace de recuperación | — |
| `/restablecer` | Desde el enlace del correo | Nueva contraseña | Sin token de recuperación → `/ingresar`. |
| `/cuenta` | Cualquiera con sesión | Cambiar contraseña | Sesión |
| `/mis-tareas` | Estudiante | Mis tareas (+ Señal de urgencia, Campana, Panel de avisos) | Estudiante |
| `/tareas/:id` | Estudiante responsable o administrador | Detalle de tarea (el estudiante ejecuta; el administrador solo ve) | Sesión. Si RLS no devuelve la tarea → pantalla «No encontrada». |
| `/tablero` | Administrador | Tablero de cumplimiento | Administrador |
| `/tareas/nueva` | Administrador | Formulario de tarea (crear) | Administrador |
| `/tareas/:id/editar` | Administrador | Formulario de tarea (editar / reagendar) | Administrador |
| `/estudiantes` | Administrador | Gestión de estudiantes | Administrador |
| `/estudiantes/nuevo` | Administrador | Formulario de estudiante (crear) | Administrador |
| `/estudiantes/:id/editar` | Administrador | Formulario de estudiante (editar) | Administrador |
| `*` | — | No encontrada | — |

Una ruta de otro perfil redirige a la pantalla de inicio de ese perfil, sin mensaje.

## 2. Marco común

**Encabezado y navegación** (todas las pantallas con sesión; componente en DESIGN.md §7.16, íconos en §7.17):

| Elemento | Texto |
| --- | --- |
| Marca (enlace a `/`) | El logo del Interact2Hack (`docs/diseno/logo.md`), con nombre accesible «Staff Interact2Hack, ir al inicio» (spec 12) |
| Pie del sidebar (desde 1025 px, encima de «Salir»; spec 12) | El nombre de la persona y, debajo, su perfil: «Administrador» o «Staff» |
| Nombre accesible de la navegación (`<nav aria-label>`) | «Principal» |
| Nombre accesible de la Campana | «Avisos, {n} sin leer» · con 0: «Avisos» |
| Enlace para saltar al contenido | «Saltar al contenido» |

**Destinos de la navegación**, en este orden. En la barra inferior (hasta 1024 px) solo se ve el ícono y el nombre es accesible (`aria-label` o texto oculto); en el sidebar (desde 1025 px) se ven ícono y nombre. El destino de la pantalla actual lleva `aria-current="page"`. En el detalle de tarea y en los formularios, el destino de su sección («Mis tareas», «Tablero» o «Estudiantes») lleva `aria-current="true"` y se ve activo (spec 12, AC-12-08).

| Perfil | Destino (ícono) | Nombre | Ruta |
| --- | --- | --- | --- |
| Administrador | `board` | «Tablero» | `/tablero` |
| Administrador | `people` | «Estudiantes» | `/estudiantes` |
| Administrador | `person` | «Mi cuenta» | `/cuenta` |
| Estudiante | `list` | «Mis tareas» | `/mis-tareas` |
| Estudiante | `person` | «Mi cuenta» | `/cuenta` |
| Los dos, solo en el sidebar | `sign-out` | «Salir» | Cierra la sesión y va a `/ingresar` |

**Dónde va cada cosa:**

- **Campana** (solo estudiantes): una de las «Acciones de arriba» (abajo), arriba a la derecha. No es un destino de la navegación.
- **Salir:** al pie del sidebar (desde 1025 px). Hasta 1024 px **no está en la barra inferior**: es el botón «Salir» al final de «Mi cuenta» (§3.4).
- **Barra inferior:** se ve en `/mis-tareas`, `/tablero`, `/estudiantes` y `/cuenta`. **Se oculta hasta 1024 px** en `/tareas/:id`, `/tareas/nueva`, `/tareas/:id/editar`, `/estudiantes/nuevo` y `/estudiantes/:id/editar`. Desde 1025 px el sidebar se ve en todas las pantallas con sesión. Las pantallas sin sesión (`/ingresar`, `/recuperar`, `/restablecer`) no tienen navegación.
- **Enlace de regreso** arriba del encabezado de las pantallas sin barra, en todos los anchos: detalle del estudiante «‹ Mis tareas» (§4.3), detalle del administrador «‹ Tablero» (§5.2), crear tarea «‹ Tablero», editar tarea «‹ Tarea», crear y editar estudiante «‹ Estudiantes». `[DECISIÓN DE SPEC]` para los de los formularios (ya implementados así). En el sidebar el enlace de regreso también se ve; no sustituye a «Cancelar» de los formularios.
- **Una sola `<nav>`** en el DOM: el CSS la presenta como barra inferior (hasta 1024 px) o como sidebar (desde 1025 px), y en la barra el texto de cada destino se oculta solo a la vista (sigue siendo su nombre accesible).

**Acciones de arriba** (spec 12; DESIGN.md §6 y §7.16). Las acciones de la pantalla van siempre **arriba a la derecha**. Hasta 1024 px están en la misma fila que el logo, en el encabezado. Desde 1025 px no hay barra de encabezado y quedan a la derecha del título de la pantalla, en su misma fila.

| Acción (pantalla) | Hasta 1024 px | Desde 1025 px | Nombre accesible |
| --- | --- | --- | --- |
| Campana (estudiante) | Ícono `bell` con su contador | Igual | «Avisos, {n} sin leer» · con 0: «Avisos» |
| Crear tarea (`/tablero`) | Botón primario cuadrado de 52 × 52 px, solo el ícono `plus` | Botón primario con ícono `plus` y texto «Crear tarea» | «Crear tarea» |
| Crear estudiante (`/estudiantes`) | Botón primario cuadrado de 52 × 52 px, solo el ícono `plus` | Botón primario con ícono `plus` y texto «Nuevo» | «Nuevo estudiante» (contiene el texto visible «Nuevo», WCAG 2.5.3) |

Sigue habiendo un solo botón primario por pantalla (D-08). Con el Tablero vacío no se muestra «Crear tarea» arriba: el botón del estado vacío (§5.1) es el único primario. La Campana no es un destino de la navegación.

**Errores genéricos:**

| Clave | Texto |
| --- | --- |
| `error.red` | «No hay conexión. Revisa tu internet e inténtalo otra vez.» |
| `error.desconocido` | «Algo salió mal. Inténtalo otra vez.» |
| `error.sesion_vencida` | «Tu sesión terminó. Vuelve a ingresar.» |
| `accion.reintentar` | «Reintentar» |
| `estado.cargando` (nombre accesible del esqueleto) | «Cargando» |

**No encontrada:** título «No encontramos esta página», texto «Puede que la tarea se haya archivado o que no sea tuya.», enlace «Volver al inicio».

## 3. Acceso (E1)

### 3.1 `/ingresar`

| Clave | Texto |
| --- | --- |
| Título (`--texto-pantalla`) | «Ingresar» |
| Subtítulo | «Organización del staff del Interact2Hack» |
| Campo correo | «Correo» |
| Campo contraseña | «Contraseña» |
| Botón primario | «Ingresar» |
| Enlace | «Olvidé mi contraseña» |
| Error: credenciales | «El correo o la contraseña no coinciden.» |
| Error: cuenta deshabilitada (R24.1) | «Tu cuenta está deshabilitada. Habla con un administrador del staff.» |
| Error: campo vacío | «Escribe tu correo.» · «Escribe tu contraseña.» |
| Nota bajo el botón (R3.1) | «No hay registro: tu cuenta la crea un administrador.» |

### 3.2 `/recuperar` (R5.2)

| Clave | Texto |
| --- | --- |
| Título | «Recuperar contraseña» |
| Texto | «Solicita un enlace para cambiar tu contraseña con el correo de tu cuenta.» |
| Campo | «Correo» |
| Botón primario | «Enviar enlace» |
| Aviso de solicitud | Título «Solicitud recibida» · texto «Si recibes un enlace de recuperación en {correo}, ábrelo para continuar. Si no llega, revisa el correo no deseado y espera unos minutos antes de volver a pedirlo.» Se usa el mismo aviso si la cuenta no existe, si Supabase limita el envío de correo o si devuelve un 429 sin código (DT-20). |
| Error: límite de solicitudes por IP | «Demasiadas solicitudes. Espera unos minutos antes de volver a intentarlo.» |
| Enlace | «Volver a ingresar» |

La solicitud de recuperación se envía a Auth cuando el correo corresponde a un perfil activo.

### 3.3 `/restablecer`

| Clave | Texto |
| --- | --- |
| Título | «Nueva contraseña» |
| Campos | «Contraseña nueva» · «Repite la contraseña» |
| Ayuda | «Mínimo 8 caracteres.» |
| Botón primario | «Guardar contraseña» |
| Error: cortas | «La contraseña necesita al menos 8 caracteres.» |
| Error: no coinciden | «Las contraseñas no coinciden.» |
| Error: enlace vencido o inválido | «El enlace venció o ya no es válido. Pide uno nuevo.» + enlace «Pedir otro enlace» |
| Error: contraseña repetida | «La contraseña nueva debe ser distinta de la actual.» |
| Éxito | Redirige a `/` con Aviso «hecho»: «Listo, ya tienes tu contraseña nueva.» |

### 3.4 `/cuenta` (R5.1)

| Clave | Texto |
| --- | --- |
| Título | «Mi cuenta» |
| Datos (solo lectura, R4.4) | «{nombre}» · «{correo}» · «{telefono}» |
| Nota (solo estudiante, R4.4) | «Si tus datos están mal, pídele a un administrador que los corrija.» |
| Sección | «Cambiar contraseña» |
| Campos | «Contraseña actual» · «Contraseña nueva» · «Repite la contraseña» |
| Botón primario | «Cambiar contraseña» |
| Botón «Salir» (solo hasta 1024 px; desde 1025 px «Salir» está en el sidebar) | Secundario con el ícono `sign-out` a la izquierda: «Salir». Va al final de la pantalla, separado de la sección de contraseña por una línea fina. Cierra la sesión y va a `/ingresar`. |
| Error: actual incorrecta | «Tu contraseña actual no coincide.» |
| Éxito | Aviso «hecho»: «Cambiaste tu contraseña.» |

## 4. Estudiante (E3, E5)

### 4.1 `/mis-tareas` (R18)

- Título (`--texto-pantalla`): «Mis tareas».
- Arriba: Señal de urgencia (§4.4), solo si hay algo urgente (R27.3).
- Grupos en el orden de R19.3, solo los que tienen tareas. Título de grupo (`--texto-kicker`): «Vencidas · {n}», «En ejecución · {n}», «Pendientes · {n}», «Completadas · {n}». (Un estudiante no tiene tareas No asignadas: si es responsable, la tarea tiene al menos uno.)
- Cada tarea es una Franja de tarea (DESIGN.md §7.4).

**Franja en la lista del estudiante:**

| Línea | Contenido |
| --- | --- |
| Insignias | Insignia de estado + «Próxima:» «{n} min» si aplica (R16.3) |
| Título | «{titulo}» |
| Meta | «{lugar}» · responsables separados por coma (R18.4). En Completada: «Confirmó {nombre} · {hh:mm}» en lugar de los responsables (R11.4). |
| Vencimiento | Izquierda: fecha en palabras. Derecha: «{hh:mm}». |

**Vacío:** «No tienes tareas asignadas. Cuando un administrador te asigne una, aparecerá aquí.» (DESIGN.md §7.15)

### 4.2 Insignia de estado

| Estado | Texto |
| --- | --- |
| No asignada | «No asignada» |
| Pendiente | «Pendiente» |
| En ejecución | «En ejecución» |
| Completada | «Completada» |
| Vencida | «Vencida» |
| Marca próxima a vencer | «Próxima:» + «{n} min» (dos partes; DESIGN.md §7.3) |

### 4.3 `/tareas/:id` · Detalle de tarea, vista del estudiante (R10–R15)

**Encabezado:** insignias, título «{titulo}», y debajo «{lugar}», «{fecha en palabras} · {hh:mm}» y «Responsables: {nombres}». Enlace de regreso: «‹ Mis tareas».

Si la tarea tiene una descripción, se muestra como «Descripción» debajo de los responsables y antes del checklist, también en el detalle del administrador (§5.2).

**Checklist:**

| Clave | Texto |
| --- | --- |
| Avance | «{marcados} de {total} pasos» |
| Numeral | «01», «02»… |
| Nombre accesible de la casilla | «Paso {n}: {texto}» |

**Observaciones (R13):** etiqueta «Observaciones · opcional», ayuda «Las ven todos los responsables de la tarea.», placeholder «Escribe algo que deba saber el resto del staff».

**Barra de acción fija (DESIGN.md §7.6).** La navegación está oculta hasta 1024 px (§2). La barra tiene una acción principal con ícono decorativo.

| Situación | Ayuda | Botón |
| --- | --- | --- |
| Tarea abierta (con pasos por marcar, con todo marcado o con todo guardado) | «Con los {total} pasos marcados podrás confirmar la ejecución.» La ayuda **no cambia** al marcar ni al guardar (spec 12, L-01). | Primario «Guardar cambios» (ícono `save`); con todos los pasos guardados y sin cambios, «Confirmar ejecución» (ícono `check`) |
| Completada (solo lectura) | «Confirmó {nombre} el {fecha en palabras} a las {hh:mm}.» | Sin botón |
| Vencida (R15.2) | «Venció a las {hh:mm}. Todavía puedes completarla.» | La acción corresponde al avance y al borrador, igual que en las filas anteriores. |

**Diálogo de confirmación (R12.2, R11, D-15):**

| Clave | Texto |
| --- | --- |
| Título | «¿Confirmar la ejecución?» |
| Texto (varios responsables) | «Se marcará como completada para {nombre1} y {nombre2}. Quedará registrada a tu nombre.» |
| Texto (un responsable) | «Se marcará como completada. Quedará registrada a tu nombre.» |
| Botón primario | «Confirmar ejecución» |
| Botón secundario | «Aún no» |

«Aún no» y Esc cierran el diálogo y conservan el avance guardado. La acción queda como «Confirmar ejecución» mientras todos los pasos sigan guardados y no haya cambios sin guardar. Lista de nombres: «A», «A y B», «A, B y C».

**Resultados:**

| Clave | Texto |
| --- | --- |
| Guardado (Aviso «hecho») | Título «Avance guardado» · texto «{marcados} de {total} pasos · {hh:mm}» |
| Confirmada (Aviso «hecho», D-15) | Título «Completaste la tarea» · texto «Completaste «{titulo}» · {hh:mm}» |
| Error al guardar (Aviso rojo, `role="alert"`) | Título «No se pudo guardar tu avance» · texto «Tus pasos marcados siguen aquí.» · botón «Reintentar» |
| Error: pasos incompletos (RPC `pasos_incompletos`) | «Faltan {n} pasos por marcar. Alguien pudo desmarcar uno; revisa la lista.» (con 1: «Falta 1 paso por marcar. Alguien pudo desmarcarlo; revisa la lista.») |
| Error: ya confirmada (`ya_confirmada`) | «{nombre} ya confirmó esta tarea a las {hh:mm}.» |
| Error: archivada (`tarea_archivada`) | «Esta tarea se archivó y ya no se puede modificar.» |

### 4.4 Señal de urgencia (R27, DESIGN.md §7.8)

Cuenta de las tareas del estudiante: **V** = vencidas, **P** = próximas a vencer, **N** = nuevas (aviso `asignada` sin leer). Cálculo en spec 00 §3.2: cada tarea cuenta una sola vez, en su tipo más urgente (vencida > próxima > nueva, R27.7). Se muestra solo si V + P + N > 0 (R27.3).

**Frase** (`--texto-senal`; se aplica la primera fila que se cumpla):

| # | Condición | Frase |
| --- | --- | --- |
| 1 | V ≥ 3 | «¡Sin pánico!» |
| 2 | Hay más de un tipo con valor mayor que 0 (V, P o N) | «¡Sigamos!» |
| 3 | Solo V (1 o 2) | «¡Vamos!» |
| 4 | Solo P | «¡Pilas!» |
| 5 | Solo N | «¡Nueva!» si N = 1 · «¡Nuevas!» si N ≥ 2 |

**Línea de detalle** (Sora 600, 15 px). Solo los segmentos con valor mayor que 0, en este orden y separados por « · »:

| Segmento | Texto |
| --- | --- |
| Vencidas | «1 vencida» / «{V} vencidas» |
| Próximas a vencer | P = 1: «1 en {n} min» (minutos de esa tarea) · P ≥ 2: «{P} por vencer» |
| Nuevas | «1 nueva» / «{N} nuevas» |

**Nombre accesible del botón** (`aria-label`): «{frase} {detalle en palabras}. Abrir avisos». El detalle en palabras une los segmentos con «, » y « y » antes del último:

| Segmento | Texto en palabras |
| --- | --- |
| Vencidas | «1 tarea vencida» / «{V} tareas vencidas» |
| Próximas a vencer | P = 1: «1 tarea vence en {n} minutos» («en 1 minuto» si n = 1) · P ≥ 2: «{P} tareas por vencer» |
| Nuevas | «1 tarea nueva» / «{N} tareas nuevas» |

El «›» de la derecha es decorativo (`aria-hidden="true"`).

**Ejemplos:**

| V · P · N | Frase | Detalle | Nombre accesible |
| --- | --- | --- | --- |
| 0 · 0 · 0 | — (no se muestra) | — | — |
| 0 · 1 (25 min) · 0 | «¡Pilas!» | «1 en 25 min» | «¡Pilas! 1 tarea vence en 25 minutos. Abrir avisos» |
| 1 · 0 · 0 | «¡Vamos!» | «1 vencida» | «¡Vamos! 1 tarea vencida. Abrir avisos» |
| 3 · 0 · 1 | «¡Sin pánico!» | «3 vencidas · 1 nueva» | «¡Sin pánico! 3 tareas vencidas y 1 tarea nueva. Abrir avisos» |
| 1 · 1 (25 min) · 2 | «¡Sigamos!» | «1 vencida · 1 en 25 min · 2 nuevas» | «¡Sigamos! 1 tarea vencida, 1 tarea vence en 25 minutos y 2 tareas nuevas. Abrir avisos» |
| 0 · 2 · 0 | «¡Pilas!» | «2 por vencer» | «¡Pilas! 2 tareas por vencer. Abrir avisos» |
| 0 · 0 · 1 | «¡Nueva!» | «1 nueva» | «¡Nueva! 1 tarea nueva. Abrir avisos» |
| 0 · 0 · 2 | «¡Nuevas!» | «2 nuevas» | «¡Nuevas! 2 tareas nuevas. Abrir avisos» |

Al tocarla se abre el Panel de avisos (§4.5), igual que con la Campana (R27.5).

### 4.5 Campana y Panel de avisos (R26, DESIGN.md §7.9 y §7.10)

| Clave | Texto |
| --- | --- |
| Se abre desde | La Campana o la Señal de urgencia (§4.4). Al cerrarlo, el foco vuelve al control que lo abrió. |
| Título del panel | «Avisos» |
| Botón cerrar (nombre accesible) | «Cerrar avisos» |
| Hora de cada aviso | «{fecha en palabras del aviso} · {hh:mm}» (p. ej. «Hoy · 09:42», «Ayer · 18:10») |
| Vacío | «Todavía no tienes avisos.» |
| Contador | «{n}»; más de 9: «9+»; con 0 no se muestra |

### 4.6 Textos del Aviso por tipo (DESIGN.md §7.7)

Cada aviso tiene título (`--texto-aviso`) y texto (`--texto-meta`). Los datos salen de `avisos.datos` (spec 00 §3.1).

| Tipo | Título | Texto |
| --- | --- | --- |
| `asignada` | «Nueva tarea para ti» | ««{titulo}» · {lugar} · {fecha en palabras} {hh:mm}» |
| `proxima` | «Próxima a vencer» | ««{titulo}» vence en {n} min · faltan {p} pasos» (con 0 pasos pendientes: ««{titulo}» vence en {n} min · ya puedes confirmarla») |
| `vencida` | «Tarea vencida» | ««{titulo}» venció a las {hh:mm}. Todavía puedes completarla.» |
| `cambio_hora_lugar` (hora) | «Cambió la hora» | ««{titulo}» ahora vence {fecha en palabras en minúscula} a las {hh:mm}» |
| `cambio_hora_lugar` (lugar) | «Cambió el lugar» | ««{titulo}» ahora es en {lugar}» |
| `cambio_hora_lugar` (ambos) | «Cambió la hora y el lugar» | ««{titulo}» ahora vence {fecha} a las {hh:mm} en {lugar}» |
| `retirado` | «Ya no es tuya» | «Te retiraron de «{titulo}»» |
| `archivada` | «Ya no es tuya» | «Se archivó «{titulo}». Ya no aparece en tu lista.» |
| `completada_por_otro` | «Completada por otra persona» | «{nombre} completó «{titulo}» · {hh:mm}» |
| hecho (local, no se guarda) | «Completaste la tarea» | «Completaste «{titulo}» · {hh:mm}» |

Colores e iconos por tipo: DESIGN.md §7.7 (el `archivada` usa el color de `retirado` con icono de caja de archivo). Todos los tipos menos «hecho» se guardan en el Panel (R26.1); los de R25 reemplazan a las líneas de la antigua Tarjeta de Novedades.

## 5. Administrador (E1, E2, E4)

### 5.1 `/tablero` (R19–R22)

- Título: «Tablero». Botón primario arriba a la derecha: «Crear tarea» (el bloque morado de la pantalla). En celular se muestra solo el ícono `plus` (nombre accesible «Crear tarea»); en escritorio, ícono y texto «Crear tarea» (spec 12; «Acciones de arriba», §2).
- Indicador del tablero (DESIGN.md §7.11), en el orden de R19.3: «Vencidas», «En ejecución», «Pendientes», «No asignadas», «Completadas», cada una con su número.
- Grupos con título «Vencidas · {n}», «En ejecución · {n}», «Pendientes · {n}», «No asignadas · {n}», «Completadas · {n}». Un grupo vacío no se muestra (DESIGN.md §7.15).

**Franja en el tablero (R21):**

| Línea | Contenido |
| --- | --- |
| Insignias | Insignia de estado + «Próxima:» «{n} min» si aplica (R16.2) |
| Título | «{titulo}» |
| Meta | «{lugar}» · responsables, o «Sin responsables» si no tiene |
| Vencimiento | Izquierda: «{fecha en palabras} ({marcados} de {total})». Derecha: «{hh:mm}». |

**Vacío (sin tareas):** título «Todavía no hay tareas», texto «Crea la primera y asígnala a tu staff.», botón «Crear tarea».

### 5.2 `/tareas/:id` · Detalle de tarea, vista del administrador (R19.4)

Igual que la del estudiante, pero en solo lectura (R12.3): casillas deshabilitadas sin motivo (no es su tarea), observaciones como texto, sin barra de acción fija. Enlace de regreso «‹ Tablero». Hasta 1024 px tampoco hay barra de navegación (§2).

| Clave | Texto |
| --- | --- |
| Sin observaciones | «Sin observaciones.» |
| Confirmación (R11.4) | «Confirmó {nombre} el {fecha en palabras} a las {hh:mm}.» |
| Responsable dado de baja que confirmó (R24.4) | «Confirmó {nombre} (cuenta deshabilitada) el {fecha} a las {hh:mm}.» |
| Acciones | Secundario «Editar» · Peligro «Archivar» |
| Diálogo archivar: título | «¿Archivar «{titulo}»?» |
| Diálogo archivar: texto (R17) | «Dejará de verse en el tablero y en la lista de sus responsables. No se puede deshacer.» |
| Diálogo archivar: botones | Peligro «Archivar» · Secundario «Cancelar» |
| Éxito archivar | Vuelve a `/tablero` con Aviso «hecho»: «Archivaste «{titulo}».» |

### 5.3 `/tareas/nueva` y `/tareas/:id/editar` · Formulario de tarea (R6, R7, R14)

| Clave | Texto |
| --- | --- |
| Título (crear) | «Crear tarea» |
| Título (editar) | «Editar tarea» |
| Campo | «Título» · placeholder «Por ejemplo: Check-in de participantes» |
| Campo de fecha (selector de calendario) | «Fecha de vencimiento» |
| Campo de hora (selector de hora) | «Hora de vencimiento» |
| Campo de lugar | «Lugar o aula» · ayuda «Elige un lugar de la lista o escribe otro para esta tarea.» |
| Lista del combobox | «Lugares del evento» · sin coincidencias «Puedes guardar el lugar que escribiste para esta tarea.» |
| Diálogo de lugares | «Editar lugares» · campo «Nuevo lugar» · botones «Agregar», «Quitar» y «Cerrar» · nombre accesible «Quitar {nombre}» |
| Error de lugares | «Ya hay un lugar con ese nombre.» · «Escribe el nombre del lugar.» |
| Campo | «Descripción (opcional)» · contador «{n} de 500 caracteres» |
| Error: descripción demasiado larga | «La descripción admite hasta 500 caracteres.» |
| Editor de pasos (DESIGN.md §7.12) | Etiqueta «Pasos del checklist» · placeholder de cada paso «Describe el paso {n}» · botón «Agregar paso» · nombre accesible «Quitar paso {n}» · motivo deshabilitado «La tarea necesita al menos un paso» |
| Selector de responsables (DESIGN.md §7.13) | Etiqueta «Responsables» · búsqueda «Busca por nombre» · ayuda «Sin responsables, la tarea queda No asignada.» · sin resultados «Ningún estudiante activo coincide con «{busqueda}».» · nombre accesible del chip «Quitar a {nombre}» |
| Botón primario (crear) | «Crear tarea» |
| Botón primario (editar) | «Guardar cambios» |
| Botón secundario | «Cancelar» |
| Error: título vacío | «Escribe un título.» |
| Error: fecha u hora ausente o inválida | «Elige la fecha y la hora de vencimiento.» |
| Error: lugar vacío | «Escribe el lugar o aula.» |
| Error: sin pasos (D-22) | «Agrega al menos un paso.» |
| Error: paso vacío | «Escribe el paso {n} o quítalo.» |
| Error: la tarea cambió desde que se abrió el formulario | «Alguien guardó otros cambios en esta tarea. Conserva lo que escribiste y vuelve a abrir el detalle antes de editarla.» |
| Ayuda al reagendar una Completada (R14.3) | «La tarea sigue completada y conserva quién la confirmó.» |
| Ayuda al reagendar una Vencida (R14.4) | «Con la nueva fecha, la tarea vuelve a su estado según su avance.» |
| Pasos bloqueados en una Completada | «Los pasos de una tarea completada no se pueden cambiar.» |
| Aviso en edición: cambio de hora o lugar | «Sus responsables verán que cambió la hora o el lugar.» |
| Éxito (crear) | Va a `/tablero` con Aviso «hecho»: «Creaste «{titulo}».» |
| Éxito (editar) | Va al detalle con Aviso «hecho»: «Guardaste los cambios de «{titulo}».» |

Una fecha en el pasado se permite (la tarea nace Vencida) y se avisa bajo el campo: «Esta fecha ya pasó: la tarea aparecerá como vencida.» `[DECISIÓN DE SPEC]`

### 5.4 `/estudiantes` · Gestión de estudiantes (R3, R4, R24)

| Clave | Texto |
| --- | --- |
| Título | «Estudiantes» |
| Botón primario | Texto visible «Nuevo», nombre accesible «Nuevo estudiante» (antes «Crear estudiante»). Spec 12: en celular se muestra solo el ícono `plus` (nombre accesible «Nuevo estudiante»); en escritorio el texto visible es «Nuevo» (nombre accesible «Nuevo estudiante»). Va arriba a la derecha («Acciones de arriba», §2) |
| Fila de estudiante (DESIGN.md §7.14) | «{nombre}» · «{correo} · {telefono}» · botones «Editar» y «Dar de baja» |
| Vacío | «Todavía no hay estudiantes. Crea el primero para asignarle tareas.» |
| Diálogo baja: título | «¿Dar de baja a {nombre}?» |
| Diálogo baja: texto | «Perderá el acceso y se retirará de sus {n} tareas. Se conserva quién confirmó cada una.» (con 0 tareas: «Perderá el acceso a la herramienta.») |
| Diálogo baja: botones | Peligro «Dar de baja» · Secundario «Cancelar» |
| Éxito baja | Aviso «hecho»: «Diste de baja a {nombre}.» |

Los estudiantes dados de baja aparecen en «Estudiantes inactivos» sin acciones de cuentas activas. El selector de responsables sigue mostrando solo estudiantes activos.

Restablecer contraseña desde la edición de un estudiante activo (spec 13):

| Elemento | Texto |
| --- | --- |
| Acción y confirmación | «Restablecer contraseña» |
| Título del diálogo | «¿Restablecer la contraseña de {nombre}?» |
| Ayuda | «Comparte la nueva contraseña con el estudiante por un canal privado.» |
| Campos | «Contraseña nueva», «Repite la contraseña» |
| Cancelación | «Cancelar» |
| Errores de validación | «La contraseña necesita al menos 8 caracteres.», «Las contraseñas no coinciden.» |
| Resultado | «Restableciste la contraseña de {nombre}.» |

### 5.5 `/estudiantes/nuevo` y `/estudiantes/:id/editar` (R3.3, R4)

| Clave | Texto |
| --- | --- |
| Título | «Crear estudiante» · «Editar estudiante» |
| Campos | «Nombre» · «Correo» · «Teléfono» · «Contraseña inicial» (solo al crear) |
| Ayuda contraseña | «Mínimo 8 caracteres. Compártela con el estudiante; podrá cambiarla en Mi cuenta.» |
| Botón primario | «Crear estudiante» · «Guardar cambios» |
| Botón secundario | «Cancelar» |
| Error: vacío | «Escribe el nombre.» · «Escribe el correo.» · «Escribe el teléfono.» · «Escribe una contraseña inicial.» |
| Error: correo inválido | «Revisa el correo: debe tener la forma nombre@dominio.» |
| Error: correo repetido (R4.3) | «Ya hay una cuenta con este correo. Revisa también los estudiantes inactivos.» |
| Error: contraseña corta | «La contraseña necesita al menos 8 caracteres.» |
| Error: servicio de estudiantes inaccesible al guardar | «No pudimos comunicarnos con el servicio de estudiantes. Inténtalo de nuevo.» |
| Éxito | Vuelve a `/estudiantes` con Aviso «hecho»: «Creaste a {nombre}.» · «Guardaste los cambios de {nombre}.» |

## Textos de la spec 11 · Detalle de tarea, formulario y avisos

- Título y pasos bloqueados en ejecución: «No se puede cambiar mientras está en ejecución.»
- Error por inicio de ejecución durante la edición: «La tarea está en ejecución. Vuelve al detalle y abre el formulario de nuevo.»
- Acción: «Reabrir». Diálogo: «¿Reabrir la tarea?». Acción alternativa: «Cancelar».
- Texto del diálogo: «Se desmarcarán todos los pasos. Se conserva quién había confirmado la tarea.»
- Error al reabrir: «No pudimos reabrir la tarea.» Si cambió la confirmación: «La confirmación cambió. Vuelve a cargar la tarea.»
- Historial: «Historial de reaperturas». Entrada: «Confirmó {nombre} · {fecha} {hh:mm} · Reabierta por {nombre} · {fecha} {hh:mm}».
- Aviso: «Tarea reabierta». Texto: «Se reabrió «{titulo}»».

## Ajustes de pruebas de administración

- La lista de estudiantes incluye la sección «Estudiantes inactivos». Las filas muestran nombre y correo sin acciones de cuentas activas.
- El editor de lugares se cierra al tocar fuera del diálogo. En celular, sus opciones y el campo de alta deben quedar visibles con el teclado abierto.
