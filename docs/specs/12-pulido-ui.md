# Spec 12 · Movimiento y pulido de la navegación

**Épica:** transversal (E3 ejecución, E5 avisos, marco común) · **Prioridad:** Should para la presentación final · **Estado:** implementada en `spec/12-pulido-ui` · revisión adversarial hecha · PR listo para revisión humana
**Versión:** 1.1 · **Fecha:** 13 de diciembre de 2026 (revisión adversarial y DT-20: 14 dic) · **Origen:** pedido de Milo (sesión del 13 dic): animaciones según el manual de marca del Interact2Hack y pulido del sidebar, la barra superior y los íconos de navegación, hechos con prisa el 2 dic
**Cambia:** DESIGN.md §5.4, §5.5, §7.5, §7.6, §7.10, §7.15 y §7.16 (versión 1.3); spec 01 §2, §3.2, §4.3, §5.1 y §5.4; spec 08 (tabla de pantallas). Extra DT-20: spec 00 §7, spec 02 (AC-E1-16 y 17), backlog E1, `supabase/README.md` y la migración 011
**Backlog:** [Pulido para la entrega final, H-PU-1 a H-PU-4](../backlog/E-pulido-entrega-final.md)

**Alcance.** Dos frentes:

1. **Movimiento.** Se prueba primero en un laboratorio aislado (`/__movimiento`, solo en desarrollo) y se aplica a la app lo que Milo aprobó ([decisiones L-01 a L-09](12-pulido-ui/decisiones-laboratorio.md)). Los esqueletos tienen la forma de lo que va a llegar. El detalle entra deslizándose y sale de la misma forma. La línea del paso se barre al marcarlo. El aviso «Avance guardado» flota sobre la barra. El diálogo y el Panel de avisos entran y salen animados. «Confirmar ejecución» destella dos veces y al completar la tarea hay una cascada lima. Con movimiento reducido, nada se anima.
2. **Navegación.** El logo recupera su zona de protección (DT-10). El destino activo gana un indicador que cumple contraste (DT-07) y sigue marcado en el detalle y en los formularios. El pie del sidebar dice quién tiene la sesión abierta.
3. **Acciones de arriba** (pedido de Milo tras revisar la primera versión). La Campana, «Crear tarea» y el botón de crear estudiante van siempre arriba a la derecha. Hasta 1024 px están en la fila del logo, como un «+» solo con el ícono. Desde 1025 px están a la altura del título, con texto: «Crear tarea» y «Nuevo». Desaparece la franja vacía del encabezado en escritorio.
4. **Caché de pantallas y scroll.** Las listas (Mis tareas, Tablero, Estudiantes) guardan en memoria lo último que cargaron. Al volver se pintan al instante, sin esqueletos, y recuperan su scroll. El detalle siempre empieza arriba.

**Fuera:** cambios de reglas de negocio, de datos o de backend, **salvo el extra de DT-20** (abajo), que cambia cómo responde la recuperación de contraseña y agrega una migración. Lo pidió Milo para la entrega del 14 dic; va en esta rama, separado por archivos.

**Extra en esta rama (pedido de Milo, 14 dic): DT-20, mitad del frontend.** La pantalla de recuperación ya no consulta si el correo existe y responde con el mismo aviso neutro siempre. La migración `011` elimina la RPC `correo_habilitado_para_recuperacion`; aplicarla en el proyecto alojado le toca a Juanda. Cambian AC-E1-16 y AC-E1-17 (spec 02) y los textos de la spec 01 §3.2.

## Historias

- **H-PU-1.** Como estudiante, quiero que la app me muestre con movimiento qué pasó (se abrió la tarea, se guardó, se completó), para entender el resultado de cada toque sin leer todo.
- **H-PU-2.** Como estudiante, quiero que la ayuda de la barra no cambie mientras marco pasos, para no distraerme con una frase que salta.
- **H-PU-3.** Como estudiante que respondió «Aún no», quiero que el botón «Confirmar ejecución» me llame la atención, para no olvidar confirmar.
- **H-PU-4.** Como persona del staff, quiero ver en la navegación dónde estoy y con qué cuenta entré, también dentro de una tarea o un formulario.

