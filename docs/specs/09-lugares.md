# Spec 09 · Lugares del evento

**Épica:** E2 (cambio pedido en el demo del 2 dic) · **Prioridad:** Should para la presentación final · **Estado:** integrada en `master` · verificación en Supabase alojado pendiente
**Versión:** 1.0 · **Fecha:** 2 de diciembre de 2026 · **Origen:** [demo al cliente, cambio 2](../cliente/demo-2-dic.md) (profesor y cliente; Juanda anotó los lugares)
**Backlog:** [Cambios del demo, H-CD-3 y H-CD-4](../backlog/E-cambios-demo-2-dic.md)

**Alcance.** El lugar de una tarea deja de ser un texto libre y pasa a ser un **combobox**: una lista de lugares del evento en la que también se puede escribir uno nuevo. La lista inicial es **Salón Azul, Patio interno Da Vinci, Casa Blanca, Teatro Shakespeare y Teatro Calderón**. Junto al campo hay un botón de ícono de lápiz, «Editar lugares», con el que el administrador agrega y quita lugares de la lista.
**Ortografía:** en las notas del demo venía «sheakespear» y «davinci»; se usa «Teatro Shakespeare» y «Patio interno Da Vinci». Confirmar con el cliente los nombres oficiales del campus.
**Fuera:** mapas o indicaciones de cómo llegar; lugares por estudiante.

## Historias

- **H-CD-3.** Como administrador, quiero elegir el lugar de una lista, para escribirlo igual en todas las tareas y no equivocarme de nombre.
- **H-CD-4.** Como administrador, quiero agregar o quitar lugares de esa lista, para adaptarla a los espacios que de verdad usa el evento.

## Reglas del PRD que cubre

