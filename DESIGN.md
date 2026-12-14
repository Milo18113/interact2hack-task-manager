# DESIGN.md · Organización del staff del Interact2Hack

Sistema de diseño **«Señal de staff»**, versión 1.3 (13 de diciembre de 2026). Los cambios respecto a la 1.0, 1.1 y 1.2 están en §11.

Este archivo es la fuente de verdad de cómo se **ve** y se **comporta** la interfaz de la herramienta de organización del staff. No define funcionalidad: qué hace la herramienta lo dice el PRD (`docs/prd/PRD.md`). Cuando una tarea toque la interfaz, el agente lee este archivo antes de escribir código.

El sistema extiende la identidad oficial **Señal Neón v1.0** del Interact2Hack (`docs/fuentes/Interact2Hack-Brandboard.html`) a una herramienta de trabajo. Donde el brandboard decide, este archivo lo sigue; donde no decide (estados de una tarea, componentes de la herramienta), la decisión es del equipo y queda marcada como **[SUPUESTO]**.

## 1. Cómo se usa este archivo

| Pregunta | Respuesta |
| --- | --- |
| ¿Quién lo lee? | El equipo y el agente que construye la interfaz en el Avance 3. |
| ¿Qué decide? | Tokens (color, tipografía, espaciado, radios, movimiento), layout, componentes con sus estados, accesibilidad y reglas de estilo. |
| ¿Qué no decide? | Reglas de negocio, flujos ni datos. Eso vive en el PRD y en las specs. |
| ¿Cómo se relaciona con una spec? | La spec cita tokens y componentes **por su nombre** (`--color-vencida`, «Franja de tarea»). No copia valores. |
| ¿Cómo se cambia? | Se edita este archivo y el archivo de tokens en el mismo commit. El brand board (`docs/diseno/brand-board.html`) se vuelve a generar desde aquí; si no coinciden, manda este archivo. |
| ¿Qué pasa si choca con una spec? | Gana la spec en lo que hace la herramienta; gana este archivo en cómo se ve. Si la duda persiste, se pregunta antes de implementar. |

El proceso que llevó a estas decisiones está en `docs/diseno/`: brief (`docs/diseno/brief.md`), tres direcciones (`docs/diseno/direcciones/`), elección (`docs/diseno/criticas/01-eleccion.md`), crítica y auditoría de Impeccable (`docs/diseno/criticas/02-critique.md`, `docs/diseno/criticas/03-audit.md`) y hallazgos aceptados y rechazados (`docs/diseno/criticas/04-hallazgos.md`, citados aquí como H-xx).

## 2. Brief

- **Personalidad:** bold, calls-to-action, understandable (digerible y legible).
- **Referente:** un pizarrón con una lista de pendientes, al estilo de Google Tasks. Como metáfora, no como estilo esqueumorfista: superficie oscura, texto claro de alto contraste, y cada tarea como un **renglón** que se abre.
- **Quién lo usa:** administradores desde una computadora, creando tareas y siguiendo el tablero; estudiantes del staff desde el celular, moviéndose por el campus durante los tres días del hackathon, con conexión a internet (PRD §1, S-18).
- **Restricción del cliente:** «Se debe mantener la identidad visual del Interact2Hack» (Avance 1, Extras).

## 3. Principios

1. **El negro manda.** Toda pantalla parte de `--color-fondo`. No hay modo claro: la identidad es oscura por diseño (brandboard §13).
2. **Una sola señal morada por pantalla.** Como máximo un bloque sólido morado: la Señal de urgencia o la acción principal. Si hay dos, ninguna destaca (brandboard, principio 2). El fondo del ítem activo de la navegación (`--color-nav-activo`, §7.16) es un morado apagado y gris, otro tono: **no cuenta** como bloque morado y puede convivir con la Señal o con el botón primario. Tampoco cuenta el indicador de 3 px del mismo ítem (`--color-accion`, §7.16): es una línea, no un bloque.
3. **Lima = ahora.** El lima marca lo que está en curso: la insignia «En ejecución», el contador de avisos sin leer y el anillo de foco. Nunca como fondo de áreas grandes.
4. **Nunca solo color.** Todo estado lleva texto e icono. El color refuerza; no informa por sí solo.
5. **Lo que falta destaca, lo hecho se apaga.** Pendiente en morado o blanco; completado en gris (H-07, H-21).
6. **Lo que se abre parece contenedor.** Cada tarea de una lista es una franja con borde arriba y abajo y un «›» (brief).
7. **Esquinas rectas, sin sombras.** Radio 0 en todo. Las únicas formas curvas son los círculos de indicadores (brandboard §5).

## 4. Decisiones de diseño

| Decisión | Por qué |
| --- | --- |
| Dirección «Señal»: lenguaje de cartel del evento, con títulos en Big Shoulders y cifras grandes | Se distingue de otras herramientas de tareas, es fiel a la marca, muestra la información de forma jerárquica y se siente como el hub del Interact2Hack (`01-eleccion.md`). |
| Tema oscuro único | Lo exige el brandboard («Modo claro: no se ofrece»). El contraste alto del blanco sobre negro (20.54:1) también resiste el uso en exteriores. |
| La tarjeta morada es la **Señal de urgencia**, no «tu próxima tarea» ni un resumen de novedades | «Tu próxima tarea» coronaba una tarea mientras otra vencida quedaba debajo, contra R18 y R19 (H-06). El resumen de Novedades que la reemplazó en la 1.0 duplicaba el Panel de avisos con otra lógica de conteo (desde el último «Entendido» frente a los no leídos), así que sus tipos pasaron a ser avisos (R25). La Señal cuenta lo urgente (vencidas, próximas a vencer y nuevas sin leer) sin destacar ninguna tarea, así que la lista conserva el orden del PRD (R27; cambio del 1 dic, §11). |
| Franjas en lugar de tarjetas con borde completo | Cada tarea se entiende como un renglón propio que se abre para ver el detalle y el checklist (descripción: «ingresar al detalle de la tarea»). |
| Fecha en palabras a la izquierda, hora a la derecha | «Hoy», «Mañana», «En 3 días», «Venció» se leen más rápido que una fecha durante un evento de tres días; la hora queda grande y alineada para comparar (H-02). |
| Insignias sólidas para lo que pide atención, contorno para lo que espera | Vencida y próxima a vencer en relleno; Pendiente y No asignada en contorno. El lima de «En ejecución» sigue «Lima = ahora» (H-04, rechazado el cambio). |
| Rojo `#FF6B6B` y ámbar `#FFC857` para vencida y próxima a vencer `[SUPUESTO]` | El brandboard no define estados de tarea. Son los mismos tonos que el brandboard usa para marcar lo incorrecto y las advertencias, y cumplen contraste sobre negro (7.40:1 y 13.35:1). |
| Borde de control al 40 % de blanco `[SUPUESTO]` | El borde de marca al 14 % da 1.37:1 y no cumple el 3:1 para controles. El 14 % queda solo para bordes decorativos. |
| Sobre morado, todo va en tinta pura | El texto atenuado y el foco lima no cumplen contraste sobre morado (H-08, H-09). |
| Navegación: barra de pestañas inferior solo con íconos hasta 1024 px y sidebar persistente con ícono y texto desde 1025 px (§7.16) | El estudiante usa el celular, muchas veces con una sola mano en movimiento: los destinos al alcance del pulgar y sin texto ocupan poco. El administrador trabaja en una pantalla ancha, donde un sidebar siempre visible libera el encabezado y deja leer el nombre de cada destino. Una barra de pestañas con tres destinos como máximo no necesita menú desplegable. |
| El sidebar usa Sora 600 en sentencia, no Big Shoulders en mayúsculas | Los destinos son texto de navegación que se escanea, no un titular; Sora se lee mejor a 16 px y deja a Big Shoulders para los titulares (§5.3). |
| Las acciones de la pantalla van arriba a la derecha, no entre los destinos | La Campana, «Crear tarea» y el botón de crear estudiante son cosas que se hacen, no pantallas a las que se «va»: abren un panel o un formulario. Siempre están en la esquina superior derecha: hasta 1024 px en la fila del logo y desde 1025 px a la derecha del título, sin barra de encabezado (decisión de Milo, 13 dic; §6). |
| «Salir» al pie del sidebar y, en celular, dentro de «Mi cuenta» | Una barra de pestañas solo con destinos evita tocar «Salir» sin querer; el sidebar tiene espacio de sobra. |
| El relleno del ítem activo es un morado apagado (`--color-nav-activo`), no `--color-accion` | La Señal y el botón primario son los bloques morados intensos (principio 2); el relleno del activo se distingue sin competir con ellos. |
| El ítem activo lleva además un indicador de 3 px en `--color-accion` | El relleno solo da 1.67:1 contra el fondo, por debajo del 3:1 que WCAG 1.4.11 pide a un indicador de estado (DT-07). La línea da 5.98:1 contra el fondo y 3.58:1 contra el relleno, así que el estado ya no depende solo del relleno. Es una línea, no un bloque: no compite con la Señal ni cuenta como bloque morado (principio 2). |
| El logotipo mide 48 px de alto y conserva su zona de protección | El brandboard del cliente pide 96 px de ancho como mínimo y un margen X, igual al alto del «2», sin texto ni bordes. A 48 px de alto el ancho es ≈ 102 px y X ≈ 19 px; la franja de la marca de 96 px (escritorio) y el encabezado de 80 px sin línea (celular y tablet) lo respetan (DT-10, DT-12; §7.16). |
| Movimiento de la marca con duraciones de app | El brandboard §10 define las curvas y la idea de «entrar subiendo, en orden»; sus duraciones (0,8 y 0,9 s, 32 px, 110 ms de escalonado) son de una landing. En una herramienta que se usa muchas veces seguidas, las de la app son más cortas (360, 280 y 450 ms, 16 px, 45 ms): el movimiento dice qué pasó sin hacer esperar (L-02, pedido de Milo del 13 dic; §5.5). |
| Esqueletos con la forma de lo que va a llegar, con barrido en ola | La pantalla no salta cuando llegan los datos y el estudiante ya ve qué viene (Franja, Aviso, encabezado y pasos). Es el barrido de la marca aplicado al «Cargando» (L-04, L-09; §7.15). |
| La ayuda de la barra de acción no cambia al marcar ni al guardar | La frase cambiaba con cada paso y distraía a quien estaba marcando. Con una sola («Con los {total} pasos marcados podrás confirmar la ejecución.») lo único que cambia al avanzar es el botón (L-01, L-08; §7.6). |
| «Avance guardado» flota sobre la barra de acción y se va solo | Arriba quedaba lejos del pulgar y del botón recién tocado. Flotando sobre la barra se ve donde ya se mira y sale solo. Los errores con «Reintentar» siguen arriba porque piden una acción (L-05; §7.6). |
| «Confirmar ejecución» destella dos veces tras «Aún no» | El diálogo de confirmación se mantiene (cambio 1 del cliente, L-07). Tras «Aún no» o Esc, el destello llama la atención sobre el botón para que no se olvide confirmar (L-06; §7.6). |
| Sin librería de estilos ni de componentes | El sistema es pequeño; las variables CSS bastan y la interfaz no hereda la apariencia genérica de un framework. |