## Reglas del PRD que cubre

No cambia reglas del PRD. Respeta R11 y R12 (el diálogo de confirmación se mantiene, cambio 1 del cliente), R15.2 (la ayuda de una vencida), R23.5 y R27.1 (nada de avisos para el administrador).

Reglas de diseño que cambian (DESIGN.md v1.3, §11): §5.5 deja de prohibir las animaciones de entrada y los barridos, y se suman los tokens de movimiento. §7.15 pasa a esqueletos con forma y barrido. §7.16 suma el indicador del destino activo y el pie del sidebar. D-21 se amplía y se agregan D-27 a D-30.

## Decisiones aprobadas en el laboratorio

Milo las aprobó en el chat el 13 dic mientras revisaba `/__movimiento`. El detalle está en [`12-pulido-ui/decisiones-laboratorio.md`](12-pulido-ui/decisiones-laboratorio.md).

| Id | Decisión |
| --- | --- |
| L-01 | La ayuda de la barra del detalle no cambia mientras la tarea está abierta: «Con los {total} pasos marcados podrás confirmar la ejecución.» |
| L-02 | Duraciones de app (360 ms pantallas, 280 ms salidas, 450 ms barridos) con las curvas de la marca. |
| L-03 | Con movimiento reducido, todo aparece sin animación. |
| L-04 | Esqueletos con barrido en ola. |
| L-05 | «Avance guardado» flota sobre la barra de acción, con el barrido de la marca. |
| L-06 | «Confirmar ejecución» destella dos veces 1 s después de cerrar el diálogo (1000 / 250 / 150 ms, a blanco, escala 1,03). |
| L-07 | Se mantiene el diálogo; entra subiendo y sale bajando. |
| L-08 | La ayuda de una vencida sigue siendo «Venció a las {hh:mm}. Todavía puedes completarla.» |
| L-09 | Esqueletos con la forma de lo que va a aparecer: Franja, Aviso o detalle. |

## Pantallas

Los wireframes de esta spec son el laboratorio de movimiento, que sirvió de prototipo navegable antes de tocar la app: capturas en [`12-pulido-ui/wireframes/`](12-pulido-ui/wireframes/) (`lab-*.png`). Capturas de la app antes y después en [`12-pulido-ui/capturas/`](12-pulido-ui/capturas/).

| Pantalla | Ruta | Qué cambia |
| --- | --- | --- |
| Mis tareas / Tablero | `/mis-tareas`, `/tablero` | Esqueletos con forma de Franja y barrido; los grupos entran subiendo en orden. |
| Detalle de tarea | `/tareas/:id` | Entra desde la derecha al abrir una Franja y sale hacia la derecha con «‹ Mis tareas» / «‹ Tablero». Esqueleto con forma de encabezado y pasos; el contenido llega con un fundido. Empieza siempre arriba. |
| Checklist | `/tareas/:id` | Al marcar, la línea morada se retira hacia la derecha y el texto se tacha de a poco; al desmarcar vuelve. |
| Barra de acción | `/tareas/:id` | Ayuda fija (L-01). «Avance guardado» flota encima y se va solo. «Confirmar ejecución» destella dos veces tras «Aún no» o Esc. |
| Diálogo «¿Confirmar la ejecución?» | sobre `/tareas/:id` | Entra subiendo, sale bajando; el velo aparece y se va. |
| Tarea completada | `/tareas/:id` | Línea lima en cascada por los pasos; la insignia «Completada» entra con el barrido. |
| Panel de avisos | sobre cualquier pantalla del estudiante | Entra desde la derecha sin mover la página; esqueletos de aviso; los avisos entran subiendo en orden; sale hacia la derecha. |
| Navegación | todas las pantallas con sesión | Logo con zona de protección; indicador del activo; activo también en detalle y formularios; nombre y perfil al pie del sidebar; en escritorio, la línea bajo la marca solo en el sidebar (sin barra de encabezado, AC-12-12). |

