# Spec 07 · Navegación y marco

**Épica:** transversal (marco de todas las pantallas con sesión) · **Prioridad:** Must · **Estado:** Hecha el 2 de diciembre de 2026
**Versión:** 1.0 · **Fecha:** 2 de diciembre de 2026 · **Decisión:** Milo, 2 dic (reemplaza los enlaces de texto en el encabezado)
**Diseño:** DESIGN.md §6, §7.16 (Navegación), §7.17 (Íconos), D-24 a D-26 · **Textos:** spec 01 §2 · **Logo:** `docs/diseno/logo.md`
**Backlog:** [E1 · Acceso y usuarios, H-E1-5](../backlog/E1-acceso-y-usuarios.md)

**Alcance.** Cómo se pasa de una pantalla principal a otra. Hasta 1024 px, una barra de pestañas fija abajo, solo con íconos. Desde 1025 px, un sidebar persistente a la izquierda con ícono y texto. La Campana del estudiante se queda en el encabezado, arriba a la derecha, en todos los anchos. «Salir» va al pie del sidebar y, en celular, dentro de «Mi cuenta». El logo del Interact2Hack va arriba a la izquierda. La barra inferior se oculta en el detalle de tarea y en los formularios, que se vuelven con un enlace «‹ …».
**Fuera:** rail de íconos para tablet (se decidió usar la barra inferior hasta 1024 px), menús desplegables, navegación para pantallas sin sesión.

## Historias

- **H-E1-5.** Como estudiante en el celular, quiero cambiar entre «Mis tareas» y «Mi cuenta» con el pulgar, para no estirarme hasta la parte de arriba de la pantalla mientras camino por el campus.
- **H-E1-6.** Como administrador en la computadora, quiero un menú lateral siempre visible con el nombre de cada sección, para moverme entre el tablero y la gestión de estudiantes sin buscar.

## Reglas del PRD que cubre

