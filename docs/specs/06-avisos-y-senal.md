# Spec 06 · Avisos, Señal de urgencia e historial

**Épica:** E5 · **Prioridad:** Should · **Estado:** integrada en `master` · verificación en Supabase alojado pendiente
**Versión:** 1.2 · **Fecha:** 2 de diciembre de 2026 (la 1.1 del 1 dic, `E5-avisos.md`, reemplazó Novedades por avisos de cambios y la Señal de urgencia)
**Pantallas y textos:** spec 01 §4.4–4.6 · **Datos:** spec 00 §3.1 (`avisos`), §3.2, §3.3, §4 (`sincronizar_avisos`, `marcar_avisos_leidos`)
**Componentes:** Aviso, Señal de urgencia, Campana y contador, Panel de avisos (DESIGN.md)
**Backlog:** [E5 · Avisos](../backlog/E5-avisos.md)

**Alcance.** Avisos dentro de la app para el estudiante: asignación, próxima a vencer y vencida (R23); completada por otro responsable, cambio de hora o lugar, retiro y archivo (R25). Panel de avisos con todos los avisos del evento y el contador de no leídos (R26). Señal de urgencia en «Mis tareas» que cuenta vencidas, próximas a vencer y nuevas, y abre el Panel (R27). Nada de esto existe para administradores.
Con Supabase, mientras no exista la tabla `avisos`, la app oculta la Campana, el Panel y la Señal (el marco solo los monta si `notices` existe).
**Fuera:** correo, push o mensajería (PRD §5), avisos para administradores (R23.5), un resumen de novedades aparte (R25.5).

## Historias

- **H-E5-1.** Como estudiante, quiero enterarme cuando me asignan una tarea o cuando una de las mías está por vencer, para llegar a tiempo.
- **H-E5-2.** Como estudiante, quiero enterarme cuando cambian la hora o el lugar de una tarea mía, o cuando ya no es mía, para no llegar tarde ni al aula equivocada.
- **H-E5-3.** Como estudiante, quiero ver de un vistazo al abrir la app si algo exige atención ya, para saber por dónde empezar.
- **H-E5-4.** Como estudiante, quiero volver a leer avisos anteriores, para no perder uno que no vi a tiempo.

## Reglas del PRD que cubre