## Criterios DADO / CUANDO / ENTONCES

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-12-01 | una tarea abierta de 4 pasos, no vencida | el estudiante marca pasos y guarda | la ayuda de la barra dice siempre «Con los 4 pasos marcados podrás confirmar la ejecución.»; con la tarea vencida dice «Venció a las {hh:mm}. Todavía puedes completarla.» | L-01, L-08, R15.2 |
| AC-12-02 | las pantallas del evento que cargan datos: Mis tareas, Tablero, detalle de tarea y Panel de avisos (Estudiantes y los formularios siguen con el esqueleto de Franja, ver Pendientes) | los datos todavía no llegan | se ven esqueletos con la forma de lo que va a llegar (Franja, encabezado y pasos, Aviso), con un barrido en ola, anunciados como «Cargando» | L-04, L-09, §7.15 |
| AC-12-03 | la lista del estudiante o el tablero | el usuario abre una Franja y luego toca «‹ Mis tareas» / «‹ Tablero» | el detalle entra desde la derecha y la lista se corre detrás; al volver, el detalle sale hacia la derecha. El sidebar, el encabezado y la barra inferior no se mueven. El detalle empieza arriba aunque la Franja estuviera al final de la lista | L-02 |
| AC-12-04 | el detalle de una tarea | el estudiante guarda | «Avance guardado» aparece sobre la barra de acción con un barrido y se va solo a los 3,2 s; los toques lo atraviesan. Si guardar falla, el error con «Reintentar» aparece arriba, como antes | L-05, H-17 |
| AC-12-05 | todos los pasos guardados y el diálogo abierto | el estudiante responde «Aún no» o pulsa Esc | el diálogo sale bajando, el foco vuelve a «Confirmar ejecución» y, 1 s después, el botón destella dos veces. Cada vez que se cierra el diálogo, se repite | L-06, L-07, D-15 |
| AC-12-06 | el diálogo abierto | el estudiante confirma | una línea lima recorre los pasos en cascada y la insignia «Completada» entra con el barrido. Al abrir una tarea que ya estaba completada no hay cascada | R11 |
| AC-12-07 | un estudiante | abre el Panel de avisos desde la Campana o la Señal | el panel entra desde la derecha sin desplazar la página, muestra esqueletos de aviso si los avisos no llegaron y los avisos entran subiendo en orden; al cerrar (×, Esc o fondo) sale hacia la derecha y el foco vuelve a quien lo abrió | §7.10, L-09 |
| AC-12-08 | el detalle de una tarea o un formulario | se mira la navegación | el destino de su sección (Mis tareas, Tablero o Estudiantes) se ve activo, con `aria-current="true"`; en su propia pantalla lleva `aria-current="page"` (D-24) | §7.16 |
| AC-12-09 | escritorio (desde 1025 px) | se mira el sidebar | el destino activo tiene un indicador de 3 px en `--color-accion` a la izquierda (5.98:1 contra el fondo); al pie se ven el nombre de la persona y su perfil («Administrador» o «Staff») encima de «Salir» | DT-07, §7.16 |
| AC-12-10 | cualquier ancho | se mira la marca | el logo mide 48 px de alto y ningún borde ni texto entra en su zona de protección (24 px en el sidebar, 16 px y sin línea en celular). En escritorio, la línea bajo la marca cierra la franja del sidebar y no hay barra de encabezado (AC-12-12) | DT-10, brandboard §02 |
| AC-12-12 | un administrador en el Tablero o en Estudiantes, o un estudiante con la Campana | se mira la pantalla | las acciones están arriba a la derecha: hasta 1024 px en la fila del logo, «Crear tarea» y el de estudiantes como un «+» de 52 × 52 px con nombre accesible «Crear tarea» / «Nuevo estudiante»; desde 1025 px a la altura del título, con texto «Crear tarea» / «Nuevo». Sin franja vacía de encabezado en escritorio | D-08, WCAG 2.5.3 |
| AC-12-13 | un estudiante que bajó por «Mis tareas» | abre una tarea y vuelve con «‹ Mis tareas» | durante la transición la lista de atrás se queda en el scroll donde estaba; el detalle empieza arriba; al volver, la lista aparece sin esqueletos (lo último cargado, que se actualiza por detrás) y en el mismo scroll | spec 12 |
| AC-12-14 | cualquier pantalla con sesión (Mi cuenta, Estudiantes, formularios, Tablero, Mis tareas) | se entra a la pantalla | sus bloques entran subiendo uno tras otro, igual en todas; lo que llega después del esqueleto entra igual | L-02 |
| AC-12-15 | un usuario en el detalle de una tarea abierto desde la lista | vuelve con el botón atrás del mouse, el gesto o botón atrás de Android, o el atrás del navegador | el detalle sale hacia la derecha y la lista vuelve desde detrás, igual que con «‹ Mis tareas» / «‹ Tablero»; con «adelante» del navegador el detalle entra desde la derecha | L-02 |
| AC-12-11 | `prefers-reduced-motion: reduce` | se recorre todo lo anterior | nada se anima: el detalle, el diálogo y el panel aparecen en su sitio, los esqueletos no tienen barrido y no hay destello | L-03, D-21 |