## 5. Tokens

Todos los tokens viven en un único archivo de tokens (por ejemplo `src/styles/tokens.css`, o el que fije la spec), dentro de `:root`. Ningún otro archivo escribe un color, una fuente o un tamaño literal.

### 5.1 Color: base

| Token | Valor | Uso |
| --- | --- | --- |
| `--color-fondo` | `#050307` | Fondo de toda pantalla (negro de marca) |
| `--color-superficie` | `#0E0A14` | Franjas, avisos, campos, panel de avisos |
| `--color-superficie-hover` | `rgba(164, 108, 251, 0.08)` | Fondo de una franja al pasar el cursor |
| `--color-texto` | `#FFFFFF` | Texto principal |
| `--color-texto-suave` | `rgba(255, 255, 255, 0.64)` | Texto secundario, metadatos, ayudas |
| `--color-borde` | `rgba(255, 255, 255, 0.14)` | Bordes decorativos, separadores, pasos completados |
| `--color-borde-control` | `rgba(255, 255, 255, 0.40)` | Borde de campos, casillas y franjas (elementos que se tocan) |
| `--color-accion` | `#A46CFB` | Botón primario, Señal de urgencia, enlaces, pasos pendientes, indicador de 3 px del destino activo |
| `--color-sobre-accion` | `#0B0612` | Texto e iconos sobre `--color-accion` y sobre los rellenos de estado (tinta de marca) |
| `--color-nav-activo` | `#3A2F52` | Fondo del ítem activo de la navegación (§7.16): morado apagado y gris, más oscuro que `--color-accion` para no competir con la Señal ni con el botón primario. Texto e ícono encima en `--color-texto` (12.29:1). El indicador de 3 px que lo acompaña va en `--color-accion` (3.58:1 sobre este fondo). No cuenta como bloque morado (principio 2) |
| `--color-ahora` | `#5CF000` | Contador de avisos sin leer, hover del botón primario |
| `--color-foco` | `#5CF000` | Anillo de foco sobre fondo, superficie y `--color-nav-activo` |
| `--color-foco-sobre-accion` | `#0B0612` | Anillo de foco dentro de superficies moradas (H-09) |
| `--degradado-progreso` | `linear-gradient(90deg, var(--color-accion), var(--color-ahora))` | Barra de avance del checklist (el brandboard lo reserva para progreso) |
| `--degradado-carga` | `linear-gradient(90deg, transparent, var(--color-borde), transparent)` | Banda del barrido de los esqueletos (§7.15): una franja del borde decorativo que cruza el hueco. Es gris y transparente: el degradado morado-lima sigue reservado al progreso |

### 5.2 Color: estados de una tarea (PRD R8 y R16)

Cada estado tiene su token de rol. Los rellenos llevan texto `--color-sobre-accion` (tinta).

| Estado | Token | Valor | Cómo se usa en la insignia | Icono |
| --- | --- | --- | --- | --- |
| No asignada | `--color-no-asignada` | `rgba(255, 255, 255, 0.64)` | Contorno punteado `--color-borde-control`, texto en este color | Persona tachada |
| Pendiente | `--color-pendiente` | `#FFFFFF` | Contorno de 2 px y texto en este color | Reloj |
| En ejecución | `--color-ejecucion` | `#5CF000` | Relleno; texto tinta | Reproducir |
| Completada | `--color-completada` | `rgba(255, 255, 255, 0.14)` | Relleno; texto `--color-texto` | Marca de verificación |
| Vencida | `--color-vencida` | `#FF6B6B` `[SUPUESTO]` | Relleno; texto tinta | Triángulo de alerta |
| Próxima a vencer (marca, no estado) | `--color-proxima` | `#FFC857` `[SUPUESTO]` | Relleno; texto tinta; lleva el tiempo restante | Reloj de arena |

### 5.3 Tipografía

| Token | Valor |
| --- | --- |
| `--fuente-display` | `"Big Shoulders Display", "Arial Narrow", sans-serif` (solo peso 900) |
| `--fuente-texto` | `"Sora", "Segoe UI", sans-serif` (pesos 400 y 600) |

Big Shoulders va siempre en mayúsculas y **nunca por debajo de 24 px** ni en párrafos (brandboard §4).

**Las fuentes van autoalojadas**, nunca desde Google Fonts ni otro CDN: el brand board y la herramienta no dependen de servicios externos para verse bien con la conectividad del evento. Los archivos `.woff2` (subsets latin y latin-ext) y sus licencias SIL OFL 1.1 viven en `docs/diseno/fonts/`; la app usa una copia en `public/fonts/` y declara los `@font-face` en el archivo de tokens. Sora es variable: un solo archivo cubre los pesos 400 y 600.

| Nivel | Fuente · tamaño / alto de línea · peso | Uso |
| --- | --- | --- |
| `--texto-cifra` | Display · 64 / 0.85 · 900 (44 en celular) | Números del Indicador del tablero |
| `--texto-pantalla` | Display · 40 / 0.9 · 900 | Título de la pantalla («Mis tareas», título en el detalle) |
| `--texto-senal` | Display · 36 / 0.92 · 900 | Frase de la Señal de urgencia («¡PILAS!») |
| `--texto-hora` | Display · 32 / 1 · 900 | Hora de vencimiento en la franja |
| `--texto-tarea` | Display · 28 / 0.95 · 900 | Título de la tarea en la franja; numeral del checklist |
| `--texto-aviso` | Display · 24 / 1 · 900 | Título de un aviso; título de sección del panel |
| `--texto-base` | Texto · 16 / 1.6 · 400 | Texto de lectura, pasos del checklist, campos (nunca menos de 16 px en campos) |
| `--texto-boton` | Texto · 15 / 1 · 600, mayúsculas, +0.08 em | Botones |
| `--texto-nav` | Texto · 16 / 1.2 · 600, sentencia | Destinos del sidebar (§7.16) |
| `--texto-meta` | Texto · 14 / 1.4 · 400 | Lugar, responsables, ayudas, texto de avisos (H-03) |
| `--texto-kicker` | Texto · 12 / 1.2 · 600, mayúsculas, +0.2 em | Rótulos: títulos de grupo («Vencidas · 1»), etiquetas de campo |
| `--texto-insignia` | Texto · 12 / 1 · 600, mayúsculas, +0.14 em | Insignias de estado |

### 5.4 Espaciado, radios y bordes

| Token | Valor |
| --- | --- |
| `--espacio-1` … `--espacio-8` | 4, 8, 12, 16, 24, 32, 48, 64 px (base 4, brandboard §5) |
| `--radio` | 0 en todo |
| `--radio-circulo` | 50 %, solo para el contador de avisos y el punto de estado |
| `--borde-componente` | 2 px |
| `--borde-fino` | 1 px (separadores) |
| `--borde-paso` | 3 px (borde superior de cada paso del checklist; indicador del destino activo, §7.16) |
| `--borde-aviso` | 6 px (borde izquierdo del aviso) |
| `--alto-progreso` | 4 px |
| `--alto-tactil` | 44 px mínimo |
| `--alto-boton` | 52 px: alto de los botones; el botón de solo ícono mide 52 × 52 px (§7.1) |
| `--alto-paso`, `--lado-casilla` | 60 px de alto mínimo del paso del checklist y 28 px de lado de su casilla (§7.5); los usa también su esqueleto (§7.15) |
| `--ancho-lectura` | 720 px: ancho máximo del detalle de tarea (§7.6) y de su esqueleto |
| `--ancho-hueso-kicker`, `--ancho-hueso-insignia` | 120 y 104 px: huesos del esqueleto de la Franja con ancho propio (§7.15) |
| `--sombra-flotante` | `0 18px 60px rgba(0, 0, 0, 0.6)`, solo para el diálogo de confirmación y el panel de avisos en escritorio |

### 5.5 Movimiento

Es el movimiento del brandboard §10 («entrar subiendo, en orden», barridos, nada de rebotes) con duraciones de app, más cortas que las de la marca (L-02, spec 12): una herramienta de trabajo se usa muchas veces seguidas y el movimiento debe decir qué pasó sin hacer esperar. `--curva` es la `--i2h-ease` de la marca y `--curva-barrido` es su `--i2h-ease-wipe`. La curva lineal solo sirve para progreso y cuentas regresivas. No hay rebotes ni sobreimpulso.

| Token | Valor | Uso |
| --- | --- | --- |
| `--duracion-ui` | 200 ms | Hover, foco, marca de la casilla |
| `--curva` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entradas y transiciones de interfaz (= `--i2h-ease`) |
| `--curva-barrido` | `cubic-bezier(0.7, 0, 0.2, 1)` | Barridos y salidas (= `--i2h-ease-wipe`) |
| `--duracion-pantalla` | 360 ms | Una pantalla o un panel que entra |
| `--duracion-salida` | 280 ms | Una pantalla, panel, diálogo o aviso que sale |
| `--duracion-barrido` | 450 ms | Barridos: línea del paso, aviso flotante, indicador del destino activo, insignia que entra |
| `--duracion-entrada` | 420 ms | Bloques que entran subiendo |
| `--duracion-carga` | 1600 ms | Un ciclo del barrido de los esqueletos |
| `--escalonado` | 45 ms | Retraso entre un bloque y el siguiente al entrar en orden |
| `--distancia-entrada` | 16 px | Cuánto suben los bloques al entrar |
| `--destello-espera` | 1000 ms | Espera antes del destello de «Confirmar ejecución» |
| `--destello-duracion` | 250 ms | Duración de cada destello |
| `--destello-pausa` | 150 ms | Pausa entre los dos destellos |
| `--destello-escala` | 1.03 | Cuánto crece el botón en el destello |

La marca usa 32 px de subida, 0,8 s, 110 ms de escalonado y 0,9 s en los barridos (brandboard §10); la herramienta usa 16 px, 420 ms, 45 ms y 450 ms.

**Qué se mueve y cómo**