[PRD §6](../prd/PRD.md#6-reglas-de-negocio): R1.1 y R1.2 (destinos por perfil), R19.1 (el estudiante no tiene «Tablero»), R23.5 y R27.1 (la Campana solo para estudiantes). Contexto de uso del PRD §1 y supuesto S-18 (estudiantes en el celular, administradores en computadora). La navegación no agrega reglas de negocio: es una decisión de diseño (DESIGN.md §4).

## Pantallas

Wireframes en [`07-navegacion/wireframes/`](07-navegacion/wireframes/) · capturas en [`07-navegacion/capturas/`](07-navegacion/capturas/).

| Pantalla | Ancho | Perfil | Qué se ve |
| --- | --- | --- | --- |
| Mis tareas con barra inferior | ≤ 1024 px | Estudiante | Logo arriba a la izquierda, Campana a la derecha; barra abajo con `list` (activo) y `person`. |
| Mis tareas con sidebar | ≥ 1025 px | Estudiante | Sidebar con logo, «Mis tareas» (activo), «Mi cuenta» y «Salir» al pie; Campana arriba a la derecha del contenido. |
| Tablero con barra inferior | ≤ 1024 px | Admin | Barra con `board` (activo), `people` y `person`; sin Campana. |
| Tablero con sidebar | ≥ 1025 px | Admin | Sidebar con «Tablero» (activo), «Estudiantes», «Mi cuenta» y «Salir». |
| Mi cuenta con «Salir» | ≤ 1024 px | Ambos | Botón de contorno «Salir» con ícono `sign-out` bajo la contraseña. |
| Detalle sin barra inferior | ≤ 1024 px | Estudiante | «‹ Mis tareas» arriba y la barra de acción fija abajo; sin barra de navegación. |

## Criterios DADO / CUANDO / ENTONCES

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-NAV-01 | un estudiante con sesión | ve la navegación | tiene dos destinos, «Mis tareas» y «Mi cuenta», en ese orden; nunca «Tablero» ni «Estudiantes». | R1.2, R19.1, D-24 |
| AC-NAV-02 | un administrador con sesión | ve la navegación | tiene tres destinos, «Tablero», «Estudiantes» y «Mi cuenta», y no hay Campana en ningún ancho. | R1.2, R23.5, D-24 |
| AC-NAV-03 | cualquier pantalla con sesión | se inspecciona el DOM | hay un solo `<nav aria-label="Principal">`; el destino de la pantalla actual tiene `aria-current="page"` y los demás no. | D-24 |
| AC-NAV-04 | una ventana de 390 px o de 800 px | se ve una pantalla principal | la navegación es una barra fija abajo, solo con íconos; cada ícono se anuncia con el nombre del destino. | D-24, D-25 |
| AC-NAV-05 | una ventana de 1280 px | se ve cualquier pantalla con sesión | la navegación es un sidebar de 264 px con ícono y texto en Sora 600 de 16 px y «Salir» al pie; nunca hay barra inferior. | D-26 |
| AC-NAV-06 | la barra inferior y el sidebar | se miden los destinos | cada uno mide al menos 44 × 44 px (60 px de alto en la barra). | D-25 |
| AC-NAV-07 | el destino activo | se inspecciona | tiene fondo `--color-nav-activo` con ícono y texto blancos; los inactivos van en `--color-texto-suave`. No cuenta como bloque morado (principio 2). | D-08, D-24 |
| AC-NAV-08 | una ventana de 390 px | se abre el detalle de una tarea, crear o editar tarea, o crear o editar estudiante | no hay barra inferior; arriba se ve el regreso («‹ Mis tareas», «‹ Tablero», «‹ Tarea» o «‹ Estudiantes») y la barra de acción fija del detalle queda visible. | D-26 |
| AC-NAV-09 | una pantalla con barra inferior | se llega al final del scroll | el último elemento del contenido se ve entero, no queda bajo la barra. | D-26 |
| AC-NAV-10 | una ventana de 1280 px en el detalle de tarea | se ve la barra de acción fija | empieza donde acaba el sidebar (a 264 px), no debajo de él. | DESIGN.md §7.16 |
| AC-NAV-11 | un estudiante en cualquier ancho | se ve el encabezado | la Campana está arriba a la derecha, fuera de la navegación. | R23.5, R27.1 |
| AC-NAV-12 | un usuario en una ventana de 1280 px | toca «Salir» en el sidebar | se cierra la sesión y llega a `/ingresar`. | R4.2 |
| AC-NAV-13 | un usuario en una ventana de 390 px | abre «Mi cuenta» y toca «Salir» | se cierra la sesión y llega a `/ingresar`. En 1280 px ese botón no aparece en «Mi cuenta». | R4.2 |
| AC-NAV-14 | cualquier pantalla, con o sin sesión | se ve la esquina superior izquierda | está el logotipo del Interact2Hack del brandboard del cliente, sin deformar ni recolorear, de al menos 96 px de ancho, como enlace al inicio con nombre accesible. | Brandboard del cliente, `docs/diseno/logo.md` |
| AC-NAV-15 | ventanas de 360, 390, 800 y 1280 px | se mide el ancho | `document.documentElement.scrollWidth` es igual al ancho de la ventana. | D-09 |

### Casos borde

- **Tablet de 800 px:** usa la barra inferior, no el sidebar (decisión de Milo, 2 dic).
- **Administrador en escritorio:** como no tiene Campana, el encabezado del contenido colapsa a 0 px de alto.
- **Pantallas sin sesión** (ingresar, recuperar, restablecer): solo llevan el logo; no hay navegación.
- **Lectores de pantalla en la barra inferior:** el texto del destino sigue en el DOM y solo se oculta a la vista; nunca con `display: none`.

## Tabla de archivos

| Archivo | Capa | Qué hace |
| --- | --- | --- |
| `src/ui/layout/navigation.ts` | ui | Destinos por perfil y `hidesBottomNav(pathname)`: la única lista de pantallas sin barra. |
| `src/ui/layout/MainNav.tsx` | ui | El `<nav>` único con destinos y «Salir». |
| `src/ui/layout/TopBar.tsx` | ui | Encabezado: logo a la izquierda y Campana a la derecha. |
| `src/ui/layout/AppShell.tsx`, `AppShell.css` | ui | Marco: decide si ocultar la barra (`data-bottom-nav`), un solo `<main>`, enlace «Saltar al contenido»; CSS de barra y sidebar con las medidas del marco (`--shell-*`). |
| `src/ui/layout/BackLink.tsx` (+ `.css`) | ui | Enlace «‹ …» de las pantallas sin barra. |
| `src/ui/layout/PublicLayout.tsx` | ui | Marco sin sesión, con el logo. |
| `src/ui/components/BrandLogo/BrandLogo.tsx` (+ `.css`) | ui | Logo del brandboard (PNG), alto fijo de 48 px que respeta el mínimo de 96 px de ancho. |
| `public/brand/interact2hack-logo.png`, `interact2hack-mark.png` | estáticos | Logotipo y monograma extraídos del brandboard del cliente. |
| `src/ui/components/Icon/Icon.tsx` | ui | Íconos nuevos `board`, `list`, `person`, `sign-out`, `save` con el mismo trazo. |
| `src/ui/pages/account/AccountPage.tsx` (+ `.css`) | ui | «Salir» en celular. |
| `src/ui/components/tasks-student/TaskDetailView.tsx` | ui | Ícono `save` en «Guardar avance». |
| `src/ui/pages/tasks/TaskFormPage.tsx`, `src/ui/pages/students/StudentFormPage.tsx` | ui | Enlaces de regreso de los formularios. |
| `src/ui/copy/common.ts` | ui | Nombres de los destinos, textos de regreso y `brandLink`. |
| `src/styles/tokens.css` | estilos | Tokens `--color-nav-activo` (#3A2F52) y `--texto-nav` (Sora 600 16 px). |
| `src/ui/layout/navigation.test.tsx`, `src/ui/components/BrandLogo/BrandLogo.test.tsx` | tests | Destinos, nombres accesibles, `aria-current`, rutas sin barra, regreso, «Salir», logo. |

## Verificación

1. `npx vitest run src/ui/layout src/ui/components/BrandLogo`.
2. `npm run check:design` (sin colores ni fuentes literales fuera de `tokens.css`).
3. Recorrido manual a 390, 800 y 1280 px como `ana.torres@ejemplo.edu` y `daniela.cruz@ejemplo.edu`: destinos, activo, Campana, «Salir» desde el sidebar y desde «Mi cuenta», detalle y formularios sin barra.
4. D-24, D-25 y D-26 en las herramientas del navegador; D-09 midiendo `scrollWidth`.

## Resultados

**Tests (2 dic, todos en verde):** `navigation.test.tsx` 20 · `BrandLogo.test.tsx` 4 → **24**.

| Criterios | Evidencia |
| --- | --- |
| AC-NAV-01–03, 08, 11–13 | Tests de `navigation.test.tsx`. |
| AC-NAV-04–07, 09, 10, 15 | Medido con Chrome headless el 2 dic: una sola `<nav>`; barra de 61 px (60 + línea) hasta 1024 px y sidebar de 264 px desde 1025 px; ítems de 60 px en la barra y 44 px en el sidebar; activo `rgb(58, 47, 82)`; sin scroll horizontal a 360, 390, 800, 1024 y 1280 px; la última franja no queda tapada; la barra de acción del detalle empieza a 264 px. |
| AC-NAV-14 | `BrandLogo.test.tsx` (texto alternativo y ancho mínimo) y captura de la app real a 390 y 1280 px. |

**Diseño:** D-24 a D-26 comprobados con las mediciones de arriba. El contraste del destino activo contra el fondo es 1.67:1 (el texto blanco sobre él, 12.29:1); queda como punto abierto en DESIGN.md §8.

**Capturas:**

| Pantalla | Ancho | Wireframe | Captura | ¿Coincide? |
| --- | --- | --- | --- | --- |
| Mis tareas con barra inferior (estudiante) | 390 | [wireframe](07-navegacion/wireframes/nav-estudiante-390.png) | [captura](07-navegacion/capturas/nav-estudiante-390.png) | Sí |
| Mis tareas con sidebar (estudiante) | 1280 | [wireframe](07-navegacion/wireframes/nav-estudiante-1280.png) | [captura](07-navegacion/capturas/nav-estudiante-1280.png) | Sí |
| Tablero con barra inferior (admin) | 390 | [wireframe](07-navegacion/wireframes/nav-admin-390.png) | [captura](07-navegacion/capturas/nav-admin-390.png) | Parcial: la quinta celda del Indicador ocupa toda la fila; la barra inferior y el destino activo coinciden. |
| Tablero con barra inferior (admin) | 800 | [wireframe](07-navegacion/wireframes/nav-admin-800.png) | [captura](07-navegacion/capturas/nav-admin-800.png) | Sí |
| Tablero con sidebar (admin) | 1280 | [wireframe](07-navegacion/wireframes/nav-admin-1280.png) | [captura](07-navegacion/capturas/nav-admin-1280.png) | Sí |
| Mi cuenta con «Salir» | 390 | [wireframe](07-navegacion/wireframes/cuenta-salir-390.png) | [captura](07-navegacion/capturas/cuenta-salir-390.png) | Parcial: «Salir» está donde dice el wireframe, pero la pantalla incluye el formulario de cambio de contraseña completo (ver spec 02). |
| Detalle sin barra inferior | 390 | [wireframe](07-navegacion/wireframes/detalle-sin-barra-390.png) | [captura](07-navegacion/capturas/detalle-sin-barra-390.png) | Sí: sin barra de navegación, con «‹ Mis tareas» y la barra de acción fija. |

## Pendientes

- **Milo · front (en standby):** el padding del logo «está raro» según el profesor en el demo (ver `docs/cliente/demo-2-dic.md` y `docs/deuda-tecnica.md`).
- **Milo · decisión:** contraste del destino activo contra el fondo (1.67:1). Alternativa documentada: `#6A5890` (3.34:1), que se parece más al morado de la Señal.
- **Ambos · docs:** DESIGN.md §7.16 todavía describe la marca como el texto «Staff · Interact2Hack»; hay que cambiarlo por el logo y agregarlo al brand board. Los textos de regreso de los formularios (`[DECISIÓN]`) ya están en la spec 01 §2.
- Las medidas del marco (`--shell-ancho-sidebar`, `--shell-marca-alto`, `--shell-nav-alto`) son variables locales de `AppShell.css`, no tokens. Si se reusan fuera del marco, pasan a `tokens.css`.
