# Specs

Las specs dicen **cómo se construye** la herramienta a partir del PRD (`docs/prd/PRD.md`, qué hace) y del DESIGN.md (cómo se ve). Hay una spec por funcionalidad, con el nombre `NN-slug.md`. Cada una tiene, en este orden: historias, reglas del PRD que cubre, pantallas, criterios DADO / CUANDO / ENTONCES, tabla de archivos, verificación, resultados y pendientes.

Las historias y el estado de cada una están en el tablero: [`docs/backlog/README.md`](../backlog/README.md).

## Índice

| Spec | Qué define | Prioridad | Estado | Wireframes · capturas |
| --- | --- | --- | --- | --- |
| [00-arquitectura-y-datos.md](00-arquitectura-y-datos.md) | Capas hexagonales, ports, qué calcula el domain, modelo de datos en Supabase, RPC, RLS, Edge Function, variables de entorno, datos de demo. | Transversal | Vigente | — |
| [01-pantallas-y-textos.md](01-pantallas-y-textos.md) | Rutas y guards por perfil, contenido de cada pantalla y **todos los textos** de la interfaz. | Transversal | Vigente | — |
| [02-acceso-y-usuarios.md](02-acceso-y-usuarios.md) | Ingreso, contraseña, gestión y baja de estudiantes (E1). | Must | Hecha en memoria · Supabase por verificar | [wireframes](02-acceso-y-usuarios/wireframes/) · [capturas](02-acceso-y-usuarios/capturas/) |
| [03-gestion-de-tareas.md](03-gestion-de-tareas.md) | Crear, editar, asignar, reagendar y archivar tareas (E2). | Must | Hecha en memoria · Supabase por verificar | [wireframes](03-gestion-de-tareas/wireframes/) · [capturas](03-gestion-de-tareas/capturas/) |
| [04-ejecucion-de-tareas.md](04-ejecucion-de-tareas.md) | «Mis tareas», detalle, checklist compartido, guardar y confirmar (E3). | Must | Hecha en memoria · Supabase por verificar | [wireframes](04-ejecucion-de-tareas/wireframes/) · [capturas](04-ejecucion-de-tareas/capturas/) |
| [05-tablero.md](05-tablero.md) | Tablero de cumplimiento e Indicador (E4). | Must | Hecha en memoria · Supabase por verificar | [wireframes](05-tablero/wireframes/) · [capturas](05-tablero/capturas/) |
| [06-avisos-y-senal.md](06-avisos-y-senal.md) | Avisos (R23, R25), Señal de urgencia (R27), Campana y Panel de avisos (E5). | Should | Integrada en `master` · verificación alojada pendiente | [wireframes](06-avisos-y-senal/wireframes/) · [capturas](06-avisos-y-senal/capturas/) |
| [07-navegacion.md](07-navegacion.md) | Barra inferior de íconos, sidebar, Campana arriba, «Salir», logo. | Must (transversal) | Hecha | [wireframes](07-navegacion/wireframes/) · [capturas](07-navegacion/capturas/) |
| [08-guardar-y-confirmar.md](08-guardar-y-confirmar.md) | Un solo botón «Guardar cambios» que pasa a «Confirmar ejecución» (demo 2 dic). | Must (final) | Integrada en `master` · verificación alojada pendiente | [wireframes](08-guardar-y-confirmar/wireframes/) |
| [09-lugares.md](09-lugares.md) | Lugar como combobox con lista administrable (demo 2 dic). | Should (final) | Integrada en `master` · verificación alojada pendiente | [wireframes](09-lugares/wireframes/) |
| [10-descripcion-de-tarea.md](10-descripcion-de-tarea.md) | Campo «Descripción» del administrador (demo 2 dic). | Should (final) | Integrada en `master` · verificación alojada pendiente | [wireframes](10-descripcion-de-tarea/wireframes/) |
| [11-edicion-en-ejecucion-y-reabrir.md](11-edicion-en-ejecucion-y-reabrir.md) | Edición limitada en ejecución y reapertura (demo 2 dic). | Should (final) | Integrada en `master` · verificación alojada pendiente | [wireframes](11-edicion-en-ejecucion-y-reabrir/wireframes/) |
| [12-pulido-ui.md](12-pulido-ui.md) | Movimiento según el manual de marca y pulido de la navegación. | Should (final) | Implementada en `spec/12-pulido-ui` · revisión adversarial hecha · [PR](12-pulido-ui/pr.md) en revisión humana | [laboratorio](12-pulido-ui/wireframes/) |