## Casos borde

- **Navegador sin View Transitions** (Firefox anterior a la 144): la navegación entre lista y detalle es instantánea, como antes. Lo demás funciona igual.
- **El diálogo se vuelve a abrir a mitad de la salida:** el cierre pendiente se cancela (`closeAfterExit`).
- **Esc dos veces seguidas** sin un toque en medio: Chrome puede cerrar el diálogo en seco sin dejar animar la salida. El dueño se entera por el evento `close` y el foco vuelve igual.
- **Pestaña en segundo plano:** si `animationend` no llega, el aviso flotante se quita igual a los 600 ms de empezar la salida.
- **Fijos y `transform`:** ninguna animación deja un `transform` aplicado en un ancestro de la barra de acción. El detalle solo se funde con opacidad y el deslizamiento usa View Transitions, que capturan la barra aparte.

## Tabla de archivos

| Archivo | Cambio |
| --- | --- |
| `src/styles/tokens.css` | Tokens de movimiento (§5.5 v1.3) y su versión en 0 con movimiento reducido; `--degradado-carga`. |
| `src/styles/motion.css` (nuevo) | Keyframes compartidos y la transición lista ⇄ detalle (`::view-transition-*`). |
| `src/main.tsx` | Importa `motion.css`. |
| `src/ui/motion/screenTransition.ts` (nuevo) | `markTransition`: sentido de la transición en `<html data-transicion>`. |
| `src/ui/motion/useHistoryDirection.ts` (nuevo) y su test | Sentido de la transición cuando se navega por el historial (atrás del mouse, de Android o del navegador): compara `history.state.idx`. Se usa en `AppShell`. |
| `src/ui/components/ScreenState/Skeletons.tsx` (nuevo), `ScreenState.tsx`, `ScreenState.css` | Esqueletos con forma (`shape`: strip, notice, detail) y barrido. |
| `src/ui/components/ChecklistItem/ChecklistItem.css` | Línea morada barrida y marca con transición (solo cuando cambia). |
| `src/ui/components/Dialog/closeAfterExit.ts` (nuevo), `Dialog.tsx`, `Dialog.css` | Salida animada antes de `close()`, Esc animado, `onClosed`. |
| `src/ui/components/notices/NoticesPanel.tsx`, `NoticesPanel.css` | Entrada y salida laterales, `preventScroll`, esqueletos de aviso, avisos escalonados. |
| `src/ui/components/tasks-student/TaskDetailView.tsx`, `FeedbackToast.tsx` (nuevo), `ConfirmDialog.tsx`, `ChecklistSection.tsx`, `TaskDetailHeader.tsx`, `TaskDetail.css` | L-01, aviso flotante, destello, cascada, fundido, enlace de regreso con transición. |
| `src/ui/components/TaskStrip/TaskStrip.tsx` | Enlace con transición «adelante». |
| `src/ui/components/tasks-student/StudentTaskGroups.css`, `board/BoardSection.css` | Grupos que entran subiendo. |
| `src/ui/pages/tasks/TaskDetailPage.tsx` | Esqueleto del detalle. |
| `src/ui/copy/execution.ts`, `src/ui/copy/common.ts` | Quita `bar.allMarked` y `bar.readyToConfirm` (L-01); agrega `nav.roles`. |
| `src/ui/layout/AppShell.tsx`, `AppShell.css`, `MainNav.tsx`, `navigation.ts` | Zona del logo, indicador, sección activa, pie del sidebar, encabezado sin barra en escritorio (por encima del sidebar para no tapar el logo), `ScrollRestoration`, `useHistoryDirection`. |
| `src/ui/components/BrandLogo/BrandLogo.tsx` | Logo a 48 px (el tamaño documentado en `docs/diseno/logo.md`). |
| `src/app/screenCache.ts` (nuevo); `useMyTasks.ts`, `useBoardTasks.ts`, `useStudentList.ts` | Caché de pantallas en memoria por sesión (stale-while-revalidate, sin librería). |
| `src/ui/layout/TopActions.tsx` (nuevo), `TopBar.tsx`; `BoardPage.tsx`, `StudentsPage.tsx`; `copy/students.ts` | Acciones de arriba con un portal al encabezado; «Nuevo» y «Nuevo estudiante». |
| `src/infrastructure/supabase/SupabaseAuthService.ts`, `src/infrastructure/memory/MemoryAuthService.ts` y su README, `src/application/errors.ts`, `src/ui/pages/auth/RecoverPasswordPage.tsx`, `src/ui/copy/auth.ts`, `supabase/migrations/011_recuperacion_sin_enumeracion.sql` (nuevo); tests `memory.test.ts`, `e1.test.tsx`; specs 00 §7, 01 §3.2, 02 y backlog E1 | DT-20 (extra): recuperación sin consulta previa del correo, aviso neutro, fuera `correo_no_reconocido` y la RPC. |
| `src/test/setup.ts` (nuevo), `vite.config.ts` | Doble de `window.scrollTo` para jsdom. |
| Tests: `TaskDetailPage.test.tsx`, `navigation.test.tsx`, `components.test.tsx`, `src/app/screenCache.test.ts` (nuevo), `src/ui/motion/useHistoryDirection.test.tsx` (nuevo) | AC-12-01, 03, 04, 05, 06, 08, 09, 12, 13, 15; esqueletos; `closeAfterExit`; caché tras archivar. |
| Revisión adversarial: `src/app/screenCache.ts` (`clear` y generación); `useTaskDetail.ts`, `AdminTaskActions.tsx`, `ReopenTaskAction.tsx`, `TaskFormPage.tsx`, `StudentFormPage.tsx`, `StudentsPage.tsx`; `DisableStudentDialog.tsx`; `closeAfterExit.ts`, `Dialog.css`, `NoticesPanel.css`; `TaskDetailView.tsx`; `ChecklistItem.css`; `tokens.css` y `ScreenState.css`, `TaskDetail.css`; `supabase/README.md` | Caché vaciado tras cada escritura, diálogo de baja estable al salir, salida sin toques ni teclado (`inert`), aviso flotante tras el diálogo, cascada solo al confirmar, tachado con colores forzados, tokens `--alto-paso`, `--lado-casilla`, `--ancho-lectura` y `--ancho-hueso-*`, orden de despliegue de la 011 ([informe](12-pulido-ui/revision-adversarial.md)). |
| `docs/diseno/logo.md` | Al día: logo solo (sin «STAFF»), franjas de 96 y 80 px. |
| `DESIGN.md`, `docs/diseno/brand-board.html`, `docs/specs/01-pantallas-y-textos.md`, `docs/specs/08-guardar-y-confirmar.md`, `docs/deuda-tecnica.md`, backlog y tablero | Documentación de los cambios. |