[PRD §6](../prd/PRD.md#6-reglas-de-negocio): R23.1–R23.5, R25.1–R25.5, R26.1–R26.4, R27.1–R27.7. Supuestos: S-15, S-20, S-21, S-22.

## Pantallas

Wireframes en [`06-avisos-y-senal/wireframes/`](06-avisos-y-senal/wireframes/) · capturas en [`06-avisos-y-senal/capturas/`](06-avisos-y-senal/capturas/).

| Pantalla | Ruta | Perfil | Qué hace |
| --- | --- | --- | --- |
| Señal de urgencia | arriba de `/mis-tareas` | Estudiante | Frase (¡Sin pánico!, ¡Sigamos!, ¡Vamos!, ¡Pilas!, ¡Nueva(s)!) y detalle; al tocarla abre el Panel. |
| Campana y contador | encabezado, arriba a la derecha | Estudiante | Ícono con contador lima de no leídos («9+»). |
| Panel de avisos | sobre cualquier pantalla del estudiante | Estudiante | Lateral de 400 px en escritorio, pantalla completa en celular; avisos del más reciente al más antiguo. |

## Criterios DADO / CUANDO / ENTONCES

### Avisos de asignación y vencimiento (R23)

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-E5-01 | Ana sin la tarea «Preparar el desayuno del sábado» | un administrador se la asigna | en la próxima carga de Ana aparece en su Panel «Nueva tarea para ti · «Preparar el desayuno del sábado» · Cafetería del campus · Mañana 07:30» y el contador sube en 1. | R23.1, R23.4 |
| AC-E5-02 | una tarea de Ana Pendiente que vence en 31 min | pasa 1 minuto con la app abierta | se crea un aviso «Próxima a vencer» con «vence en 30 min · faltan {p} pasos». Antes de ese minuto no existe. | R23.2, R16.1 |
| AC-E5-03 | el aviso de «próxima a vencer» ya creado | la sincronización corre 10 veces más | sigue habiendo **un solo** aviso de ese tipo para ese vencimiento. | R23.2 |
| AC-E5-04 | una tarea de Ana que vence a las 08:30 sin confirmar | son las 08:31 y Ana abre la app | tiene el aviso «Tarea vencida · «{titulo}» venció a las 08:30. Todavía puedes completarla.», anunciado con `role="alert"`. | R23.3 |
| AC-E5-05 | una tarea Completada antes de vencer | pasa su hora de vencimiento | no se crea aviso de vencida ni de próxima. | R23.2, R23.3, R9 |
| AC-E5-06 | una tarea vencida que se reagenda y vuelve a acercarse a su nuevo vencimiento | faltan 30 min para el nuevo vencimiento | se crea un nuevo aviso «Próxima a vencer» (es otro vencimiento). | R23.2, R14.4 |
| AC-E5-07 | un administrador con sesión | se busca la Campana, el Panel o la Señal de urgencia | no aparecen en ninguna de sus pantallas, y `avisos` no le devuelve filas. | R23.5, R27.1 |
| AC-E5-08 | cada Aviso del Panel | se inspecciona el color del icono | es igual al `border-left-color` del Aviso. | D-16 |

### Avisos de cambios (R25)

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-E5-09 | Ana y Sofía Ruiz comparten «Repartir kits de bienvenida» | Sofía la confirma a las 08:52 | Ana recibe «Completada por otra persona · Sofía Ruiz completó «Repartir kits de bienvenida» · 08:52»; Sofía no recibe ese aviso. | R25.1, R11.4 |
| AC-E5-10 | una tarea de Ana que vence hoy a las 09:30 | un administrador cambia la hora a las 10:00 | Ana recibe «Cambió la hora · «{titulo}» ahora vence hoy a las 10:00». | R25.2 |
| AC-E5-11 | una tarea de Ana en el Aula 204 | un administrador cambia el lugar a Aula 101 | Ana recibe «Cambió el lugar · «{titulo}» ahora es en Aula 101». Si cambian hora y lugar en la misma edición, recibe un solo aviso «Cambió la hora y el lugar». | R25.2 |
| AC-E5-12 | una tarea de Ana | un administrador cambia solo el título | no se crea ningún aviso. | R25.2 |
| AC-E5-13 | Ana y Luis Mena en «Montar el audio del teatro» | un administrador retira a Ana | Ana recibe «Ya no es tuya · Te retiraron de «Montar el audio del teatro»»; Luis no recibe nada. | R25.3 |
| AC-E5-14 | una tarea de Ana | un administrador la archiva | Ana recibe «Ya no es tuya · Se archivó «{titulo}». Ya no aparece en tu lista.» | R25.4 |
| AC-E5-15 | Luis marcó pasos de una tarea que comparte con Ana | Ana abre la app | no hay aviso: el avance se ve en «2 de 5». | R25.5 |
| AC-E5-16 | Ana confirmó una tarea ella misma | abre el Panel más tarde | no tiene «Completada por otra persona» de esa tarea; «Completaste la tarea» se mostró en el detalle y no se guarda. | R25.1, R26.1 |

### Señal de urgencia (R27)

V = vencidas, P = próximas a vencer, N = nuevas sin leer (spec 00 §3.2). Textos en spec 01 §4.4.

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-E5-17 | Ana sin tareas vencidas, sin próximas a vencer y sin avisos de asignación sin leer | abre «Mis tareas» | no hay Señal de urgencia ni hueco en su lugar. | R27.3, D-18 |
| AC-E5-18 | V = 0, P = 1 (vence en 25 min), N = 0 | Ana abre «Mis tareas» | la Señal dice «¡PILAS!» y «1 en 25 min», con nombre accesible «¡Pilas! 1 tarea vence en 25 minutos. Abrir avisos». | R27.2, R27.4, D-18 |
| AC-E5-19 | V = 1, P = 0, N = 0 | Ana abre «Mis tareas» | la Señal dice «¡VAMOS!» y «1 vencida». | R27.4, D-18 |
| AC-E5-20 | V = 3, P = 0, N = 1 | Ana abre «Mis tareas» | la Señal dice «¡SIN PÁNICO!» y «3 vencidas · 1 nueva» (3 o más vencidas manda sobre la mezcla). | R27.4, D-18 |
| AC-E5-21 | V = 1, P = 1 (25 min), N = 2 | Ana abre «Mis tareas» | la Señal dice «¡SIGAMOS!» y «1 vencida · 1 en 25 min · 2 nuevas». | R27.4, D-18 |
| AC-E5-22 | V = 0, P = 0, N = 1 | Ana abre «Mis tareas» | la Señal dice «¡NUEVA!» y «1 nueva»; con N = 2, «¡NUEVAS!» y «2 nuevas». | R27.4, D-18 |
| AC-E5-23 | V = 0, P = 2, N = 0 | Ana abre «Mis tareas» | la Señal dice «¡PILAS!» y «2 por vencer». | R27.4 |
| AC-E5-24 | la Señal visible | Ana la toca (o la activa con Enter o Espacio) | se abre el Panel de avisos, igual que con la Campana, y sus avisos quedan leídos. | R27.5, R26.4 |
| AC-E5-25 | V = 1 y N = 2, y Ana abrió el Panel | cierra el Panel | la Señal se recalcula: N = 0, sigue V = 1 y ahora dice «¡VAMOS!» y «1 vencida». El foco vuelve a la Señal. | R27.5, R27.6 |
| AC-E5-26 | solo N = 1 | Ana abre y cierra el Panel | la Señal desaparece; al recargar no vuelve. | R27.3, R27.5, D-18 |
| AC-E5-27 | P = 1 a 1 min de vencer | pasa 1 minuto con la app abierta | la tarea pasa a contar en V, no en P: la Señal dice «¡VAMOS!» y «1 vencida». | R27.6 |
| AC-E5-28 | una tarea recién asignada a Ana que ya está vencida y cuyo aviso no leyó | Ana abre «Mis tareas» | cuenta una sola vez, como vencida: «¡VAMOS!» y «1 vencida», no «¡SIGAMOS!». | R27.7 |
| AC-E5-29 | la Señal visible | se cuentan bloques sólidos morados en «Mis tareas» | hay uno solo: la Señal. Con Tab, su anillo de foco es tinta y va por dentro de la tarjeta. | D-08, D-10 |
| AC-E5-30 | la Señal con la frase «¡SIN PÁNICO!» y el detalle más largo | se mira a 320 px y a 360 px | la frase cabe en una línea; el detalle salta solo entre segmentos, sin cortar «1 en 25 min». | D-07, D-09 |

### Campana y Panel (R26)

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-E5-31 | 3 avisos sin leer | se ve el encabezado | la Campana muestra «3» y se anuncia «Avisos, 3 sin leer». | R26.3, D-17 |
| AC-E5-32 | 12 avisos sin leer | se ve el contador | dice «9+». | R26.3 |
| AC-E5-33 | 3 avisos sin leer | Ana abre el Panel | ve todos sus avisos del evento, del más reciente al más antiguo, cada uno con «Hoy · hh:mm»; el contador desaparece. Al cerrar y recargar, sigue en 0. | R26.1, R26.2, R26.4, D-17 |
| AC-E5-34 | 40 avisos en tres días, de los siete tipos guardados | Ana abre el Panel | ve los 40, sin paginar, cada uno con el título, el color y el icono de su tipo. | R26.1, R26.2 |
| AC-E5-35 | Ana sin avisos | abre el Panel | ve «Todavía no tienes avisos.» | R26.2 |
| AC-E5-36 | el Panel abierto desde la Campana | Ana pulsa Esc | el Panel se cierra y el foco vuelve a la Campana (si lo abrió la Señal, vuelve a la Señal). | DESIGN.md §7.10 |
| AC-E5-37 | Ana y Luis | Ana lee sus avisos | los avisos de Luis siguen sin leer (cada aviso es de un estudiante). | R26.4 |

### Casos borde

- **Aviso de una tarea que luego se archiva:** el aviso viejo sigue en el Panel con su texto original (instantánea en `avisos.datos`); al tocarlo no navega, porque la tarea ya no existe para el estudiante.
- **Asignar y retirar antes de que Ana abra la app:** recibe los dos avisos («Nueva tarea para ti» y «Ya no es tuya»); es lo que pasó. La tarea retirada no cuenta en N porque ya no está a su cargo.
- **Una tarea asignada que ya está vencida:** genera «Nueva tarea para ti» y, en la siguiente sincronización, «Tarea vencida». En la Señal cuenta solo como vencida (R27.7).
- **Reagendar una tarea completada (R14.3):** genera «Cambió la hora» para sus responsables; la tarea sigue Completada y no entra en la Señal.
- **Sin `pg_cron`:** si nadie abre la app, los avisos de próxima y vencida se crean en la siguiente apertura, con la hora de creación de ese momento. La Señal no depende de eso: V y P salen del estado de la tarea. Es aceptable para el demo; queda anotado para el cliente.

## Tabla de archivos

| Archivo | Capa | Qué hace |
| --- | --- | --- |
| `src/domain/notice/Notice.ts` | domain | Tipos de aviso y su instantánea de datos. |
| `src/domain/notice/urgencySignal.ts` | domain | `countUrgency`, `pickUrgencyPhrase`, `computeUrgencySignal` (R27.2–R27.7). |
| `src/application/ports/NoticeRepository.ts` | application | `listMine`, `countUnread`, `markAllRead`, `syncTimeNotices`. |
| `src/infrastructure/memory/MemoryNoticeRepository.ts`, `notices.ts` | infrastructure | Genera y guarda los avisos de R23 y R25 en el adapter de demo. |
| `supabase/migrations/007_avisos.sql` | base | Historial, RLS, generación dentro de las transacciones de tareas y RPC de sincronización y lectura. |
| `src/infrastructure/supabase/SupabaseNoticeRepository.ts`, `createSupabaseServices.ts` | infrastructure | Implementación y conexión del port en Supabase. |
| `src/ui/layout/StudentNoticesProvider.tsx`, `studentNoticesContext.ts` | ui | Estado único de avisos: sincroniza al abrir y cada 30–60 s; abre y cierra el Panel con foco de retorno. |
| `src/ui/layout/BellSlot.tsx` (+ `.css`) | ui | Campana y contador (§7.9). |
| `src/ui/components/notices/UrgencySignal.tsx`, `NoticesPanel.tsx`, `noticeView.ts` (+ `.css`) | ui | Señal (§7.8), Panel (§7.10) y vista de cada tipo de aviso. |
| `src/ui/components/Notice/` | ui | Aviso con ícono del color del borde (§7.7, D-16). |
| `src/ui/copy/notices.ts`, `urgencySignal.ts` | ui | Textos (spec 01 §4.4–4.6). |
| `src/domain/notice/urgencySignal.test.ts`, `src/ui/components/notices/notices.test.tsx`, `src/ui/copy/notices.test.ts` | tests | Señal por caso, Campana, Panel y textos. |

## Verificación

1. `npx vitest run src/domain/notice src/ui/components/notices src/ui/copy/notices.test.ts`.
2. Recorrido manual con el adapter en memoria como `ana.torres@ejemplo.edu` (`?reset-demo`): la Señal dice «¡SIGAMOS!» con «1 vencida · 1 en 25 min · 1 nueva» y la Campana «3»; tocar la Señal abre el Panel; al cerrarlo la Señal pasa a «¡SIGAMOS!» sin la nueva o a «¡VAMOS!», según los datos.
3. Aplicar `007_avisos.sql` después de `006` y probar con un administrador y dos estudiantes en el proyecto Supabase de pruebas.
4. D-08, D-10, D-16, D-17, D-18 y, a 360 px, que «¡SIN PÁNICO!» quepa en una línea (D-07, D-09).

## Resultados

Verificación de esta rama: typecheck, lint, diseño, build y 336 tests aprobados. Vite emitió
el aviso de tamaño del bundle. [Revisión adversarial](06-avisos-y-senal/revision-adversarial.md).

**Tests (2 dic, todos en verde):** `urgencySignal.test.ts` 12 · `notices.test.tsx` 20 · `copy/notices.test.ts` 8 → **40**, más la generación de avisos dentro de `memory.test.ts`.

| Criterios | Evidencia automatizada | Pendiente en Supabase |
| --- | --- | --- |
| AC-E5-01–06, 09–16 | Adapter en memoria y prueba local de PostgreSQL con las migraciones `000`–`007`. Se comprobaron los siete tipos, eventos de tareas, reintentos, límites de 31 y 30 minutos, vencimiento exacto y ausencia de avisos de retiro por baja. | Repetir los escenarios en el proyecto alojado y probar sincronizaciones simultáneas desde sesiones independientes. |
| AC-E5-07, 08 | Sin Campana ni Señal para el admin (`app.test.tsx`, `notices.test.tsx`); ícono del color del borde. | — |
| AC-E5-17–30 | Un test por frase, aparición y desaparición, apertura del Panel, recálculo de N y conteo único. «¡SIN PÁNICO!» cabe a 360 px (captura de trabajo del 1 dic). | — |
| AC-E5-31–37 | Pruebas del adapter y de la UI. En PostgreSQL local se verificaron RLS y aislamiento del marcado (AC-E5-37). | Confirmar persistencia tras recarga con dos sesiones del proyecto alojado. |

**Diseño:** D-16 a D-18 cubiertos por tests; D-08 comprobado en «Mis tareas» (un solo bloque morado). D-10 dentro de la Señal (anillo tinta por dentro) revisado en las capturas de trabajo.

La verificación en Chromium en modo memoria comprobó el panel, el contador, la Señal, Esc y el
retorno del foco a [1280](06-avisos-y-senal/capturas/verificacion-panel-1280.png),
[390](06-avisos-y-senal/capturas/verificacion-panel-390.png) y
[360 px](06-avisos-y-senal/capturas/verificacion-panel-360.png). La captura de 390 conserva la
estructura del wireframe con el tema oscuro y la lista real de demo.

**Capturas:**

| Pantalla | Ancho | Wireframe | Captura | ¿Coincide? |
| --- | --- | --- | --- | --- |
| Señal «¡SIGAMOS!» en Mis tareas | 390 | [wireframe](06-avisos-y-senal/wireframes/senal-390.png) | [captura](06-avisos-y-senal/capturas/senal-390.png) | Parcial: misma estructura; los datos de demo dan «¡SIGAMOS!» (1 vencida · 1 en 25 min · 1 nueva) y el wireframe dibuja «¡PILAS!». |
| Señal «¡SIN PÁNICO!» | 360 | [wireframe](06-avisos-y-senal/wireframes/senal-sin-panico-360.png) | [captura](06-avisos-y-senal/capturas/senal-sin-panico-360.png) | Sí: «¡SIN PÁNICO!» cabe en una línea a 360 px. Para lograr 3 vencidas se vencieron dos tareas más de Ana en el estado de demo. |
| Panel de avisos | 390 | [wireframe](06-avisos-y-senal/wireframes/panel-avisos-390.png) | [captura](06-avisos-y-senal/capturas/panel-avisos-390.png) | Parcial: el aviso vencido se titula «Tarea vencida» (wireframe: «Venció»); los datos de demo no incluyen «Ya no es tuya». |
| Panel de avisos | 1280 | [wireframe](06-avisos-y-senal/wireframes/panel-avisos-1280.png) | [captura](06-avisos-y-senal/capturas/panel-avisos-1280.png) | Sí |

## Pendientes

- **Juanda · back:** verificar la migración `007_avisos.sql` ya reportada como aplicada, junto con Auth, PostgREST y las sesiones concurrentes en Supabase alojado.
- Los avisos por tiempo se crean al abrir la app y durante su sincronización periódica. `pg_cron` sigue siendo opcional.
- `[DECISIÓN DE SPEC]` sin revisar: una tarea completada no cuenta como nueva aunque su aviso siga sin leer (spec 00 §3.2); los minutos de «Próxima a vencer» se cuentan desde que se creó el aviso.
- Supuestos S-15, S-21 y S-22 sin objeción en el demo; confirmarlos por escrito con el cliente.