| Qué | Cómo |
| --- | --- |
| Lista ⇄ detalle de tarea | View Transitions. Al abrir, el detalle entra desde la derecha (`--duracion-pantalla`, `--curva`) y la lista se corre −20 % con opacidad 0.4. Al volver, lo inverso, con `--curva-barrido` y `--duracion-salida`. Solo se mueve el contenido: el sidebar, el encabezado y la barra inferior quedan quietos. La barra de acción sube con su pantalla, sin deslizarse de lado. **El sentido lo decide cómo se navega, no solo qué enlace se toca:** el enlace «‹ Mis tareas» o «‹ Tablero», el botón atrás del navegador, el botón atrás del mouse y el gesto o botón atrás de Android hacen la misma transición de regreso (el detalle sale hacia la derecha); abrir una Franja y el botón adelante del navegador hacen la de ida. En un navegador sin View Transitions el cambio es instantáneo. |
| Bloques de cada pantalla | Entran subiendo (`--distancia-entrada`, `--duracion-entrada`, `--curva`) en orden, con `--escalonado` entre uno y el siguiente. |
| Esqueletos | Barrido en ola (§7.15). |
| Paso del checklist (§7.5) | La línea morada se retira hacia la derecha al marcar y crece al desmarcar; el tachado aparece de a poco y la marca de la casilla crece. Es una transición: al abrir una tarea con pasos ya marcados no se anima. |
| Aviso «Avance guardado» (§7.6) | Flota sobre la barra de acción, con barrido de entrada y de salida, y se va solo a los 3,2 s. Los toques lo atraviesan. Los errores con «Reintentar» siguen arriba. |
| Diálogo (§7.6) | Entra subiendo y sale bajando; el velo aparece y se va. |
| Panel de avisos (§7.10) | Entra desde la derecha y sale hacia la derecha; los avisos entran subiendo en orden. |
| «Confirmar ejecución» (§7.6) | Destella dos veces, `--destello-espera` después de «Aún no» o Esc: pasa a `--color-texto` y crece a `--destello-escala`. No va a lima porque el hover del primario ya es lima (§7.1). |
| Tarea completada (§7.6) | Una línea lima (`--color-ejecucion`) recorre los pasos en cascada y la insignia «Completada» entra con el barrido. |
| Indicador del destino activo (§7.16) | Crece al activarse (`--duracion-barrido`). |

**Movimiento reducido.** Con `prefers-reduced-motion: reduce` todo aparece en su sitio, sin animación (L-03, brandboard §10): las duraciones de interfaz, pantalla, salida, barrido y entrada, el escalonado y la distancia de entrada pasan a 0; la duración del destello pasa a 0 y su escala a 1; y los esqueletos pierden el barrido y quedan quietos. El detalle, el diálogo y el Panel de avisos aparecen en su sitio (D-21). Ningún significado depende del movimiento (principio 4).

**Fijos y `transform`.** Ninguna animación deja un `transform` aplicado en un ancestro de la barra de acción fija: el `transform` convertiría a ese ancestro en el bloque contenedor del elemento fijo y la barra se desplazaría junto con el contenido. Por eso el detalle solo se funde con opacidad y el deslizamiento lista ⇄ detalle usa View Transitions, que capturan la barra aparte (D-27).

## 6. Layout

| Ancho | Comportamiento |
| --- | --- |
| Hasta 640 px (celular del estudiante) | Una columna, márgenes laterales `--espacio-4`. Encabezado de 80 px, sin línea inferior: el logo a la izquierda y las acciones de la pantalla a la derecha («Acciones de arriba», abajo); el título de la pantalla va dentro del contenido. **Barra de navegación inferior, fija y solo con íconos** (§7.16). Lista de franjas agrupadas por estado. La acción principal del detalle va a ancho completo en una barra de acción fija (H-19); en el detalle y en los formularios la barra de navegación se oculta. El Indicador del tablero pasa a 2 columnas. |
| 641 a 1024 px | Igual que en celular: encabezado de 80 px arriba y barra de navegación inferior de íconos; márgenes laterales `--espacio-6`. Cuadrícula del tablero a 2 columnas; Indicador a 3 columnas. |
| Más de 1024 px (escritorio del administrador) | **Sidebar persistente a la izquierda** de 264 px (§7.16), con el logo arriba y, al pie, el nombre y el perfil de la persona y «Salir»; no hay barra inferior **ni barra de encabezado**. El contenido ocupa el resto, con un contenedor de 1200 px máximo y márgenes `--espacio-6`. Las acciones de la pantalla quedan a la derecha de su título, en su misma fila («Acciones de arriba», abajo). Indicador a 5 columnas sobre el tablero; franjas en cuadrícula de 3 columnas por sección. La barra de acción fija del detalle empieza donde acaba el sidebar. |

**Acciones de arriba.** Las acciones de una pantalla van siempre en la esquina superior derecha: la Campana del estudiante, «Crear tarea» en el Tablero y el botón de crear estudiante en Estudiantes (decisión de Milo, 13 dic; spec 12). Cambia dónde y cómo se dibujan según el ancho, no cuántas hay.

| Acción | Hasta 1024 px: en la fila del logo, en el encabezado | Desde 1025 px: a la derecha del título, en su misma fila | Nombre accesible |
| --- | --- | --- | --- |
| Campana (estudiante, §7.9) | Ícono `bell` con su contador | Igual | «Avisos, {n} sin leer» |
| Crear tarea (Tablero) | Botón primario **cuadrado de 52 × 52 px, solo con el ícono `plus`** | Botón primario con el ícono `plus` y el texto «Crear tarea» | «Crear tarea» |
| Crear estudiante (Estudiantes) | Botón primario cuadrado de 52 × 52 px, solo con el ícono `plus` | Botón primario con el ícono `plus` y el texto «Nuevo» | «Nuevo estudiante» (contiene el texto visible «Nuevo», WCAG 2.5.3) |

- Sigue habiendo **un solo botón primario por pantalla** (D-08). La Campana no es un botón primario. Con el Tablero vacío no se muestra «Crear tarea» arriba: el botón del estado vacío es el único primario.
- La Campana no es un destino de la navegación (§7.16).
- Los textos y nombres accesibles están en `docs/specs/01-pantallas-y-textos.md` §2.
- Criterio: D-30.

Ninguna pantalla hace scroll horizontal a 390 px ni a 360 px (H-10). Las columnas usan `minmax(0, 1fr)` para que el contenido no las ensanche.

**Espacio para la navegación.** Hasta 1024 px, el contenido deja abajo el alto de la barra más el área segura del dispositivo, para que la barra fija no tape el final de la página. Desde 1025 px, el contenido se desplaza el ancho del sidebar. En las pantallas sin barra (detalle y formularios) no se reserva ese espacio, pero sí el de la barra de acción fija cuando la hay.

**Orden de las listas.** El tablero agrupa por estado en el orden de R19: Vencidas, En ejecución, Pendientes, No asignadas, Completadas. La lista del estudiante usa el mismo orden (R18). Dentro de cada grupo, primero lo más cercano al momento actual (R20). Cada grupo lleva un título en `--texto-kicker` y `--color-accion` con su conteo: «VENCIDAS · 1».

## 7. Componentes

### 7.1 Botón

| Variante | Fondo | Texto | Borde | Hover |
| --- | --- | --- | --- | --- |
| Primario | `--color-accion` | `--color-sobre-accion` | — | Fondo `--color-ahora` |
| Secundario | transparente | `--color-accion` | 2 px `--color-accion` | Fondo `--color-accion`, texto tinta |
| Sobre morado | `--color-sobre-accion` | `--color-texto` | — | Texto `--color-ahora` |
| Peligro | transparente | `--color-vencida` | 2 px `--color-vencida` | Fondo `--color-vencida`, texto tinta |
| Deshabilitado | transparente | `--color-texto-suave` | 2 px punteado `--color-borde-control` | — |

- Alto 52 px, `--texto-boton`, un verbo claro («Confirmar ejecución», «Guardar cambios», «Asignar», «Reintentar»).
- Puede llevar un ícono de §7.17 a la izquierda del texto, decorativo (`aria-hidden`): «Guardar cambios» usa `save`, «Salir» usa `sign-out`, «Crear tarea» usa `plus`.
- **Botón de solo ícono:** variante cuadrada de 52 × 52 px (`--alto-boton`) para las acciones de arriba hasta 1024 px («Crear tarea», «Nuevo estudiante»; §6). Lleva solo el ícono `plus`, decorativo, y **siempre** un nombre accesible (`aria-label`), porque no tiene texto visible. Sigue siendo el botón primario de su pantalla.
- Un solo botón primario por pantalla, y cuenta como el bloque morado de esa pantalla (principio 2).
- Deshabilitado: usa `aria-disabled="true"`, sigue siendo enfocable y muestra el motivo en texto cerca, asociado con `aria-describedby` («Faltan 3 pasos por marcar», R11.1; H-12).

### 7.2 Campo de formulario

- Etiqueta arriba, en `--texto-kicker` y `--color-accion`; si es opcional lo dice: «Observaciones · opcional» (R13.1).
- Campo con fondo `--color-superficie`, borde 2 px `--color-borde-control`, texto `--texto-base` (16 px), alto mínimo `--alto-tactil`. El área de observaciones mide al menos 96 px.
- Texto de ejemplo (`placeholder`) en `--color-texto-suave` con opacidad 1 (8.18:1); el color por defecto del navegador da 4.3:1 y no cumple.
- Ayuda debajo en `--texto-meta` y `--color-texto-suave` («Las ven todos los responsables de la tarea»).
- Error: borde y mensaje en `--color-vencida`, mensaje debajo del campo y enlazado con `aria-describedby`.
- Foco: anillo de 3 px `--color-foco` con 2 px de separación.
- El formulario del administrador para crear o editar una tarea usa estos mismos campos: título, fecha y hora, lugar o aula, más el Editor de pasos (§7.12) y el Selector de responsables (§7.13) (R6).
- En una tarea En ejecución, el título y los pasos aparecen en solo lectura con el motivo debajo de cada control o grupo. La fecha, la hora, el lugar y el Selector de responsables siguen habilitados (R14.6).

### 7.3 Insignia de estado

Bloque rectangular (radio 0) con icono + texto en `--texto-insignia`, relleno y contorno según §5.2. El texto es siempre visible; el icono es decorativo (`aria-hidden="true"`).

- **Próxima a vencer** se suma a la insignia del estado y lleva el tiempo restante en dos partes: «Próxima:» y «25 min». Cada parte no se corta por dentro (`white-space: nowrap`); si las dos no caben en una línea, «25 min» baja **entera** a la línea siguiente (H-05). Aparece solo cuando faltan 30 minutos o menos (R16).
- Sobre un bloque morado, las insignias se invierten: relleno tinta con texto del color del estado.

### 7.4 Franja de tarea

Es el renglón de una lista: la lista del estudiante y el tablero del administrador usan el mismo componente.