## Verificación

1. `npm run typecheck`, `npm run lint`, `npm run check:design`, `npm test` y `npm run build`.
2. En el navegador (adapter en memoria, `ana.torres@ejemplo.edu` y `daniela.cruz@ejemplo.edu`), a 1280, 390 y 360 px: el flujo completo del estudiante (abrir, marcar, guardar, «Aún no», destello, confirmar, volver), el Panel de avisos, y el detalle y el formulario del administrador.
3. Con `prefers-reduced-motion: reduce` emulado: ninguna animación con duración mayor que 0 (D-21).

## Resultados

Verificado el 13 dic de 2026, y otra vez el 14 dic tras la revisión adversarial, contra el servidor de desarrollo con el adapter en memoria (Edge sin interfaz, Playwright).

| Comprobación | Resultado |
| --- | --- |
| typecheck, lint, check:design | ✅ sin errores ni violaciones |
| `npm test` y `npm run build` | ✅ 375 de 375 en 31 archivos (20 tests nuevos en la spec); el build termina y no incluye el laboratorio (solo el aviso de tamaño del bundle, que ya estaba) |
| Revisión adversarial | ✅ 14 hallazgos: 11 aceptados (2 en parte) y 2 rechazados con su razón ([informe](12-pulido-ui/revision-adversarial.md)). Verificado en Edge: con el diálogo abierto no hay aviso flotante; al cerrar con «Aún no» el diálogo sale `inert` y sin toques, aparece «Avance guardado» y el foco queda en «Confirmar ejecución» |
| AC-12-01 | ✅ la ayuda es la misma antes de marcar, con todo marcado y tras guardar |
| AC-12-02 | ✅ esqueletos de Franja, de detalle y de aviso (`lab-k2`, `lab-k3`; app en `capturas/despues`) |
| AC-12-03 | ✅ `data-transicion` «adelante» y «atras»; captura a 90 ms con el detalle entrando y la lista detrás (`t-abrir-90.png`); el detalle abre con `scrollY` 0 aunque la Franja estaba a 657 px |
| AC-12-04 | ✅ aviso flotante visible tras guardar (3,2 s) y ya retirado a los 3,5 s; el error queda arriba con «Reintentar» (test) |
| AC-12-05 | ✅ tras Esc el diálogo está cerrado, el foco está en «Confirmar ejecución» y las dos animaciones del destello empiezan a los 1000 y 1400 ms |
| AC-12-06 | ✅ cascada lima y barrido de la insignia (`m-celebra-350ms.png`); una tarea ya completada no celebra (test) |
| AC-12-07 | ✅ el panel pasa de x = 337 a 0 en ~300 ms con `scrollX` 0; al cerrar con Esc sale (x = 128 a mitad) y el foco vuelve a la Campana |
| AC-12-08 | ✅ «Mis tareas: true» en `/tareas/t-stand`; «Tablero: true» en `/tareas/t-mentorias` y `/tareas/nueva`, a 1280 y 360 |
| AC-12-09 | ✅ indicador y pie con «Ana Torres · Staff» y «Daniela Cruz · Administrador» (`est-_tareas_t-stand-1280.png`, `adm-_tablero-1280.png`) |
| AC-12-10 | ✅ franja de 96 px en escritorio, con la línea solo bajo la marca; 80 px sin línea en celular. Corregido el 14 dic: con las acciones de arriba, el sidebar tapaba el logo en escritorio (el encabezado y el sidebar tenían el mismo `z-index`); ahora el encabezado va encima y `elementFromPoint` sobre el logo devuelve la imagen (`v2/`, capturas de escritorio retomadas) |
| AC-12-11 | ✅ con movimiento reducido, `document.getAnimations()` no devuelve ninguna animación con duración mayor que 0; el panel aparece en x = 0 y se cierra en el acto |
| AC-12-12 | ✅ escritorio: el título y los botones comparten el centro (y = 50 px), «Crear tarea» 202 × 52 y «Nuevo» 143 × 52; 390 y 360: «+» de 52 × 52 en la fila del logo (y = 14 en un encabezado de 80); la Campana igual (tests y `v2/`) |
| AC-12-13 | ✅ la ida muestra la lista detrás en su scroll (`ida-390.png`); el detalle abre en 0; la vuelta recupera 600 → 600 a 1280; sin esqueletos al volver (test) |
| AC-12-14 | ✅ al entrar a «Mi cuenta» corren 6 animaciones de entrada escalonadas |
| AC-12-15 | ✅ con `page.goBack()` a 390 y 1280, `data-transicion` = «atras» y corren `sale-derecha` y `vuelve-de-detras`; con `goForward()`, «adelante» (`v2/atras-navegador-*.png`, tests de `useHistoryDirection`) |
| DT-20 (extra) | ✅ en `/recuperar`, a 390 y 1280, `nadie@ejemplo.edu` y `ana.torres@ejemplo.edu` muestran el mismo aviso «Revisa tu correo» sin alertas; tests de `e1` y del adapter en memoria |
| D-09 | ✅ sin scroll horizontal a 360 y 390 px en todas las pantallas recorridas |

