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
| [06-avisos-y-senal.md](06-avisos-y-senal.md) | Avisos (R23, R25), Señal de urgencia (R27), Campana y Panel de avisos (E5). | Should | En PR · Supabase alojado por verificar | [wireframes](06-avisos-y-senal/wireframes/) · [capturas](06-avisos-y-senal/capturas/) |
| [07-navegacion.md](07-navegacion.md) | Barra inferior de íconos, sidebar, Campana arriba, «Salir», logo. | Must (transversal) | Hecha | [wireframes](07-navegacion/wireframes/) · [capturas](07-navegacion/capturas/) |
| [08-guardar-y-confirmar.md](08-guardar-y-confirmar.md) | Un solo botón «Guardar cambios» que pasa a «Confirmar ejecución» (demo 2 dic). | Must (final) | En PR · revisión humana pendiente | [wireframes](08-guardar-y-confirmar/wireframes/) |
| [09-lugares.md](09-lugares.md) | Lugar como combobox con lista administrable (demo 2 dic). | Should (final) | Pendiente · necesita back | [wireframes](09-lugares/wireframes/) |
| [10-descripcion-de-tarea.md](10-descripcion-de-tarea.md) | Campo «Descripción» del administrador (demo 2 dic). | Should (final) | En PR · Supabase alojado por verificar | [wireframes](10-descripcion-de-tarea/wireframes/) |
| [11-edicion-en-ejecucion-y-reabrir.md](11-edicion-en-ejecucion-y-reabrir.md) | Edición limitada en ejecución y reapertura (demo 2 dic). | Should (final) | En PR · Supabase por verificar | [wireframes](11-edicion-en-ejecucion-y-reabrir/wireframes/) |