- **Contenedor:** fondo `--color-superficie`, borde de 2 px `--color-borde-control` **solo arriba y abajo**, sin bordes laterales. Separación de `--espacio-3` entre franjas.
- **Enlace:** toda la franja es un `<a href>` al detalle de la tarea; su nombre accesible es el título (H-11).
- **Indicador de apertura:** «›» de 28 px en `--color-texto-suave`, centrado verticalmente a la derecha (H-20).
- **Contenido, de arriba abajo:**
  1. Insignias: estado y, si aplica, «Próxima: 25 min».
  2. Título en `--texto-tarea`, cortado a 3 líneas en la lista (H-18).
  3. Lugar (icono de ubicación) y responsables (icono de personas) en `--texto-meta` y `--color-texto-suave`.
  4. Barra de avance de 4 px con `--degradado-progreso`.
  5. Fila de vencimiento: **a la izquierda la fecha en palabras**, a la derecha la hora en `--texto-hora` (H-02).

**Fecha en palabras:** «Hoy», «Mañana», «En 3 días» (n ≥ 2) o «Venció». En el tablero del administrador lleva el avance entre paréntesis: «Mañana (2 de 5)». En la lista del estudiante el avance va en la barra y en el detalle.

| Estado de la franja | Qué cambia |
| --- | --- |
| Normal | Como arriba |
| Hover | Fondo `--color-superficie-hover`; «›» en `--color-accion` |
| Foco | Anillo `--color-foco` alrededor de toda la franja |
| Vencida | Bordes superior e inferior en `--color-vencida`; la hora en `--color-vencida`; la fecha dice «Venció» |
| Completada | Fondo transparente; título y hora en `--color-texto-suave`; barra en `--color-borde` (H-21) |

### 7.5 Ítem de checklist

- Fila completa tocable (la etiqueta envuelve la casilla), alto mínimo 60 px.
- Numeral del paso («01», «02»…) en `--texto-tarea` a la izquierda; texto del paso en `--texto-base`; casilla de 28 × 28 px a la derecha, borde 2 px `--color-borde-control`.
- **Pendiente:** borde superior de 3 px en `--color-accion` y numeral en `--color-accion` (H-07). La línea morada es una capa sobre el borde que se barre: al marcar se retira hacia la derecha y deja a la vista el borde `--color-borde`; al desmarcar vuelve a crecer (§5.5). En reposo se ve como un borde de 3 px.
- **Completado:** borde superior en `--color-borde`, numeral y texto en `--color-texto-suave`, texto tachado, casilla rellena de `--color-texto` con la marca en tinta. El tachado aparece de a poco y la marca de la casilla crece al marcar; al abrir una tarea que ya tenía pasos marcados no se anima nada (§5.5).
- Foco: el anillo se dibuja en la casilla.
- Arriba de la lista, el avance en texto: «2 de 5 pasos».

### 7.6 Detalle de tarea y confirmación

Pantalla del estudiante al abrir una franja.

- **Encabezado:** insignias, título en `--texto-pantalla`, y debajo lugar, fecha en palabras con la hora («Hoy · 10:00») y responsables.
- **Descripción:** si existe, aparece después de los responsables y antes del checklist. Usa un rótulo de sección, texto `--texto-base` y ajuste de línea para texto largo.
- **Cuerpo:** Ítems de checklist y el campo de Observaciones.
- **Barra de acción fija** (la navegación se oculta hasta 1024 px, §7.16, y desde 1025 px la barra empieza donde acaba el sidebar): una acción a ancho completo con su ayuda arriba. Mientras falten pasos o haya cambios sin guardar, muestra «Guardar cambios» con `save`. Con todo marcado y guardado muestra «Confirmar ejecución» con `check`. Los textos están en la spec 01 §4.3.
- **Ayuda de la barra (L-01, L-08):** no cambia mientras la tarea está abierta. Siempre dice «Con los {total} pasos marcados podrás confirmar la ejecución.», con o sin pasos marcados y con o sin cambios guardados: lo único que cambia al avanzar es el botón. La tarea Vencida dice «Venció a las {hh:mm}. Todavía puedes completarla.» (R15.2), que tampoco cambia al marcar, y la Completada dice quién confirmó (R11.4).
- **Regreso:** enlace «‹ Mis tareas» (estudiante) o «‹ Tablero» (administrador) arriba del encabezado de la tarea, en todos los anchos. Volver por el historial (atrás del navegador, del mouse o de Android) hace la misma transición que el enlace (§5.5).
- **Confirmar (R11, R12):** al guardar con todos los pasos marcados aparece un diálogo (radio 0, borde superior 2 px `--color-accion`, `--sombra-flotante` en escritorio): «¿Confirmar la ejecución? Se marcará como completada para Ana Torres y Luis Mena. Quedará registrada a tu nombre.» Botones: «Confirmar ejecución» (primario) y «Aún no» (secundario). El foco entra al diálogo y `Esc` lo cierra (H-01). Entra subiendo y sale bajando, y el velo aparece y se va (§5.5). Con «Aún no» o `Esc`, el foco vuelve a la acción de la barra, que pasa a «Confirmar ejecución».
- **Destello de «Confirmar ejecución» (L-06):** `--destello-espera` después de «Aún no» o `Esc`, el botón destella dos veces (`--destello-duracion` cada una, con `--destello-pausa` entre las dos): su fondo pasa a `--color-texto` y crece a `--destello-escala`, sin rebote. No va a lima porque el hover del primario ya es lima (§7.1). Se repite cada vez que se cierra el diálogo sin confirmar, y el botón queda esperando a que lo toquen.
- **Éxito:** el Aviso de tipo «hecho» es un **aviso flotante** (L-05): dice quién confirmó y a qué hora («Completaste «Check-in de participantes» · 14:02»; S-05). Lo mismo vale para «Avance guardado». Flota sobre la barra de acción, entra con el barrido de la marca (`--duracion-barrido`, `--curva-barrido`), se va solo a los 3,2 s con otro barrido y los toques lo atraviesan para no tapar los últimos pasos. Los errores con «Reintentar» (§7.15) no flotan: siguen arriba. Al confirmar, una línea lima recorre los pasos en cascada y la insignia «Completada» entra con el barrido (§5.5); al abrir una tarea que ya estaba completada no hay cascada.

### 7.7 Aviso

Bloque con fondo `--color-superficie`, borde izquierdo de 6 px en el color del tipo, icono de 20 px **en el mismo color que el borde**, título en `--texto-aviso` y texto en `--texto-meta` y `--color-texto-suave`.

| Tipo (regla) | Título | Color del borde y del icono | Icono | Texto de ejemplo |
| --- | --- | --- | --- | --- |
| Tarea nueva (R23.1) | «Nueva tarea para ti» | `--color-ejecucion` (lima) | Reproducir | «Preparar el desayuno del sábado» · Cafetería del campus · Mañana 07:30 |
| Próxima a vencer (R23.2) | «Próxima a vencer» | `--color-proxima` (ámbar) | Reloj de arena | «Check-in de participantes» vence en 25 min · faltan 3 pasos |
| Vencida (R23.3) | «Tarea vencida» | `--color-vencida` (rojo) | Triángulo de alerta | «Preparar la sala de mentorías del Reto 02» venció a las 08:30. Todavía puedes completarla. |
| Completada por otro responsable (R25.1) | «Completada por otra persona» | `--color-borde-control` (gris) | Marca de verificación | Sofía Ruiz completó «Repartir kits de bienvenida» · 08:52 |
| Cambio de hora (R25.2) | «Cambió la hora» | `--color-accion` (morado) | Reloj | «Check-in de participantes» ahora vence hoy a las 10:00 |
| Cambio de lugar (R25.2) | «Cambió el lugar» | `--color-accion` (morado) | Ubicación | «Charla inaugural» ahora es en el Aula 101 |
| Cambio de hora y lugar (R25.2) | «Cambió la hora y el lugar» | `--color-accion` (morado) | Reloj | «Charla inaugural» ahora vence hoy a las 11:00 en Aula 101 |
| Te retiraron (R25.3) | «Ya no es tuya» | `--color-accion` (morado) | Persona tachada | Te retiraron de «Montar el audio del teatro» |
| Tarea reabierta (R14.5) | «Tarea reabierta» | `--color-ejecucion` (lima) | Reproducir | Se reabrió «Repartir kits de bienvenida». |
| Tarea archivada (R25.4) | «Ya no es tuya» | `--color-accion` (morado) | Caja de archivo | Se archivó «Montar el audio del teatro». Ya no aparece en tu lista. |
| Hecho (confirmaste tú) | «Completaste la tarea» | `--color-ejecucion` (lima) | Marca de verificación | «Check-in de participantes» · confirmada por ti a las 09:52 |

Los nueve primeros tipos se guardan y forman el Panel de avisos (R26.1). «Completaste la tarea» es la respuesta inmediata a tu propia acción: se muestra en la pantalla del detalle, como aviso flotante sobre la barra de acción (§7.6), y no se guarda. Los títulos y textos exactos están en `docs/specs/01-pantallas-y-textos.md`.

Se anuncian con `role="status"`; el de tarea vencida con `role="alert"`.

### 7.8 Señal de urgencia

El único bloque morado de «Mis tareas». Cuenta lo urgente de las tareas del estudiante (vencidas, próximas a vencer y nuevas sin leer) sin destacar ninguna tarea, así que la lista conserva el orden del PRD (R27, H-06). Solo para estudiantes (R27.1). Reemplaza a la tarjeta de Novedades de la 1.0 (§11).