[PRD §6](../prd/PRD.md#6-reglas-de-negocio): R6.1 y R6.2 (el lugar sigue siendo obligatorio), R6.5 (solo el admin edita tareas), R25.2 (cambiar el lugar avisa a los responsables; no cambia).

**Sub-reglas propuestas.** Ya están en el PRD v1.3 como R28: RP-09.1 → R28.1, RP-09.2 → R28.2, RP-09.3 → R28.3 y R28.4, RP-09.4 → R28.5 (S-23), RP-09.5 → R28.6 (S-24). Los criterios siguen citando los RP:

| Id | Regla propuesta |
| --- | --- |
| RP-09.1 | El lugar de una tarea se elige de la **lista de lugares del evento** o se escribe uno nuevo. |
| RP-09.2 | La lista empieza con Salón Azul, Patio interno Da Vinci, Casa Blanca, Teatro Shakespeare y Teatro Calderón. |
| RP-09.3 | Solo un administrador agrega o quita lugares de la lista. Dos lugares no pueden llamarse igual (sin distinguir mayúsculas). |
| RP-09.4 | Quitar un lugar de la lista no cambia las tareas que ya lo usan: conservan el nombre con que se guardaron. `[a confirmar con el cliente]` |
| RP-09.5 | Un lugar escrito a mano en una tarea vale solo para esa tarea; no se agrega solo a la lista. `[a confirmar con el cliente]` |

## Pantallas

Wireframes en [`09-lugares/wireframes/`](09-lugares/wireframes/).

| Pantalla | Ruta | Qué cambia |
| --- | --- | --- |
| Formulario de tarea · campo «Lugar» | `/tareas/nueva`, `/tareas/:id/editar` | Combobox con la lista y la opción de escribir; a su derecha, botón de ícono `pencil` «Editar lugares» (44 × 44 px). |
| Diálogo «Editar lugares» | sobre el formulario | Lista de lugares con «Quitar» en cada uno y un campo «Nuevo lugar» con «Agregar». |

## Criterios DADO / CUANDO / ENTONCES

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-09-01 | un administrador en «Crear tarea» | abre el campo «Lugar» | ve los cinco lugares de la lista inicial, en orden alfabético. | RP-09.1, RP-09.2 |
| AC-09-02 | el combobox abierto | escribe «tea» | la lista se filtra a «Teatro Calderón» y «Teatro Shakespeare». | RP-09.1 |
| AC-09-03 | el combobox | escribe «Auditorio Norte», que no está en la lista, y guarda | la tarea se guarda con «Auditorio Norte»; la lista sigue con sus cinco lugares. | RP-09.1, RP-09.5 |
| AC-09-04 | el campo vacío | guarda la tarea | ve el error de lugar obligatorio, como hoy. | R6.2 |
| AC-09-05 | el formulario | toca el lápiz «Editar lugares» | se abre el diálogo con la lista; el foco entra al diálogo y Esc lo cierra devolviendo el foco al lápiz. | RP-09.3, D-10 |
| AC-09-06 | el diálogo | agrega «Coliseo» | aparece en la lista del diálogo y en el combobox. | RP-09.3 |
| AC-09-07 | el diálogo | agrega «salón azul» | ve «Ya hay un lugar con ese nombre.» y no se agrega. | RP-09.3 |
| AC-09-08 | una tarea con lugar «Casa Blanca» | el administrador quita «Casa Blanca» de la lista | la tarea sigue diciendo «Casa Blanca». | RP-09.4 |
| AC-09-09 | un estudiante con sesión | llama a la RPC de lugares para agregar o quitar | la base responde `no_autorizado`. | RP-09.3 |
| AC-09-10 | el combobox | se recorre con el teclado | flechas para moverse, Enter para elegir, Esc para cerrar; se anuncia como combobox con su lista. | D-10, D-11 |

## Tabla de archivos

| Archivo | Capa | Cambio |
| --- | --- | --- |
| `supabase/migrations/009_lugares.sql` | base | Tabla `lugares` (`id`, `nombre citext unique`, `creado_en`), RLS para perfiles activos, RPC de administrador y cinco lugares iniciales. `tareas.lugar` sigue siendo texto. |
| `src/domain/place/Place.ts` (nuevo) | domain | Lugar y comparación sin mayúsculas. |
| `src/application/ports/PlaceRepository.ts` (nuevo) | application | `list`, `add`, `remove`. |
| `src/infrastructure/memory/MemoryPlaceRepository.ts`, `state.ts` | infrastructure | Catálogo de demo persistente con valor inicial para sesiones antiguas. |
| `src/infrastructure/supabase/SupabasePlaceRepository.ts` (nuevo) | infrastructure (Juanda) | Adapter real. |
| `src/ui/components/tasks/PlaceCombobox.tsx`, `TaskPlaceField.tsx`, `EditPlacesDialog.tsx` y estilos | ui | Combobox accesible, carga de catálogo y diálogo. |
| `src/ui/components/tasks/TaskForm.tsx` | ui | Usa `PlaceCombobox` en lugar del campo de texto. |
| `src/ui/components/Icon/Icon.tsx` | ui | Ícono nuevo `pencil`, mismo trazo que el resto. |
| `src/ui/copy/taskForm.ts` | ui | Textos del combobox y del diálogo. |

**Documentos actualizados:** DESIGN.md y specs 00 y 01. Las reglas propuestas esperan confirmación antes de incorporarse al PRD.

## Verificación

1. Tests del combobox y del diálogo con Testing Library (AC-09-01 a 08, 10) y del adapter en memoria.
2. Con Supabase: AC-09-09 llamando la RPC como estudiante.
3. Recorrido manual a 1280 y 390 px.

## Resultados

| Criterios | Resultado |
| --- | --- |
| AC-09-01–04, 10 | ✅ Tests de formulario para orden, filtro, elección con flechas y Enter, Esc, texto personalizado y lugar obligatorio. |
| AC-09-05–08 | ✅ Tests de formulario para foco del diálogo, alta, duplicados, retiro, foco al retirar y conservación del lugar de la tarea. Incluye recuperación cuando se pierde la respuesta de un alta aplicada. |
| AC-09-09 | ✅ PostgreSQL local con 000–009. El estudiante puede consultar el catálogo y recibe `no_autorizado` al agregar o quitar. RLS y permisos impiden escrituras directas y lectura anónima. |

Pasaron typecheck, lint, diseño, build y 334 tests. Vite emitió su aviso de tamaño del bundle.
[Revisión adversarial](09-lugares/revision-adversarial.md).

Chromium verificó el catálogo, la selección por teclado, el botón de 44 × 44 px y el retorno del
foco a 1280, 390 y 360 px. Las capturas conservan el orden del wireframe con el tema de la app y
el diálogo estándar. El control de cierre dice «Cerrar».

| Pantalla | Capturas |
| --- | --- |
| Catálogo abierto | [1280](09-lugares/capturas/lugar-combobox-1280.png) · [390](09-lugares/capturas/lugar-combobox-390.png) · [360](09-lugares/capturas/lugar-combobox-360.png) |
| Editar lugares | [1280](09-lugares/capturas/editar-lugares-1280.png) · [390](09-lugares/capturas/editar-lugares-390.png) · [360](09-lugares/capturas/editar-lugares-360.png) |

## Pendientes

- **Juanda · back:** verificar las RPC de `009_lugares.sql`, migración reportada como aplicada, en Supabase alojado.
- **Preguntas abiertas para el cliente:** RP-09.4 (qué pasa con las tareas al quitar un lugar) y RP-09.5 (si «Otro» agrega el lugar a la lista); nombres oficiales de los cinco lugares.
