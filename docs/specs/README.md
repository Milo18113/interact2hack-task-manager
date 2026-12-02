# Specs del Avance 3

Las specs dicen **cómo se construye** la herramienta a partir del PRD (`docs/prd/PRD.md`, qué hace) y del DESIGN.md (cómo se ve). Cada criterio de aceptación está escrito en formato DADO / CUANDO / ENTONCES y cita las sub-reglas del PRD (R4.1, R11.2…) y, si toca la interfaz, los criterios de diseño (D-xx).

| Spec | Qué define | Prioridad |
| --- | --- | --- |
| [00-arquitectura-y-datos.md](00-arquitectura-y-datos.md) | Capas hexagonales, ports, qué calcula el domain, modelo de datos en Supabase, RPC, RLS, Edge Function, variables de entorno, datos de demo. | Transversal |
| [01-pantallas-y-textos.md](01-pantallas-y-textos.md) | Rutas y guards por perfil, contenido de cada pantalla y **todos los textos** de la interfaz. | Transversal |
| [E1-acceso-y-usuarios.md](E1-acceso-y-usuarios.md) | Ingreso, contraseña, gestión y baja de estudiantes. | Must |
| [E2-gestion-de-tareas.md](E2-gestion-de-tareas.md) | Crear, editar, asignar, reagendar y archivar tareas. | Must |
| [E3-ejecucion.md](E3-ejecucion.md) | «Mis tareas», detalle, checklist compartido, guardar y confirmar. | Must |
| [E4-tablero.md](E4-tablero.md) | Tablero de cumplimiento e Indicador. | Must |
| [E5-avisos.md](E5-avisos.md) | Avisos (R23, R25), Señal de urgencia (R27), Campana y Panel de avisos. | Should |

## Orden de construcción

1. Spec 00 → scaffold, `domain/` con tests, migraciones de Supabase.
2. E1 → sin sesión no hay nada más.
3. E2 → el administrador necesita crear tareas para que existan.
4. E3 y E4 → se pueden construir en paralelo sobre los mismos datos.
5. E5 → solo si E1–E4 están completos y verificados.

## Convenciones

- **Ids:** `AC-E{n}-{nn}` para criterios; `H-E{n}-{n}` para historias.
- **`[DECISIÓN DE SPEC]`:** algo que ni el PRD ni el DESIGN.md decidían y que la spec fijó para poder construir. Se revisa con el equipo y, si aplica, se lleva al cliente.
- Si una spec contradice una regla del PRD, manda el PRD y se corrige la spec.
- La verificación de cada criterio se anota en `verificacion.md` (se crea en la Fase 11 del plan).

## Decisiones de spec abiertas

| Dónde | Decisión |
| --- | --- |
| 00 §2.1 | «Ayer» y «Hace n días» para tareas completadas con fecha pasada. |
| 00 §3.2 | ~~Novedades se cuentan desde el último «Entendido»~~. Ya no aplica (1 dic): Novedades se reemplazó por la Señal de urgencia (PRD v1.2, R27). |
| 00 §3.2 | En la Señal de urgencia, una tarea completada no cuenta como nueva aunque su aviso de asignación siga sin leer. |
| 00 §4 | El checklist de una tarea completada queda en solo lectura (para responsables y para el formulario del administrador). |
| 01 §5.3 | Se permite crear una tarea con fecha pasada (nace Vencida), con advertencia. |
| 01 §5.4 | Los estudiantes dados de baja no aparecen en la lista de gestión. |
| E2 (casos borde) | Agregar un responsable a una tarea completada no genera aviso de asignación. |
| 01 §2 | Textos de los enlaces de regreso de los formularios: «‹ Tablero» (crear tarea), «‹ Tarea» (editar tarea) y «‹ Estudiantes» (crear y editar estudiante). |