- **Cuándo aparece:** arriba de los grupos de «Mis tareas», solo si hay al menos una tarea vencida, una próxima a vencer o una nueva sin leer (R27.3). Sin urgencia no se muestra y no deja hueco.
- **Qué cuenta:** cada tarea cuenta **una sola vez**, en su tipo más urgente: vencida, luego próxima a vencer, luego nueva (R27.7). Así los números del detalle suman las tareas que el estudiante tiene que mirar.
- **Es un botón:** toda la tarjeta es un `<button type="button">` que abre el Panel de avisos (§7.10), igual que la Campana (R27.5). Ancho completo, radio 0, sin borde, relleno `--espacio-5` arriba y abajo y `--espacio-4` a los lados; alto mínimo `--alto-tactil`.
- **Color:** fondo `--color-accion`; frase, detalle e indicador en `--color-sobre-accion` puro, sin opacidad (H-08).
- **Contenido:** a la izquierda, la **frase** en `--texto-senal` (Big Shoulders 900, 36 px, mayúsculas) y debajo la **línea de detalle** en Sora 600 de 15 px. A la derecha, «›» de 28 px centrado verticalmente: el mismo indicador de apertura de la Franja (principio 6).
- **Frase y detalle:** la frase depende de la urgencia (cinco casos: «¡SIN PÁNICO!», «¡SIGAMOS!», «¡VAMOS!», «¡PILAS!», «¡NUEVA!» / «¡NUEVAS!»), y el detalle nombra solo lo que no es cero: «1 vencida · 1 en 25 min · 2 nuevas». Las condiciones y los textos exactos están en `docs/specs/01-pantallas-y-textos.md` (Señal de urgencia); este archivo no los repite.
- **Saltos de línea:** cada segmento del detalle no se corta por dentro (`white-space: nowrap`); si no caben en una línea, el salto va solo entre segmentos, como «Próxima: 25 min» (H-05). La frase más larga, «¡SIN PÁNICO!», cabe en una línea a 320 px.
- **Hover:** el «›» se desplaza 4 px a la derecha (`--duracion-ui`, `--curva`; sin movimiento con `prefers-reduced-motion`). El fondo no cambia: el lima no va en áreas grandes (principio 3).
- **Foco:** anillo de 3 px en `--color-foco-sobre-accion` **por dentro** de la tarjeta (`outline-offset: -6px`). Por fuera quedaría tinta sobre `--color-fondo`, sin contraste; por dentro queda sobre morado (5.83:1, H-09).
- **Nombre accesible:** frase, detalle en palabras completas y destino, p. ej. «¡Pilas! 1 tarea vence en 25 minutos. Abrir avisos» (texto exacto en la spec 01).
- **Actualización:** se recalcula al cargar «Mis tareas», al volver de un detalle, al cerrar el Panel de avisos y cada minuto, porque las próximas a vencer cambian con el reloj (R27.6). Al abrir el panel, las nuevas pasan a leídas y dejan de contar; las vencidas y las próximas siguen.

### 7.9 Campana y contador

- Icono de campana de 24 px en `--color-texto`, con área tocable de 44 × 44 px. Solo para estudiantes (R26). Va arriba a la derecha, como todas las acciones de la pantalla («Acciones de arriba», §6): en la fila del logo hasta 1024 px y a la derecha del título desde 1025 px. No forma parte de la navegación (§7.16).
- Contador de no leídos: círculo de 20 px mínimo en `--color-ahora`, número en `--color-sobre-accion` (Sora 600, 12 px), sobre la esquina superior derecha de la campana. Más de 9 se muestra como «9+». Con 0 no se muestra.
- Nombre accesible con el conteo: `aria-label="Avisos, 3 sin leer"`.

### 7.10 Panel de avisos

- Se abre desde la Campana o desde la Señal de urgencia (§7.8). En celular ocupa toda la pantalla; en escritorio es un panel lateral de 400 px con `--sombra-flotante`. **Entra desde la derecha** (`--duracion-pantalla`, `--curva`) y **sale hacia la derecha** (`--duracion-salida`, `--curva-barrido`); el velo aparece y se va. La página de atrás no se mueve.
- Encabezado «AVISOS» en `--texto-aviso` y botón de cerrar (×) de 44 × 44 px.
- Lista de Avisos (§7.7) del evento completo, con los tipos de R23 y R25, **del más reciente al más antiguo**, cada uno con su hora arriba en `--texto-meta` («Hoy · 09:42»). Al abrir el panel los avisos quedan leídos y el contador vuelve a 0.
- Cargando: esqueletos de aviso (§7.15); al llegar los avisos, entran subiendo en orden (`--escalonado`, §5.5).
- Vacío: «Todavía no tienes avisos.»
- Al abrir, el foco va al título del panel **sin desplazar la página** (`preventScroll`): con el panel todavía fuera de la pantalla, el navegador movería toda la interfaz. `Esc`, el fondo o la × lo cierran y el foco vuelve al control que lo abrió (la Campana o la Señal de urgencia).

### 7.11 Indicador del tablero de cumplimiento

Fila de celdas sobre el tablero, una por estado y en el orden de R19 (R22).

- Cada celda: borde 2 px `--color-borde`, número en `--texto-cifra`, nombre del estado en `--texto-insignia` y `--color-texto-suave`.
- **Vencidas con 1 o más:** la celda va rellena de `--color-vencida` con número y texto en tinta. Con 0, celda normal con «0».
- Columnas según el ancho (§6): 5, 3 o 2.

### 7.12 Editor de pasos del checklist

En el formulario de tarea del administrador.

- Lista de pasos numerados («01», «02»…, numeral en `--texto-tarea` y `--color-accion`), cada uno con un campo de texto de una línea en `--texto-base`.
- Cada paso tiene un botón «Quitar» con icono ×, área de 44 × 44 px y nombre accesible con su número: `aria-label="Quitar paso 3"`.
- Debajo, botón secundario «Agregar paso». El foco pasa al campo del paso nuevo.
- Se exige al menos un paso (R6.2, S-02): con un solo paso, «Quitar» queda deshabilitado con su motivo («La tarea necesita al menos un paso»); al guardar sin pasos, error en `--color-vencida` bajo la lista.

### 7.13 Selector de responsables

En el formulario de tarea del administrador.

- Campo de búsqueda por nombre y, debajo, la lista de estudiantes con la misma casilla del Ítem de checklist (§7.5): nombre en `--texto-base`, correo en `--texto-meta`. Fila completa tocable, alto mínimo 52 px.
- Solo aparecen estudiantes con cuenta activa (R7.1, R24.1); nunca administradores.
- Los elegidos se muestran arriba como chips (radio 0, borde 2 px `--color-borde`, Sora 600 de 13 px, alto 44 px) con su × para quitarlos.
- Se puede guardar sin responsables; la ayuda lo dice: «Sin responsables, la tarea queda No asignada» (R6.3, R9).

### 7.14 Fila de estudiante

En la gestión de usuarios del administrador (PRD §2).

- Fila con fondo `--color-superficie` y borde inferior `--borde-fino` `--color-borde`: nombre en Sora 600 de 16 px, y debajo correo y teléfono en `--texto-meta` y `--color-texto-suave` (R4).
- A la derecha, «Editar» (secundario) y «Dar de baja» (peligro). En celular, los botones bajan debajo de los datos a ancho completo.
- «Dar de baja» abre el mismo diálogo de §7.6, con el botón de peligro como acción: «¿Dar de baja a Ana Torres? Perderá el acceso y se retirará de sus 3 tareas. Se conserva quién confirmó cada una.» (R24).
- Arriba a la derecha de la pantalla, con las demás acciones de arriba (§6), el botón primario para crear un estudiante («Nuevo estudiante»: con el texto «Nuevo» desde 1025 px y solo con el ícono `plus` hasta 1024 px). Es el bloque morado de la pantalla.

#### Combobox de lugar (spec 09)

- Usa el Campo de formulario con una lista filtrable. El foco permanece en la entrada y las
  flechas indican la opción activa. Enter elige la opción y Esc cierra la lista.
- El botón secundario de lápiz «Editar lugares» mide 44 × 44 px. Abre el diálogo con foco en
  «Nuevo lugar» y recupera el foco cuando se cierra.
- El diálogo permite agregar y quitar opciones. Tras quitar una fila, el foco vuelve a «Nuevo lugar».

### 7.15 Estados de pantalla

| Estado | Qué se muestra |
| --- | --- |
| Cargando | Esqueletos **con la forma de lo que va a aparecer**, en `--color-superficie` y con los huecos en `--color-borde`: Franja (insignias, título, meta, barra y vencimiento), Aviso (borde izquierdo de `--borde-aviso`, hora, título y texto), y encabezado y pasos del detalle de tarea (pasos de 60 px). Llevan un **barrido en ola**: una banda `--degradado-carga` cruza cada esqueleto con `--curva-barrido` cada `--duracion-carga`, un poco después que el anterior. Con movimiento reducido quedan quietos, sin barrido. Se anuncian como «Cargando» (spec 01 §2). |
| Vacío (estudiante) | «No tienes tareas asignadas. Cuando un administrador te asigne una, aparecerá aquí.» |
| Vacío (grupo del tablero) | El grupo no se muestra; su celda del Indicador dice «0». |
| Error al guardar | Aviso rojo con `role="alert"`: «No se pudo guardar tu avance» y el botón «Reintentar». Los pasos marcados se mantienen en pantalla (H-17). El error se queda arriba: no flota como el aviso de éxito (§7.6). |

### 7.16 Navegación

Cómo se pasa de una pantalla principal a otra. Es el mismo componente con dos formas según el ancho (§6): **barra de pestañas inferior** hasta 1024 px y **sidebar** desde 1025 px. Es **un solo** `<nav aria-label="Principal">` en el DOM, con una lista de enlaces, que el CSS presenta como barra o como sidebar; así ningún destino se anuncia dos veces. El nombre de cada destino sigue en el DOM como texto y en la barra solo se oculta a la vista (nunca con `display: none`, que lo quitaría del lector de pantalla).

**Medidas del marco.** Son medidas propias del marco de la aplicación, no tokens (no se reusan fuera de él): sidebar de **264 px** de ancho; logo de **48 px** de alto (`--alto-tactil` + `--espacio-1`); franja de la marca de **96 px** de alto en escritorio (48 + 2 × `--espacio-5`); encabezado de **80 px** de alto en celular y tablet (48 + 2 × `--espacio-4`); barra inferior de **60 px** de alto (`--alto-tactil` + `--espacio-4`), más su línea superior de 1 px y el área segura del dispositivo. Viven como variables locales del marco, calculadas con tokens.

**Marca (logo)**

Resuelve DT-10 y DT-12.

- **Qué es:** el logotipo de tres colores del Interact2Hack («INTERACT» en morado, «2» en lima y «HACK» en blanco), PNG con fondo transparente, tal como lo entrega el brandboard del cliente (`docs/diseno/logo.md`, `public/brand/interact2hack-logo.png`). Lo dibuja el componente `BrandLogo`. Es un enlace a `/`: la imagen lleva su `alt` y el nombre accesible del enlace lo pone su `aria-label`.
- **Tamaño:** un solo alto, **48 px** (≈ 102 px de ancho con la proporción 560 × 264), que cumple el mínimo de 96 px de ancho de la marca. No es un parámetro: un tamaño menor lo rompería.
- **Zona de protección:** X = alto del «2» ≈ 19 px (≈ 40 % del alto del logo). Ningún borde ni texto entra en ese margen. En escritorio, la franja de la marca mide 96 px: 24 px (más que X) arriba, abajo y a la izquierda del logo, y la línea `--borde-fino` debajo. En celular y tablet, el encabezado mide 80 px (16 px arriba y abajo) y **no lleva línea inferior**: lo único que queda cerca del logo es el borde de la pantalla, y el título queda a más de X.
- **Fondo y uso:** solo sobre `--color-fondo`. No se deforma, rota, recolorea ni lleva filtros (brandboard §02). Es un PNG, no un vector (DT-11).
- **Criterio:** D-29.

