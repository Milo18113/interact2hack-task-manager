# E2 · Gestión de tareas

**Épica del PRD:** E2 · **Prioridad:** Must · **Spec:** [03-gestion-de-tareas](../specs/03-gestion-de-tareas.md)
**Reglas:** R6.1–R6.5, R7.1–R7.3, R14.1–R14.4, R17.1–R17.3, R19.4

El administrador crea, edita, asigna, reagenda y archiva tareas con su fecha y hora de vencimiento, lugar, checklist y responsables. Los cambios pedidos en el demo (lugares, descripción, no editar en ejecución, reabrir) están en [E-cambios-demo-2-dic](E-cambios-demo-2-dic.md).

## H-E2-1 · Crear una tarea con checklist

> Como administrador, quiero crear una tarea con sus pasos, lugar y vencimiento, para que el staff sepa qué hacer, dónde y hasta cuándo.

**Prioridad:** Must · **Estado:** Hecha (memoria) · Supabase por verificar · **Responsable:** Milo (front), Juanda (`guardar_tarea`)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-E2-01 | un administrador en «Crear tarea» | guarda título, fecha y hora, lugar, 3 pasos y 2 responsables | la tarea aparece en Pendientes con «(0 de 3)» y sus dos responsables. |
| AC-E2-02 | el formulario | se guarda sin título, sin fecha o sin lugar | aparece el error bajo cada campo vacío y no se crea. |
| AC-E2-04 | una llamada directa a `guardar_tarea` con `pasos = []` | se ejecuta | la base responde `sin_pasos`. |

Más criterios: AC-E2-03, 05, 20 y 21 en la spec 03.

## H-E2-2 · Asignar a uno o varios estudiantes

> Como administrador, quiero asignar una tarea a uno o varios estudiantes, o dejarla sin asignar, para repartir el trabajo cuando ya sepa quién está libre.

**Prioridad:** Must · **Estado:** Hecha (memoria) · Supabase por verificar · **Responsable:** Milo (front), Juanda (base)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-E2-06 | el formulario sin responsables | se guarda | la tarea se crea en No asignadas. |
| AC-E2-07 | un admin y un estudiante dado de baja en los datos | se abre el Selector de responsables | ninguno de los dos aparece. |
| AC-E2-10 | una tarea Pendiente de Ana Torres | el admin agrega a Luis Mena | Luis la ve en «Mis tareas» y recibe «Nueva tarea para ti». |

Más criterios: AC-E2-08, 09 y 11 en la spec 03.

## H-E2-3 · Reagendar una tarea vencida o completada

> Como administrador, quiero reagendar una tarea vencida o completada, para corregir el plazo sin perder lo que ya se hizo.

**Prioridad:** Must · **Estado:** Hecha (memoria) · **Responsable:** Milo (front)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-E2-13 | una tarea Vencida con 1 de 3 pasos | el admin la reagenda para dentro de 2 horas | pasa a En ejecución con «(1 de 3)». |
| AC-E2-15 | una tarea Completada confirmada por Sofía Ruiz | el admin la reagenda | sigue Completada y conserva «Confirmó Sofía Ruiz…». |

Más criterios: AC-E2-12 y 14 en la spec 03.

## H-E2-4 · Archivar una tarea

> Como administrador, quiero archivar una tarea, para sacarla del tablero sin perder su información.

**Prioridad:** Must · **Estado:** Hecha (memoria) · Supabase por verificar · **Responsable:** Milo (front), Juanda (`archivar_tarea`)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-E2-16 | una tarea en su detalle | el admin toca «Archivar» y confirma | vuelve al tablero con «Archivaste «{titulo}».» y la tarea ya no está en ninguna lista. |
| AC-E2-17 | una tarea archivada | se abre `/tareas/{id}` | aparece «No encontramos esta página». |

Más criterios: AC-E2-18 y 19 en la spec 03.
