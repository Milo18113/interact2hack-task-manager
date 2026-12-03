# Spec 03 · Gestión de tareas

**Épica:** E2 · **Prioridad:** Must · **Estado:** Hecha (adapter en memoria) · Back en Supabase escrito, falta verificar en remoto
**Versión:** 1.1 · **Fecha:** 2 de diciembre de 2026 (la 1.0 del 30 nov era `E2-gestion-de-tareas.md`)
**Pantallas y textos:** spec 01 §5.2–5.3 · **Datos:** spec 00 §3.1 (`tareas`, `pasos`, `responsables`), §4 (`guardar_tarea`, `archivar_tarea`)
**Componentes:** Campo de formulario, Editor de pasos del checklist, Selector de responsables, Botón, diálogo de §7.6 (DESIGN.md)
**Backlog:** [E2 · Gestión de tareas](../backlog/E2-gestion-de-tareas.md)

**Alcance.** El administrador crea una tarea con título, fecha y hora de vencimiento, lugar, checklist y responsables (cero o más estudiantes activos); la edita, la reagenda y la archiva. Ve el detalle de cualquier tarea no archivada en solo lectura.
**Fuera:** categorías (R6.4), restaurar archivadas (R17.3), borrar para siempre (R17.1), historial de cambios (E6, Could). Los cambios pedidos en el demo del 2 dic (lugares, descripción, no editar en ejecución, reabrir) están en las specs 09, 10 y 11.

## Historias

- **H-E2-1.** Como administrador, quiero crear una tarea con sus pasos, lugar y vencimiento, para que el staff sepa qué hacer, dónde y hasta cuándo.
- **H-E2-2.** Como administrador, quiero asignar una tarea a uno o varios estudiantes, o dejarla sin asignar, para repartir el trabajo cuando ya sepa quién está libre.
- **H-E2-3.** Como administrador, quiero reagendar una tarea vencida o completada, para corregir el plazo sin perder lo que ya se hizo.
- **H-E2-4.** Como administrador, quiero archivar una tarea, para sacarla del tablero sin perder su información.

## Reglas del PRD que cubre