**Encabezado (hasta 1024 px)**

- Franja de 80 px, sin línea inferior, de fondo `--color-fondo`: el logo (enlace a `/`) a la izquierda y las acciones de la pantalla a la derecha («Acciones de arriba», §6).
- Desde 1025 px **no hay barra de encabezado**: el logo vive en la cabecera del sidebar y las acciones van a la derecha del título de cada pantalla.

**Destinos por perfil** (textos en la spec 01 §2; íconos en §7.17):

| Perfil | Destinos, en este orden |
| --- | --- |
| Administrador | Tablero (`board`) · Estudiantes (`people`) · Mi cuenta (`person`) |
| Estudiante | Mis tareas (`list`) · Mi cuenta (`person`) |

**Barra de pestañas inferior (hasta 1024 px)**

- Fija al borde inferior de la pantalla; fondo `--color-fondo`, línea superior `--borde-fino` `--color-borde`. Sin sombra.
- Alto de 60 px (medida del marco) y, debajo, el área segura del dispositivo (`env(safe-area-inset-bottom)`), para no quedar bajo la barra de gestos.
- Cada destino ocupa una fracción igual del ancho (2 o 3), con solo el ícono de 24 px centrado: 60 px de alto, por encima del mínimo de 44 × 44 px. **Sin texto visible**; el nombre accesible es el texto del destino, oculto solo a la vista. El indicador del destino activo va arriba, sobre la línea de la barra.
- **«Salir» no va en la barra.** En celular vive dentro de «Mi cuenta» como botón secundario con el ícono `sign-out` y el texto «Salir», debajo de la sección de contraseña y separado por una línea `--borde-fino`.
- **Se oculta** en el detalle de tarea (`/tareas/:id`, de los dos perfiles) y en los formularios de tarea y de estudiante (crear y editar). Ahí se vuelve con el enlace de regreso («‹ Mis tareas», «‹ Tablero», «‹ Tarea» o «‹ Estudiantes», spec 01 §2) y la barra de acción fija del detalle (§7.6) ocupa el borde inferior. Se muestra en «Mis tareas», «Tablero», «Estudiantes» y «Mi cuenta». Las pantallas sin sesión (ingresar, recuperar, restablecer) no tienen navegación.

**Sidebar (desde 1025 px)**

- Fijo a la izquierda, 264 px de ancho y alto completo; fondo `--color-fondo`, línea derecha `--borde-fino` `--color-borde`. Visible en todas las pantallas con sesión, también en el detalle y los formularios. El contenido se desplaza esos 264 px a la derecha.
- Arriba, fijo sobre el sidebar, el logo (ver «Marca (logo)», arriba) como enlace a `/`, en una franja de 96 px (48 + 2 × `--espacio-5`) con una línea inferior `--borde-fino` `--color-borde`. El logo queda a 24 px del borde izquierdo y de la línea, más que su zona de protección.
- Cada destino es una fila a ancho completo, alto mínimo `--alto-tactil` (44 px), con el ícono de 24 px y el nombre a su derecha, separados por `--espacio-3`. **Siempre ícono y texto**, nunca solo el ícono. El nombre va en Sora 600 de 16 px, en sentencia y sin mayúsculas forzadas (más legible que Big Shoulders o que `--texto-boton`).
- **Pie del sidebar:** separado del resto por el espacio libre y por una línea `--borde-fino` `--color-borde`. Dice quién tiene la sesión abierta: el **nombre** de la persona (`--texto-nav`, `--color-texto`; si no cabe, se corta con puntos suspensivos en una línea) y debajo su **perfil**, «Administrador» o «Staff» (`--texto-kicker` y `--color-texto-suave`; el CSS lo pasa a mayúsculas). Debajo, «Salir» (ícono `sign-out`), con la misma fila que los destinos. El nombre y el perfil no son enlaces ni botones y solo se ven en el sidebar: en celular el nombre ya está en «Mi cuenta» y «Salir» vive ahí.
- **Acoplamiento con el detalle:** la barra de acción fija del detalle (§7.6) tiene que empezar donde acaba el sidebar (a 264 px del borde izquierdo), no bajo él. Si cambia el ancho del sidebar, cambia también ese desplazamiento.

**Estados de un destino** (los mismos en las dos formas; solo cambia que la barra inferior no muestra texto)

| Estado | Qué cambia |
| --- | --- |
| Reposo | Fondo transparente; ícono y texto en `--color-texto-suave` (8.27:1 sobre `--color-fondo`) |
| Hover (solo puntero) | Fondo `--color-superficie-hover`; ícono y texto en `--color-texto` |
| Activo (la pantalla actual) | Fondo `--color-nav-activo` (calculado `rgb(58, 47, 82)`); ícono y texto en `--color-texto` (12.29:1); **indicador de 3 px (`--borde-paso`) en `--color-accion`**, a la izquierda en el sidebar y arriba en la barra inferior; `aria-current="page"` |
| Sección activa (detalle y formularios) | Se ve igual que el activo, en el destino de su sección: Tablero (administrador) o Mis tareas (estudiante) en el detalle y los formularios de tarea, y Estudiantes en los de estudiante; `aria-current="true"`. La barra inferior está oculta en esas pantallas, así que se ve en el sidebar. En su propia pantalla el destino vuelve a `aria-current="page"` |
| Foco | Anillo de 3 px `--color-foco` **hacia dentro** (`outline-offset` negativo) para que el borde de la pantalla y el del sidebar no lo recorten; sobre `--color-nav-activo` da 8.15:1 |
| Presionado | Mientras se mantiene el toque, fondo `--color-nav-activo` |

**Indicador del activo.** Una línea de 3 px (`--borde-paso`) en `--color-accion`: da 5.98:1 contra `--color-fondo` y 3.58:1 contra `--color-nav-activo`, los dos sobre el 3:1 de WCAG 1.4.11, así que el estado ya no depende solo del relleno (resuelve DT-07 y el punto abierto que tenía §8). Es una línea, no un bloque: no cuenta como bloque morado (principio 2). Crece al activarse (`--duracion-barrido`, §5.5). Criterio: D-28.

Las transiciones de fondo y color usan `--duracion-ui` y `--curva`. El ítem activo no cambia de tamaño ni de peso: el estado lo dan el fondo, el indicador, el color pleno del ícono y del texto, y `aria-current` (principio 4).

**La Campana no es un destino.** Es una de las acciones de arriba (§6, §7.9): va arriba a la derecha y abre el Panel de avisos (§7.10). En escritorio ya no hay barra de encabezado: la Campana queda a la derecha del título de la pantalla, en su misma fila.

**Al navegar.** El detalle de tarea y cada pantalla nueva empiezan arriba, aunque la Franja estuviera al final de la lista; al volver con «‹ Mis tareas», «‹ Tablero» o el botón atrás (del navegador, del mouse o de Android) se recupera el scroll de donde se estaba y se hace la misma transición de regreso (§5.5).

### 7.17 Íconos

Los íconos salen todos del componente `Icon` (`src/ui/components/Icon/`), con el mismo lenguaje: cuadrícula de 24 × 24 px, trazo de 2 px en `currentColor`, extremos cuadrados y esquinas vivas, sin relleno (el de reproducir es la excepción), sin color propio: toman el del texto o del borde que los rodea (D-16). Tamaño por defecto 20 px; 24 px en la navegación y en la Campana. Siempre decorativos (`aria-hidden="true"`): el significado va en el texto o en el nombre accesible del control (principio 4). **No se agregan íconos de otras librerías ni emojis**: un ícono nuevo se dibuja con ese trazo y se suma a esta tabla.

| Nombre | Uso |
| --- | --- |
| `play` | Estado En ejecución; aviso «Nueva tarea para ti» |
| `check` | Estado Completada; avisos de completada; casilla marcada |
| `clock` | Estado Pendiente; aviso «Cambió la hora» |
| `hourglass` | Marca «Próxima a vencer»; aviso «Próxima a vencer» |
| `alert` | Estado Vencida; aviso «Tarea vencida» |
| `pin` | Lugar de la tarea; aviso «Cambió el lugar» |
| `people` | Responsables; destino «Estudiantes» de la navegación |
| `person-off` | Estado No asignada; aviso «Ya no es tuya» (te retiraron) |
| `bell` | Campana de avisos |
| `archive` | Aviso de tarea archivada |
| `chevron` | Indicador de apertura de la Señal de urgencia; flechas de reordenar pasos |
| `close` | Cerrar el panel; «Quitar» paso o responsable |
| `plus` | «Crear tarea» y «Nuevo estudiante» (acciones de arriba; solo el ícono hasta 1024 px), «Agregar paso» |
| `pencil` | «Editar lugares» |
| `board` | Destino «Tablero» de la navegación |
| `list` | Destino «Mis tareas» de la navegación |
| `person` | Destino «Mi cuenta» de la navegación |
| `sign-out` | Botón «Salir» |
| `save` | Botón «Guardar cambios» |

## 8. Accesibilidad

Contraste calculado con la fórmula de WCAG 2.x (los colores con transparencia, compuestos sobre su fondo real).

| Par | Contraste | Mínimo |
| --- | --- | --- |
| `--color-texto` sobre `--color-fondo` | 20.54:1 | 4.5:1 |
| `--color-texto` sobre `--color-superficie` | 19.59:1 | 4.5:1 |
| `--color-texto` sobre `--color-superficie-hover` | 19.28:1 | 4.5:1 |
| `--color-texto-suave` sobre `--color-fondo` | 8.27:1 | 4.5:1 |
| `--color-texto-suave` sobre `--color-superficie` | 8.18:1 | 4.5:1 |
| `--color-accion` sobre `--color-fondo` (rótulos, enlaces) | 5.98:1 | 4.5:1 |
| `--color-accion` sobre `--color-superficie` | 5.70:1 | 4.5:1 |
| `--color-sobre-accion` sobre `--color-accion` (botón, Señal de urgencia) | 5.83:1 | 4.5:1 |
| `--color-texto` sobre `--color-sobre-accion` (botón sobre morado) | 20.02:1 | 4.5:1 |
| Tinta sobre `--color-ejecucion` (insignia, contador) | 13.27:1 | 4.5:1 |
| Tinta sobre `--color-vencida` (insignia, indicador) | 7.21:1 | 4.5:1 |
| Tinta sobre `--color-proxima` (insignia) | 13.01:1 | 4.5:1 |
| `--color-texto` sobre `--color-completada` (insignia sobre superficie) | 13.66:1 | 4.5:1 |
| `--color-vencida` sobre `--color-fondo` (hora vencida) | 7.40:1 | 4.5:1 |
| `--color-vencida` sobre `--color-superficie` (botón de peligro, errores) | 7.06:1 | 4.5:1 |
| `--color-borde-control` sobre `--color-fondo` | 3.71:1 | 3:1 |
| `--color-borde-control` sobre `--color-superficie` | 3.78:1 | 3:1 |
| `--color-foco` sobre `--color-fondo` | 13.61:1 | 3:1 |
| `--color-foco` sobre `--color-superficie` | 12.98:1 | 3:1 |
| `--color-foco-sobre-accion` sobre `--color-accion` (foco interior de la Señal de urgencia) | 5.83:1 | 3:1 |
| `--color-texto` sobre `--color-nav-activo` (ícono y texto del destino activo) | 12.29:1 | 4.5:1 |
| `--color-texto-suave` sobre `--color-fondo` (destinos en reposo de la navegación; mismo par que arriba) | 8.27:1 | 4.5:1 |
| `--color-texto` sobre `--color-superficie-hover` (destino con el puntero encima) | 19.28:1 | 4.5:1 |
| `--color-foco` sobre `--color-nav-activo` (anillo de foco en el destino activo) | 8.15:1 | 3:1 |
| `--color-accion` sobre `--color-fondo` (indicador de 3 px del destino activo; mismo par que los rótulos) | 5.98:1 | 3:1 |
| `--color-accion` sobre `--color-nav-activo` (indicador de 3 px sobre el relleno del destino activo) | 3.58:1 | 3:1 |