**Corrección (14 dic):** en Chrome para Android la lista ⇄ detalle no se deslizaba. En táctil (`pointer: coarse`) ya no se usan View Transitions: el deslizamiento es CSS (`motion.css`, `screenTransition.ts`, `TaskStrip.tsx`, `TaskDetailHeader.tsx`). Typecheck, `check:design` y 375 tests pasan.

## Pendientes

- Probar el deslizamiento en un Android real (la causa en Chrome no se confirmó).

- **Caché de pantallas, lo que falta:** el detalle de tarea y el Panel de avisos todavía cargan con esqueletos cada vez. Los cambios que hace **otra persona** (otro administrador, otro responsable) se ven al volver a la lista en cuanto llega lo fresco: un instante con lo anterior, como cualquier stale-while-revalidate. Las escrituras propias ya vacían el caché.
- **Esqueletos de fila y de formulario** (hallazgo 10, rechazado por ahora): Estudiantes, los formularios y `EditPlacesDialog` siguen con el esqueleto de Franja.
- **Literales que quedan:** `AssigneePicker.css` (28 px, anterior a esta spec) podría usar `--lado-casilla`; el laboratorio usa sus propios literales (solo desarrollo). Las variables `--shell-*` y `LOGO_HEIGHT_PX` siguen en DT-08.
- **Script de Playwright:** las verificaciones visuales se corrieron con scripts de la sesión que no están en el repo. Si el equipo quiere repetirlas, conviene llevarlos a `scripts/` (por decidir con Milo).
- **Decisión de Milo:** dónde va la Campana del estudiante en escritorio en pantallas sin fila de título propia. Hoy queda arriba a la derecha, a la altura del enlace «‹ Mis tareas» del detalle (DESIGN.md §6 no lo dice).
- **Revisión humana** del PR ([pr.md](12-pulido-ui/pr.md)).
- **Juanda:** publicar el frontend y después aplicar la migración 011 en el proyecto alojado (DT-20).
- El laboratorio `/__movimiento` sigue en el código como referencia, solo en desarrollo (no entra al build). Se puede borrar cuando el equipo lo decida.