[PRD §6](../prd/PRD.md#6-reglas-de-negocio): R6.1–R6.5, R7.1–R7.3, R14.1–R14.4, R17.1–R17.3, R19.4. Toca R25.2–R25.4 (avisos que genera editar, retirar y archivar; se construyen en la spec 06). Supuestos: S-02, S-08, S-10.

## Pantallas

Wireframes en [`03-gestion-de-tareas/wireframes/`](03-gestion-de-tareas/wireframes/) · capturas en [`03-gestion-de-tareas/capturas/`](03-gestion-de-tareas/capturas/).

| Pantalla | Ruta | Perfil | Qué hace |
| --- | --- | --- | --- |
| Crear tarea | `/tareas/nueva` | Admin | Título, fecha y hora, lugar, Editor de pasos, Selector de responsables. Regreso «‹ Tablero». |
| Editar o reagendar tarea | `/tareas/:id/editar` | Admin | Mismo formulario precargado; en una completada los pasos quedan bloqueados (R14.3). Regreso «‹ Tarea». |
| Detalle de tarea (solo lectura) | `/tareas/:id` | Admin | Checklist, observaciones y quién confirmó, sin poder marcar (R12.3, R19.4), con «Editar» y «Archivar». |
| Diálogo «Archivar» | sobre `/tareas/:id` | Admin | Confirma el archivo (R17). |

## Criterios DADO / CUANDO / ENTONCES

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-E2-01 | un administrador en «Crear tarea» | guarda título, fecha y hora, lugar, 3 pasos y 2 responsables | la tarea aparece en el tablero en el grupo **Pendientes** con «(0 de 3)» y sus dos responsables. | R6.1, R7.2, R9 |
| AC-E2-02 | el formulario de tarea | se guarda sin título, sin fecha o sin lugar | aparece el error bajo cada campo vacío y no se crea la tarea. | R6.2 |
| AC-E2-03 | el formulario con un solo paso | se intenta quitarlo | «Quitar» está deshabilitado con el motivo «La tarea necesita al menos un paso». | R6.2, D-22 |
| AC-E2-04 | una llamada directa a `guardar_tarea` con `pasos = []` | se ejecuta | la base responde `sin_pasos` y no crea la tarea. La UI muestra «Agrega al menos un paso.» | R6.2, D-22 |
| AC-E2-05 | el formulario con un paso escrito solo con espacios | se guarda | aparece «Escribe el paso {n} o quítalo.» y no se guarda. | R6.2 |
| AC-E2-06 | el formulario sin responsables | se guarda | la tarea se crea en el grupo **No asignadas**; la ayuda del Selector lo anticipa. | R6.3, R9 |
| AC-E2-07 | datos de prueba con un administrador y un estudiante dado de baja | se abre el Selector de responsables | ninguno de los dos aparece. | R7.1, R24.1, D-23 |
| AC-E2-08 | una llamada directa a `guardar_tarea` con el `id` de un administrador como responsable | se ejecuta | la base la rechaza (trigger de `responsables`). | R7.1 |
| AC-E2-09 | un estudiante con sesión | llama a `guardar_tarea` o `archivar_tarea` | la base responde `no_autorizado`. | R6.5, R7.3 |
| AC-E2-10 | una tarea Pendiente con Ana Torres | el administrador agrega a Luis Mena y guarda | Luis la ve en «Mis tareas» y recibe el aviso «Nueva tarea para ti». | R7.2, R7.3, R23.1 |
| AC-E2-11 | una tarea con Ana Torres y Luis Mena | el administrador quita a Luis y guarda | Luis deja de verla y recibe «Ya no es tuya · Te retiraron de «{titulo}»»; Ana no recibe nada. | R7.3, R18.1, R25.3 |
| AC-E2-12 | una tarea en ejecución con responsables | el administrador cambia su hora o su lugar | cada responsable recibe el aviso «Cambió la hora» / «Cambió el lugar» con el dato nuevo. Cambiar solo el título no genera aviso. | R25.2 |
| AC-E2-13 | una tarea **Vencida** con 1 de 3 pasos marcados | el administrador la reagenda para dentro de 2 horas | pasa a **En ejecución** con «(1 de 3)»; la ayuda del formulario lo anticipaba. | R14.1, R14.2, R14.4 |
| AC-E2-14 | una tarea **Vencida** sin pasos marcados y sin responsables | se reagenda para mañana | pasa a **No asignada**. | R14.4, R9 |
| AC-E2-15 | una tarea **Completada** confirmada por Sofía Ruiz | el administrador la reagenda | sigue **Completada**, conserva «Confirmó Sofía Ruiz…» y sus pasos marcados; el Editor de pasos queda bloqueado con su motivo. | R14.1–R14.3 |
| AC-E2-16 | una tarea cualquiera en su detalle | el administrador toca «Archivar» y confirma | vuelve al tablero con «Archivaste «{titulo}».»; la tarea ya no está en el tablero ni en la lista de sus responsables, y sigue en la base con `archivada_en`. | R17.1, R17.2 |
| AC-E2-17 | una tarea archivada | se abre `/tareas/{id}` (administrador o estudiante) | aparece «No encontramos esta página». No hay ninguna pantalla para ver o restaurar archivadas. | R17.2, R17.3 |
| AC-E2-18 | una tarea con responsables | se archiva | cada responsable recibe «Ya no es tuya · Se archivó «{titulo}». Ya no aparece en tu lista.» | R25.4 |
| AC-E2-19 | un administrador en el tablero | abre cualquier tarea | ve el detalle con checklist, observaciones y quién confirmó, **sin** poder marcar pasos ni escribir observaciones. | R19.4, R12.3 |
| AC-E2-20 | el formulario | se busca un campo de categoría | no existe. | R6.4 |
| AC-E2-21 | un administrador elige una fecha y hora que ya pasaron | guarda | se crea y aparece en **Vencidas**; bajo el campo se le avisó antes de guardar. | R9, R15.1 |

### Casos borde

- Quitar a todos los responsables de una tarea En ejecución → pasa a **No asignada** aunque tenga pasos marcados (R9: No asignada va antes que En ejecución).
- Agregar un responsable a una tarea **Completada**: se permite; la ve como Completada. No recibe aviso de asignación `[DECISIÓN DE SPEC]`: no hay nada que hacer.
- Editar el texto de un paso ya marcado en una tarea no completada: el paso sigue marcado.
- Quitar un paso no marcado de una tarea con todos los demás marcados: la tarea queda con todos los pasos marcados, lista para confirmar; **no** se confirma sola (R11.2: la confirma un responsable).

## Tabla de archivos

| Archivo | Capa | Qué hace |
| --- | --- | --- |
| `src/domain/task/Task.ts`, `status.ts` | domain | Entidad tarea y estado según R9 (incluido el recálculo al reagendar, R14.4). |
| `src/application/ports/TaskRepository.ts` | application | `create`, `update`, `archive`, `getById`. |
| `src/infrastructure/memory/MemoryTaskRepository.ts`, `notices.ts` | infrastructure | Adapter de demo: valida R6.2 y R7.1, conserva avance al reagendar, genera avisos de asignación, cambio, retiro y archivo. |
| `src/infrastructure/supabase/SupabaseTaskRepository.ts`, `taskRows.ts`, `pagedRows.ts` | infrastructure (Juanda) | Adapter real: `guardar_tarea`, archivo y lectura paginada. |
| `supabase/migrations/000_rpc_tareas.sql`, `004_admin_write_consistency.sql` | base (Juanda) | RPC `guardar_tarea` (rechaza `sin_pasos`, responsables que no son estudiantes) y altas y ediciones idempotentes. |
| `src/ui/pages/tasks/TaskFormPage.tsx` | ui | Carga datos, decide destino al guardar y el enlace de regreso. |
| `src/ui/pages/tasks/AdminTaskActions.tsx` (+ `.css`) | ui | «Editar» y «Archivar» con diálogo, dentro del detalle. |
| `src/ui/components/tasks/TaskForm.tsx`, `StepsEditor.tsx`, `AssigneePicker.tsx` (+ `.css`) | ui | Formulario, Editor de pasos (DESIGN §7.12) y Selector de responsables (§7.13). |
| `src/ui/components/tasks/taskFormModel.ts`, `stepDraft.ts`, `zonedDateTime.ts` | ui | Validación, borrador de pasos y fecha y hora en `America/Guayaquil`. |
| `src/ui/hooks/tasks/useTaskFormData.ts` | ui | Carga la tarea y los estudiantes activos. |
| `src/ui/copy/taskForm.ts` | ui | Textos (spec 01 §5.3). |
| `src/ui/pages/tasks/TaskDetailPage.tsx` | ui | Detalle compartido con la spec 04; en admin, solo lectura. |
| `src/ui/pages/tasks/taskForm.test.tsx`, `src/ui/components/tasks/tasks.test.tsx`, `taskFormModel.test.ts`, `src/infrastructure/supabase/SupabaseTaskRepository.test.ts` | tests | Formulario, componentes, validación y payloads del adapter. |

## Verificación

1. `npx vitest run src/ui/pages/tasks/taskForm.test.tsx src/ui/components/tasks src/infrastructure/supabase/SupabaseTaskRepository.test.ts`.
2. `npm run check:design`.
3. Recorrido manual como `daniela.cruz@ejemplo.edu`: crear una tarea con 3 pasos y 2 responsables → aparece en Pendientes con «(0 de 3)»; guardar sin pasos → error; reagendar una vencida → cambia de grupo; archivar → sale del tablero.
4. Con Supabase: llamar `guardar_tarea` con `pasos = []` y con un administrador como responsable (AC-E2-04, 08) y como estudiante (AC-E2-09).
5. D-22 (no se guarda sin pasos) y D-23 (el selector solo ofrece estudiantes activos) en el navegador.

## Resultados

**Tests (2 dic, todos en verde):** `taskForm.test.tsx` 18 · `tasks.test.tsx` 13 · `taskFormModel.test.ts` 19 · `SupabaseTaskRepository.test.ts` 12 (parte de E2) → **62**, más las reglas de tareas de `memory.test.ts`.

| Criterios | Evidencia automatizada | Pendiente en Supabase |
| --- | --- | --- |
| AC-E2-01–07, 13, 15, 16, 17 (formulario), 19–21 | Formularios, checklist completado bloqueado, reasignación, reagendado, archivo, payloads del adapter. | Verificar escrituras, RLS y concurrencia con cuentas reales. |
| AC-E2-08, 09 | Validados por la RPC y el adapter en memoria. | Llamar la RPC directamente como estudiante y con un admin de responsable. |
| AC-E2-10–12, 18 | Avisos generados por el adapter en memoria (`memory.test.ts`). | **Bloqueado:** Supabase no tiene tabla `avisos` (spec 06). |
| AC-E2-14 | Cubierto por `status.test.ts` (R9) y el adapter. | — |

**Diseño:** D-01 a D-03 en verde. D-22 y D-23 cubiertos por `tasks.test.tsx` y `taskForm.test.tsx`. Las capturas de trabajo del 1 dic (1280 y 390 px) no mostraron scroll horizontal.

**Capturas:**

| Pantalla | Ancho | Wireframe | Captura | ¿Coincide? |
| --- | --- | --- | --- | --- |
| Crear tarea | 1280 | [wireframe](03-gestion-de-tareas/wireframes/tarea-nueva-1280.png) | [captura](03-gestion-de-tareas/capturas/tarea-nueva-1280.png) | Parcial: los pasos van en una segunda columna a la derecha y el Selector muestra la lista completa de estudiantes con casillas (wireframe: una columna, chips y buscador). La fecha sale como «mm/dd/yyyy» por el idioma del navegador de captura (en-US). |
| Crear tarea | 390 | [wireframe](03-gestion-de-tareas/wireframes/tarea-nueva-390.png) | [captura](03-gestion-de-tareas/capturas/tarea-nueva-390.png) | Parcial: los responsables van antes de los pasos (wireframe: pasos antes) y hay un botón «Cancelar» que el wireframe no tiene. |
| Reagendar tarea vencida | 1280 | [wireframe](03-gestion-de-tareas/wireframes/tarea-reagendar-1280.png) | [captura](03-gestion-de-tareas/capturas/tarea-reagendar-1280.png) | Parcial: el aviso de reagendar es la ayuda bajo la fecha, no un banner arriba; el formulario muestra además pasos y responsables. |
| Detalle (admin, solo lectura) | 1280 | [wireframe](03-gestion-de-tareas/wireframes/detalle-admin-1280.png) | [captura](03-gestion-de-tareas/capturas/detalle-admin-1280.png) | Sí |
| Diálogo «Archivar» | 1280 | [wireframe](03-gestion-de-tareas/wireframes/archivar-1280.png) | [captura](03-gestion-de-tareas/capturas/archivar-1280.png) | Parcial: orden de botones invertido («Archivar» primero, wireframe: «Cancelar» primero). Ver Pendientes. |

## Pendientes

- **Juanda · back:** verificar `guardar_tarea` y el archivo con RLS en el proyecto remoto; los avisos de AC-E2-10–12 y 18 esperan la tabla `avisos` (spec 06).
- **Milo · front (bug de las capturas del 2 dic):** el diálogo «Archivar» pone la acción destructiva primero («Archivar», luego «Cancelar»), al revés que el wireframe y que el diálogo «Dar de baja» (spec 02), que pone «Cancelar» primero para que el foco inicial caiga en la opción segura. Unificar el orden.
- **Milo · front:** los cambios del demo que tocan esta pantalla: lugar como combobox (spec 09), descripción (spec 10), no editar en ejecución y reabrir (spec 11).
- **Ambos · docs:** DESIGN §7.12 no menciona los botones «Subir paso n» y «Bajar paso n»; spec 01 §5.3 no tiene los textos marcados `[DECISIÓN]` en `copy/taskForm.ts` (cancelar, error al guardar, sin estudiantes activos). Falta el token `--texto-chip` (13 px) para los chips del Selector.
- `[DECISIÓN DE SPEC]` sin revisar: tarea con fecha pasada nace Vencida con advertencia (spec 01 §5.3); agregar un responsable a una completada no genera aviso; la hora que no se toca conserva el instante exacto para no disparar un «Cambió la hora» falso.