La Señal de urgencia no agrega pares nuevos: todo su contenido es tinta sobre morado (5.83:1), y su foco va por dentro para no quedar como tinta sobre negro.

**Destino activo de la navegación.** El relleno `--color-nav-activo` frente a `--color-fondo` da solo 1.67:1, por debajo del 3:1 que WCAG 1.4.11 pide a un indicador de estado si es lo único que lo señala. Desde la 1.3 el destino activo lleva además un **indicador de 3 px en `--color-accion`**: 5.98:1 contra `--color-fondo` y 3.58:1 contra `--color-nav-activo`, los dos sobre 3:1. Así el estado ya no depende solo del relleno, y lo siguen reforzando el color pleno del ícono y del texto y `aria-current`. El relleno se mantiene en el morado apagado (no compite con la Señal) y ya no hace falta subirlo a un tono como `#6A5890`.

**Pares prohibidos:** texto blanco sobre morado (3.43:1, solo para títulos de 24 px o más, y este sistema no lo usa); texto con opacidad sobre morado; foco lima sobre morado (2.28:1); `--color-borde` (1.37:1) como borde de un control.

Además:

- **Foco visible** en todo elemento interactivo: anillo de 3 px con 2 px de separación, en `--color-foco` o `--color-foco-sobre-accion` dentro del morado. Nunca `outline: none`.
- **Áreas táctiles** de al menos 44 × 44 px; botones de 52 px; pasos del checklist de 60 px.
- **Ningún estado depende solo del color:** toda insignia lleva texto e icono (principio 4).
- **Navegación:** un solo `<nav aria-label="Principal">`; cada destino es un `<a>` con nombre accesible (en la barra inferior, el texto oculto solo a la vista) y `aria-current="page"` en el actual, o `"true"` en el destino de la sección de la pantalla actual (el detalle y los formularios; §7.16).
- **Botones de solo ícono:** llevan siempre `aria-label` con la acción completa. Si el texto visible es más corto (el «Nuevo» de Estudiantes en escritorio), el nombre accesible lo contiene: «Nuevo estudiante» (WCAG 2.5.3).
- **Logo:** la imagen lleva `alt`; dentro de un enlace, el `aria-label` del enlace es su nombre accesible (§7.16).
- **Semántica:** franjas como `<a href>`; casillas como `<input type="checkbox">` dentro de su `<label>`; iconos decorativos con `aria-hidden="true"`; avisos con `role="status"` o `role="alert"`; diálogos y panel con foco atrapado y `Esc`.
- **Texto:** todo campo tiene etiqueta visible; errores y motivos de deshabilitado se asocian con `aria-describedby`.
- **Movimiento reducido** respetado (§5.5, D-21): todo aparece sin animación, los esqueletos no tienen barrido y no hay destello.

## 9. Reglas para el agente

**DEBE:**

- Leer este archivo antes de cualquier tarea que toque la interfaz.
- Usar solo los tokens de §5, por su nombre.
- Mostrar cada estado de tarea con la Insignia de estado (icono + texto), con los colores de §5.2.
- Usar la Franja de tarea para toda lista de tareas, como `<a href>` al detalle.
- Mostrar la fecha en palabras a la izquierda y la hora a la derecha, y en el tablero «Mañana (2 de 5)».
- Mostrar «Próxima: n min» solo cuando falten 30 minutos o menos (R16), con el salto de línea solo entre sus dos partes.
- Ordenar listas y tablero según R18, R19 y R20.
- Mantener un solo bloque sólido morado por pantalla.
- Pintar el icono de cada Aviso del mismo color que su borde.
- Hacer que la Señal de urgencia abra el Panel de avisos, igual que la Campana (R27.5).
- Respetar los anchos de §6 y probar a 390 px y a 360 px.
- Usar la navegación de §7.16: barra de pestañas inferior solo con íconos hasta 1024 px, sidebar con ícono y texto desde 1025 px, y la barra oculta en el detalle de tarea y en los formularios.
- Dar a cada destino de la barra inferior un nombre accesible, y `aria-current="page"` al de la pantalla actual (o `"true"` al de su sección en el detalle y los formularios).
- Dejar espacio al final del contenido para que la barra inferior fija no lo tape.
- Dibujar todos los íconos con el componente `Icon` y los nombres de §7.17.
- Poner las acciones de la pantalla (la Campana, «Crear tarea» y el botón de crear estudiante) arriba a la derecha (§6), y «Salir» al pie del sidebar o dentro de «Mi cuenta» en celular.
- Animar solo lo que dice §5.5, con sus tokens de movimiento, y dejar todo quieto con `prefers-reduced-motion: reduce`.
- Mostrar esqueletos con la forma de lo que va a llegar y con barrido (§7.15).
- Marcar el destino activo con el relleno `--color-nav-activo` y el indicador de 3 px en `--color-accion`, y marcar su sección en el detalle y los formularios (§7.16).
- Dibujar el logo a 48 px de alto con su zona de protección libre (§7.16).
- Dar nombre accesible a todo botón de solo ícono.

**NO DEBE:**

- Escribir colores, fuentes o tamaños literales fuera del archivo de tokens.
- Ofrecer modo claro, redondear esquinas, añadir sombras (salvo `--sombra-flotante` donde §7 lo dice) o degradados que no estén en §5.
- Usar Big Shoulders por debajo de 24 px, en minúsculas o en párrafos.
- Poner texto atenuado o foco lima sobre morado.
- Usar el lima como fondo de áreas grandes.
- Mostrar la Señal de urgencia, la Campana o el Panel de avisos a un administrador (S-15, R27.1).
- Mostrar la Señal de urgencia sin nada urgente, o con una frase que no salga de la tabla de la spec 01.
- Instalar librerías de estilos o de componentes, ni de íconos; no usar emojis como íconos.
- Mostrar solo el ícono, sin texto, en el sidebar de escritorio.
- Rellenar el destino activo con `--color-accion`: el relleno es `--color-nav-activo`; `--color-accion` solo va en su indicador de 3 px.
- Animar con rebotes, dejar un `transform` aplicado en un ancestro de la barra de acción fija, ni mover el sidebar, el encabezado o la barra inferior al cambiar de pantalla.
- Cambiar la ayuda de la barra de acción al marcar o guardar pasos (L-01).
- Hacer flotar un error con «Reintentar»: solo flota el aviso de éxito.
- Deformar, rotar, recolorear ni poner filtros al logo, ni usarlo sobre un fondo claro (brandboard §02).
- Poner «Salir» ni la Campana en la barra inferior de navegación.
- Cambiar textos de la herramienta definidos en las specs; el tono es directo y en «tú» (brandboard §11; H-26).

## 10. Criterios verificables de diseño

