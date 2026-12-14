# E5 · Avisos

**Épica del PRD:** E5 · **Prioridad:** Should · **Spec:** [06-avisos-y-senal](../specs/06-avisos-y-senal.md)
**Reglas:** R23.1–R23.5, R25.1–R25.5, R26.1–R26.4, R27.1–R27.7

Avisos dentro de la aplicación para el estudiante, historial de avisos con los no leídos y la Señal de urgencia en «Mis tareas». Funciona completo con el adapter en memoria; en Supabase está **bloqueado** hasta que exista la tabla `avisos`.

## H-E5-1 · Enterarme de tareas nuevas y por vencer

> Como estudiante, quiero enterarme cuando me asignan una tarea o cuando una de las mías está por vencer, para llegar a tiempo.

**Prioridad:** Should · **Estado:** Hecha (memoria) · implementada en Supabase · verificación alojada pendiente · **Responsable:** Milo (front), Juanda (tabla `avisos` y sincronización)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-E5-01 | Ana sin la tarea «Preparar el desayuno del sábado» | un admin se la asigna | en su Panel aparece «Nueva tarea para ti» y el contador sube en 1. |
| AC-E5-02 | una tarea de Ana que vence en 31 min | pasa 1 minuto | se crea un aviso «Próxima a vencer». |
| AC-E5-04 | una tarea de Ana que vence a las 08:30 | son las 08:31 | tiene el aviso «Tarea vencida». |

Más criterios: AC-E5-03, 05 a 08 en la spec 06.

## H-E5-2 · Enterarme de cambios en mis tareas

> Como estudiante, quiero enterarme cuando cambian la hora o el lugar de una tarea mía, o cuando ya no es mía, para no llegar tarde ni al aula equivocada.

**Prioridad:** Should · **Estado:** Hecha (memoria) · implementada en Supabase · verificación alojada pendiente · **Responsable:** Milo (front), Juanda (base)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-E5-10 | una tarea de Ana que vence hoy a las 09:30 | un admin cambia la hora a las 10:00 | Ana recibe «Cambió la hora». |
| AC-E5-13 | Ana y Luis en «Montar el audio del teatro» | un admin retira a Ana | Ana recibe «Ya no es tuya»; Luis no recibe nada. |
| AC-E5-09 | Ana y Sofía comparten una tarea | Sofía la confirma | Ana recibe «Completada por otra persona». |

Más criterios: AC-E5-11, 12, 14 a 16 en la spec 06.

## H-E5-3 · Ver de un vistazo qué exige atención

> Como estudiante, quiero ver de un vistazo al abrir la app si algo exige atención ya, para saber por dónde empezar.

**Prioridad:** Should · **Estado:** Hecha (memoria; V y P funcionan también sin avisos) · **Responsable:** Milo (front)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-E5-17 | sin vencidas, sin próximas y sin nuevas | Ana abre «Mis tareas» | no hay Señal de urgencia. |
| AC-E5-21 | 1 vencida, 1 próxima en 25 min y 2 nuevas | Ana abre «Mis tareas» | la Señal dice «¡SIGAMOS!» y «1 vencida · 1 en 25 min · 2 nuevas». |
| AC-E5-24 | la Señal visible | Ana la toca | se abre el Panel de avisos y sus avisos quedan leídos. |

Más criterios: AC-E5-18 a 20, 22, 23, 25 a 30 en la spec 06.

## H-E5-4 · Releer avisos anteriores

> Como estudiante, quiero volver a leer avisos anteriores, para no perder uno que no vi a tiempo.

**Prioridad:** Should · **Estado:** Hecha (memoria) · implementada en Supabase · verificación alojada pendiente · **Responsable:** Milo (front), Juanda (base)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-E5-31 | 3 avisos sin leer | se ve el encabezado | la Campana muestra «3» y se anuncia «Avisos, 3 sin leer». |
| AC-E5-33 | 3 avisos sin leer | Ana abre el Panel | ve todos sus avisos, del más reciente al más antiguo, y el contador desaparece. |
| AC-E5-35 | Ana sin avisos | abre el Panel | ve «Todavía no tienes avisos.» |

Más criterios: AC-E5-32, 34, 36 y 37 en la spec 06.
