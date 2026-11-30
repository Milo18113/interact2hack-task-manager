# Spec E5 · Avisos, Novedades e historial

**Prioridad:** Should (se construye después de E1–E4, solo si hay tiempo para el Avance 3) · **Versión:** 1.0 · **Fecha:** 30 de noviembre de 2026
**Sub-reglas:** R23.1–R23.5, R25.1–R25.5, R26.1–R26.4
**Pantallas y textos:** spec 01 §4.4–4.6 · **Datos:** spec 00 §3.1 (`avisos`), §3.2, §3.3, §4 (`sincronizar_avisos`, `marcar_avisos_leidos`, `descartar_novedades`)
**Componentes:** Aviso, Tarjeta de Novedades, Campana y contador, Panel de avisos (DESIGN.md)

## Alcance

Avisos dentro de la app para el estudiante (asignación, próxima a vencer, vencida), resumen de novedades desde la última vez que lo descartó, y Panel de avisos con todos los avisos del evento y el contador de no leídos. Nada de esto existe para administradores.

**Fuera:** correo, push o mensajería (PRD §5), avisos para administradores (R23.5).

## Historias

- **H-E5-1.** Como estudiante, quiero enterarme cuando me asignan una tarea o cuando una de las mías está por vencer, para llegar a tiempo.
- **H-E5-2.** Como estudiante, quiero ver al abrir la app qué cambió desde la última vez, para no revisar tarea por tarea.
- **H-E5-3.** Como estudiante, quiero volver a leer avisos anteriores, para no perder uno que no vi a tiempo.

## Criterios de aceptación

### Avisos (R23)

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-E5-01 | Ana sin la tarea «Preparar el desayuno del sábado» | un administrador se la asigna | en la próxima carga de Ana aparece en su Panel «Nueva tarea para ti · «Preparar el desayuno del sábado» · Cafetería del campus · Mañana 07:30» y el contador sube en 1. | R23.1, R23.4 |
| AC-E5-02 | una tarea de Ana Pendiente que vence en 31 min | pasa 1 minuto con la app abierta | se crea un aviso «Próxima a vencer» con «vence en 30 min · faltan {p} pasos». Antes de ese minuto no existe. | R23.2, R16.1 |
| AC-E5-03 | el aviso de «próxima a vencer» ya creado | la sincronización corre 10 veces más | sigue habiendo **un solo** aviso de ese tipo para ese vencimiento. | R23.2 |
| AC-E5-04 | una tarea de Ana que vence a las 08:30 sin confirmar | son las 08:31 y Ana abre la app | tiene el aviso «Tarea vencida · «{titulo}» venció a las 08:30. Todavía puedes completarla.», anunciado con `role="alert"`. | R23.3 |
| AC-E5-05 | una tarea Completada antes de vencer | pasa su hora de vencimiento | no se crea aviso de vencida ni de próxima. | R23.2, R23.3, R9 |
| AC-E5-06 | una tarea vencida que se reagenda y vuelve a acercarse a su nuevo vencimiento | faltan 30 min para el nuevo vencimiento | se crea un nuevo aviso «Próxima a vencer» (es otro vencimiento). | R23.2, R14.4 |
| AC-E5-07 | un administrador con sesión | se busca la Campana, el Panel o la Tarjeta de Novedades | no aparecen en ninguna de sus pantallas, y `avisos` no le devuelve filas. | R23.5, R25.5 |
| AC-E5-08 | cada Aviso del Panel | se inspecciona el color del icono | es igual al `border-left-color` del Aviso. | D-16 |

### Novedades (R25)

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-E5-09 | Ana tocó «Entendido» ayer; desde entonces le asignaron 1 tarea, Sofía Ruiz completó 1 que comparten, 1 suya venció, a 1 le cambiaron la hora y la retiraron de 1 | abre «Mis tareas» | ve la Tarjeta de Novedades con «5 novedades» y las líneas «1 tarea nueva», «1 completada por Sofía Ruiz», «1 venció», «1 cambió de hora o lugar», «1 ya no es tuya». | R25.1, R25.2 |
| AC-E5-10 | la tarjeta visible | Ana recarga la página sin tocar «Entendido» | la tarjeta sigue ahí. | R25.3 |
| AC-E5-11 | la tarjeta visible | Ana toca «Entendido» y recarga | la tarjeta no aparece hasta que haya un cambio nuevo. | R25.3, D-18 |
| AC-E5-12 | ningún cambio desde el último «Entendido» | Ana abre «Mis tareas» | no hay tarjeta. | R25.4, D-18 |
| AC-E5-13 | Luis marcó pasos de una tarea que comparte con Ana | Ana abre la app | eso **no** cuenta como novedad (se ve en «2 de 5»). | R25.2 |
| AC-E5-14 | una tarea de Ana pasó a «próxima a vencer» | Ana abre la app | eso no cuenta como novedad (es estado en vivo: Insignia y aviso R23.2). | R25.2 |
| AC-E5-15 | Ana confirmó una tarea ella misma | abre la app más tarde | su propia confirmación no cuenta como «completada por otro». | R25.2 |
| AC-E5-16 | la tarjeta visible | se cuentan bloques sólidos morados en «Mis tareas» | hay uno solo: la tarjeta. Dentro, el foco usa `--color-foco-sobre-accion`. | D-08, D-10 |

### Campana y Panel (R26)

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-E5-17 | 3 avisos sin leer | se ve el encabezado | la Campana muestra «3» y se anuncia «Avisos, 3 sin leer». | R26.3, D-17 |
| AC-E5-18 | 12 avisos sin leer | se ve el contador | dice «9+». | R26.3 |
| AC-E5-19 | 3 avisos sin leer | Ana abre el Panel | ve todos sus avisos del evento, del más reciente al más antiguo, cada uno con «Hoy · hh:mm»; el contador desaparece. Al cerrar y recargar, sigue en 0. | R26.1, R26.2, R26.4, D-17 |
| AC-E5-20 | 40 avisos en tres días | Ana abre el Panel | ve los 40, sin paginar. | R26.2 |
| AC-E5-21 | Ana sin avisos | abre el Panel | ve «Todavía no tienes avisos.» | R26.2 |
| AC-E5-22 | el Panel abierto | Ana pulsa Esc | el Panel se cierra y el foco vuelve a la Campana. | DESIGN.md §7.10 |
| AC-E5-23 | Ana y Luis | Ana lee sus avisos | los avisos de Luis siguen sin leer (cada aviso es de un estudiante). | R26.4 |

## Casos borde

- **Aviso de una tarea que luego se archiva:** el aviso viejo sigue en el Panel con su texto original (instantánea en `avisos.datos`); al tocarlo no navega, porque la tarea ya no existe para el estudiante.
- **Asignar y retirar antes de que Ana abra la app:** las dos novedades cuentan («1 tarea nueva», «1 ya no es tuya»); es lo que pasó.
- **Una tarea asignada que ya está vencida:** genera «Nueva tarea para ti» y, en la siguiente sincronización, «Tarea vencida».
- **Sin `pg_cron`:** si nadie abre la app, los avisos de próxima y vencida se crean en la siguiente apertura, con la hora de creación de ese momento. Es aceptable para el demo; queda anotado para el cliente.