| Id | Criterio | Cómo se verifica |
| --- | --- | --- |
| D-01 | No hay colores literales fuera del archivo de tokens. | `grep -rnE "#[0-9a-fA-F]{3,8}\b\|rgba?\(" src` excluyendo el archivo de tokens no devuelve nada. |
| D-02 | No hay `font-family` fuera del archivo de tokens. | `grep -rn "font-family" src` excluyendo el archivo de tokens no devuelve nada. |
| D-03 | No hay esquinas redondeadas salvo los círculos permitidos. | `grep -rn "border-radius" src` solo devuelve `var(--radio)` o `var(--radio-circulo)`. |
| D-04 | Toda tarea muestra su estado con texto. | En el navegador, cada Franja tiene una Insignia con texto visible. |
| D-05 | El tablero y la lista siguen el orden del PRD. | Con datos de prueba de los cinco estados, los grupos aparecen como Vencidas, En ejecución, Pendientes, No asignadas, Completadas (R19), y dentro de cada grupo lo más cercano al momento actual primero (R20). |
| D-06 | «Próxima a vencer» respeta el umbral. | Con una tarea a 25 min y otra a 45 min, solo la primera muestra «Próxima: 25 min». |
| D-07 | El tiempo de «Próxima» nunca se corta por dentro. | A 320 px de ancho, «25 min» aparece entero en una línea, junto a «Próxima:» o debajo. |
| D-08 | Hay como máximo un bloque sólido morado por pantalla. | En cada pantalla, contar elementos con fondo calculado `rgb(164, 108, 251)`: el resultado es 0 o 1. El indicador de 3 px del destino activo es una línea en un pseudoelemento, no un bloque: no cuenta. |
| D-09 | No hay scroll horizontal en celular. | En ventanas de 390 px y 360 px, `document.documentElement.scrollWidth` es igual al ancho de la ventana. |
| D-10 | Todo elemento interactivo tiene foco visible con contraste. | Recorrer cada pantalla con Tab: cada elemento muestra el anillo; en la Señal de urgencia el anillo es tinta y va por dentro. |
| D-11 | Las áreas táctiles miden al menos 44 px. | En las herramientas del navegador, botones, Campana, cerrar del panel, pasos y franjas miden 44 px o más de alto. |
| D-12 | No hay pares de texto con contraste insuficiente. | `impeccable detect` sobre las pantallas no devuelve `low-contrast`. |
| D-13 | Las franjas son enlaces reales. | Cada Franja es un `<a>` con `href`; con Enter abre el detalle; su nombre accesible es el título de la tarea. |
| D-14 | Con pasos pendientes solo se ofrece guardar. | La barra muestra «Guardar cambios» y la ayuda del checklist o el mensaje de vencimiento. El detalle carece de un botón «Confirmar ejecución» deshabilitado. |
| D-15 | Confirmar pide confirmación y muestra el resultado. | Al guardar con todos los pasos marcados aparece el diálogo con los responsables. «Aún no» y Esc devuelven el foco a la barra, cuya acción pasa a «Confirmar ejecución». Al confirmar aparece el Aviso «Completaste… · hh:mm». |
| D-16 | El icono de cada aviso coincide con su borde. | En cada Aviso, el color calculado del icono es igual al `border-left-color`. |
| D-17 | El contador de la Campana refleja los no leídos. | Con 3 avisos nuevos el contador dice «3» y la Campana se anuncia «Avisos, 3 sin leer»; al abrir el panel el contador desaparece. |
| D-18 | La Señal de urgencia aparece solo con urgencia y con la frase correcta. | Con datos de prueba: sin vencidas, próximas ni nuevas, «Mis tareas» no muestra la Señal. Con solo 1 próxima a 25 min dice «¡PILAS!» y «1 en 25 min»; con solo 1 vencida, «¡VAMOS!»; con 3 vencidas, «¡SIN PÁNICO!»; con 1 vencida y 2 nuevas, «¡SIGAMOS!» y «1 vencida · 2 nuevas»; con solo 1 nueva, «¡NUEVA!». Al tocarla se abre el Panel de avisos; al cerrarlo, las nuevas ya no cuentan y, si solo había nuevas, la Señal desaparece. Un administrador nunca la ve. |
| D-19 | La fecha va en palabras. | Con tareas de hoy, mañana, en 3 días y vencida, las franjas dicen «Hoy», «Mañana», «En 3 días» y «Venció», con la hora a la derecha; en el tablero, «Mañana (2 de 5)». |
| D-20 | Big Shoulders nunca baja de 24 px. | En las herramientas del navegador, todo elemento con `--fuente-display` tiene un tamaño calculado de 24 px o más. |
| D-21 | Se respeta el movimiento reducido. | Con `prefers-reduced-motion: reduce` emulado, ninguna transición dura más de 0 ms y `document.getAnimations()` no devuelve animaciones con duración mayor que 0; los esqueletos no tienen barrido; el Panel de avisos y el detalle de tarea aparecen en su sitio. |
| D-22 | Una tarea no se guarda sin pasos. | En el formulario de tarea, quitar todos los pasos y guardar muestra el error bajo el Editor de pasos y no crea la tarea. |
| D-23 | El Selector de responsables solo ofrece estudiantes activos. | Con un administrador y un estudiante dado de baja en los datos de prueba, ninguno de los dos aparece en la lista. |
| D-24 | Cada destino de la navegación tiene nombre accesible y marca el actual. | Con Tab por la navegación, cada destino se anuncia con su nombre («Tablero», «Estudiantes», «Mis tareas», «Mi cuenta», y «Salir» en el sidebar), también en la barra inferior sin texto visible; el destino de la pantalla actual tiene `aria-current="page"` y fondo calculado `rgb(58, 47, 82)`, y los demás no. En el detalle y los formularios rige D-28. Hay un solo `<nav aria-label="Principal">` en el DOM. |
| D-25 | Los destinos de la navegación miden al menos 44 px. | En las herramientas del navegador, cada destino de la barra inferior (a 390 px y a 800 px) y del sidebar (a 1280 px) mide 44 px o más de alto y de ancho. |
| D-26 | La barra inferior solo aparece donde corresponde y no tapa nada. | A 390 px y a 800 px hay barra en «Mis tareas», «Tablero», «Estudiantes» y «Mi cuenta»; no hay en el detalle de tarea ni en los formularios de tarea y de estudiante, donde se ve el enlace de regreso («‹ Tablero» al crear tarea, «‹ Tarea» al editarla, «‹ Estudiantes» al crear o editar un estudiante) y la barra de acción fija del detalle queda visible. En las pantallas con barra, el último elemento del contenido se ve entero al llegar al final del scroll. A 1280 px hay sidebar en todas las pantallas con sesión y nunca barra inferior. |
| D-27 | Ninguna animación deja un `transform` en un ancestro de la barra de acción fija. | En el detalle de tarea, al terminar las animaciones ningún ancestro de la barra de acción tiene un `transform` calculado distinto de `none`; al hacer scroll en el detalle, la barra sigue pegada al borde inferior. |
| D-28 | El destino activo tiene indicador y su sección se marca. | El destino activo tiene un indicador de 3 px con fondo calculado `rgb(164, 108, 251)`, a la izquierda en el sidebar (1280 px) y arriba en la barra inferior (390 y 800 px). En el detalle de tarea y en los formularios, el destino de su sección (Tablero, Mis tareas o Estudiantes) se ve activo y lleva `aria-current="true"`; en su propia pantalla lleva `aria-current="page"`. |
| D-29 | El logo conserva su tamaño y su zona de protección. | En las herramientas del navegador, la imagen del logo mide 48 px de alto (≈ 102 px de ancho) y ningún borde ni texto entra en su zona de protección (X ≈ 19 px): la franja de la marca mide 96 px en el sidebar (1280 px) y el encabezado mide 80 px, sin línea inferior, a 390 y 360 px. |
| D-30 | Las acciones de arriba están en su sitio. | Hasta 1024 px (390 y 800 px), las acciones de la pantalla están a la derecha de la fila del logo, en el encabezado; «Crear tarea» y el botón de Estudiantes son botones primarios de 52 × 52 px con solo el ícono `plus`, con nombres accesibles «Crear tarea» y «Nuevo estudiante». Desde 1025 px (1280 px) no hay barra de encabezado y las acciones quedan a la derecha del título, en su misma fila: «Crear tarea» con ícono y texto «Crear tarea», y el de Estudiantes con ícono y texto «Nuevo». Cada pantalla sigue con un solo botón primario (D-08). |

## 11. Registro de cambios

| Fecha | Versión | Cambio | Por qué |
| --- | --- | --- | --- |
| 13 dic 2026 | 1.3 | **Movimiento** (§5.5): deja de prohibir las animaciones de entrada y los barridos y sigue el brandboard §10 con duraciones de app (L-02). Tokens nuevos: `--curva-barrido`, `--duracion-pantalla`, `--duracion-salida`, `--duracion-barrido`, `--duracion-entrada`, `--duracion-carga`, `--escalonado`, `--distancia-entrada` y los cuatro del destello; con movimiento reducido todo pasa a 0 o a neutro (L-03). Tabla de qué se mueve: lista ⇄ detalle con View Transitions (el sentido también sigue al historial: atrás del navegador, del mouse y de Android hacen la transición de regreso, y adelante del navegador la de ida), bloques que entran subiendo, esqueletos en ola, línea del paso que se barre, aviso «Avance guardado» flotante, diálogo y Panel de avisos animados, destello de «Confirmar ejecución» y cascada lima al completar. §7.5, §7.6 (ayuda fija, L-01 y L-08; aviso flotante; destello), §7.10 y §7.15 (esqueletos con forma y barrido; `--degradado-carga` en §5.1). **Navegación** (§6, §7.16, §8): logo a 48 px con su zona de protección (franja de 96 px en escritorio y encabezado de 80 px sin línea en celular y tablet; DT-10, DT-12); indicador de 3 px en `--color-accion` en el destino activo, que cierra el punto abierto de §8 (DT-07); sección activa en el detalle y los formularios (`aria-current="true"`); nombre y perfil al pie del sidebar; el detalle y cada pantalla nueva empiezan arriba. **Acciones de arriba** (§6, §7.1, §7.9, §7.14, §7.16): la Campana, «Crear tarea» y el botón de crear estudiante van siempre arriba a la derecha: en la fila del logo hasta 1024 px (botones cuadrados de 52 × 52 px, solo con `plus`) y a la derecha del título desde 1025 px, sin barra de encabezado («Crear tarea» y «Nuevo» con ícono y texto). `--alto-boton` entra a §5.4. Criterios: D-21 ampliado y D-27 a D-30. | Pedido de Milo (sesión del 13 dic): animaciones según el manual de marca del Interact2Hack y pulido de la navegación, hecha con prisa el 2 dic (spec 12). Los valores se probaron en un laboratorio aislado (`/__movimiento`) y Milo los aprobó (L-01 a L-09, `docs/specs/12-pulido-ui/decisiones-laboratorio.md`). El indicador de 3 px cierra el contraste del destino activo sin subir el relleno y sin competir con la Señal; el logo recupera la zona de protección del brandboard (DT-10); y las acciones arriba a la derecha dejan un solo lugar para ellas en todos los anchos (decisión de Milo, 13 dic). |
| 2 dic 2026 | 1.2 | **Navegación nueva** (§6, §7.16): barra de pestañas inferior fija de 60 px solo con íconos hasta 1024 px (estudiante: Mis tareas y Mi cuenta; administrador: Tablero, Estudiantes y Mi cuenta) y sidebar persistente de 264 px con ícono y texto, en Sora 600, desde 1025 px. La Campana se queda en el encabezado. «Salir» va al pie del sidebar y, en celular, dentro de «Mi cuenta». La barra inferior se oculta en el detalle de tarea y en los formularios. Token nuevo `--color-nav-activo` (§5.1) para el destino activo, que no cuenta como bloque morado (§3). Cinco íconos nuevos (`board`, `list`, `person`, `sign-out`, `save`) y la tabla de íconos (§7.17); «Guardar avance» lleva `save`. La barra del detalle se renombra «barra de acción fija» (§7.6). Criterios D-24 a D-26. | Con los destinos como enlaces de texto en el encabezado, quedaban arriba y lejos del pulgar en el celular, que es donde más se usa la herramienta, y «Salir» convivía con ellos. Los destinos abajo y como íconos ocupan poco y se alcanzan con una mano; el sidebar aprovecha la pantalla ancha del administrador. Decisión de Milo (2 dic). Deja abierto un punto de contraste del destino activo (§8). |
| 1 dic 2026 | 1.1 | La tarjeta de Novedades (§7.8) se reemplaza por la **Señal de urgencia**. Sus cinco tipos de cambio pasan a ser avisos del Panel (§7.7, R25), y se agregan «Cambió el lugar», «Cambió la hora y el lugar» y el aviso de tarea archivada («Ya no es tuya», con icono de caja). Se quita el botón «Entendido». D-18 se reescribe. | Novedades duplicaba el Panel de avisos con otra lógica de conteo (desde el último «Entendido» frente a los no leídos), y el resumen se veía pesado. La Señal mantiene un solo bloque morado (principio 2), da un vistazo de lo urgente con un mensaje corto de ánimo y lleva al mismo panel que la Campana. Decisión del equipo (PRD v1.2, R25, R27 y S-22). |