Cambio de nombres del 2 dic: `E1-acceso-y-usuarios.md` → `02`, `E2-gestion-de-tareas.md` → `03`, `E3-ejecucion.md` → `04`, `E4-tablero.md` → `05`, `E5-avisos.md` → `06`. Los ids de criterios (`AC-E1-01`…) no cambiaron, para no romper las referencias de los tests.

## Orden de construcción

1. Spec 00 → scaffold, `domain/` con tests, migraciones de Supabase.
2. 02 (E1) → sin sesión no hay nada más.
3. 03 (E2) → el administrador necesita crear tareas para que existan.
4. 04 (E3) y 05 (E4) → se pueden construir en paralelo sobre los mismos datos.
5. 06 (E5) → solo si 02–05 están completos y verificados.
6. 07 → marco de navegación (2 dic).
7. Para la presentación final del 14 dic: 08, luego 10 y 09, y 11. Al final, 12 (pulido).

## Convenciones

- **Ids:** `AC-E{n}-{nn}` en las specs 02–06; `AC-NAV-{nn}` en la 07; `AC-{NN}-{nn}` en las specs 08–12. Historias: `H-E{n}-{n}`, `H-CD-{n}` (cambios del demo) y `H-PU-{n}` (pulido).
- **Reglas propuestas:** `RP-{NN}.{n}`. Son sub-reglas que una spec propone; pasan al PRD cuando el equipo las aprueba. Las de las specs 08 a 11 ya están en el PRD v1.3 (cada spec dice a qué regla pasó cada una).
- **`[DECISIÓN DE SPEC]`:** algo que ni el PRD ni el DESIGN.md decidían y que la spec fijó para poder construir. Se revisa con el equipo y, si aplica, se lleva al cliente.
- Si una spec contradice una regla del PRD, manda el PRD y se corrige la spec.
- La verificación de cada criterio está en la sección **Resultados** de su spec; [`verificacion.md`](verificacion.md) es solo el índice.
- **Wireframes y capturas:** `NN-slug/wireframes/<pantalla>-<ancho>.png` y `NN-slug/capturas/<pantalla>-<ancho>.png`, con el mismo nombre para poder compararlos.

## Decisiones de spec abiertas

| Dónde | Decisión |
| --- | --- |
| 00 §2.1 | «Ayer» y «Hace n días» para tareas completadas con fecha pasada. |
| 00 §3.2 | ~~Novedades se cuentan desde el último «Entendido»~~. Ya no aplica (1 dic): Novedades se reemplazó por la Señal de urgencia (PRD v1.2, R27). |
| 00 §3.2 | En la Señal de urgencia, una tarea completada no cuenta como nueva aunque su aviso de asignación siga sin leer. |
| 00 §4 | El checklist de una tarea completada queda en solo lectura (para responsables y para el formulario del administrador). |
| 01 §5.3 | Se permite crear una tarea con fecha pasada (nace Vencida), con advertencia. |
| 01 §5.4 | Los estudiantes dados de baja no aparecen en la lista de gestión. |
| 03 (casos borde) | Agregar un responsable a una tarea completada no genera aviso de asignación. |
| 01 §2 | Textos de los enlaces de regreso de los formularios: «‹ Tablero» (crear tarea), «‹ Tarea» (editar tarea) y «‹ Estudiantes» (crear y editar estudiante). |
| 08 | AC-08-08 (editar observaciones devuelve «Guardar cambios») y AC-08-09 (abrir con todo marcado muestra «Confirmar ejecución»). |
| 10 | Límite de 500 caracteres para la descripción. |
