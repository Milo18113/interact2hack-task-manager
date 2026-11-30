# Spec 00 · Arquitectura y datos

**Versión:** 1.0 · **Fecha:** 30 de noviembre de 2026
**Cubre:** todas las épicas. Esta spec sí tiene detalle técnico; el PRD no.

## 1. Capas

Arquitectura hexagonal. Las flechas indican quién depende de quién.

```mermaid
flowchart LR
  UI["ui/ (React: páginas, componentes, hooks)"] --> APP["application/ (casos de uso)"]
  APP --> DOM["domain/ (reglas puras)"]
  APP --> PORTS["application/ports (interfaces)"]
  INFRA["infrastructure/supabase (adapters)"] -. implementa .-> PORTS
  INFRA --> SB[("Supabase: Auth, Postgres + RLS, RPC, Edge Function")]
```

| Capa | Responsabilidad | Puede importar |
| --- | --- | --- |
| `domain/` | Tipos y reglas puras: estado (R9), próxima a vencer (R16.1), orden (R19.3, R20), fechas en palabras, si se puede confirmar (R11.1), conteo de novedades (R25.2). Sin `Date.now()`: la hora actual entra como parámetro. | Nada fuera de `domain/`. |
| `application/` | Casos de uso que orquestan ports y domain (`confirmTask`, `saveProgress`, `createTask`, `listMyTasks`, `getBoard`…). Ports como interfaces TypeScript. | `domain/`. |
| `infrastructure/` | Adapters de Supabase que implementan los ports y traducen filas ↔ entidades. Lectura y validación de variables de entorno. | `application/ports`, `domain/`, `@supabase/supabase-js`. |
| `ui/` | Páginas, componentes de DESIGN.md §7, hooks, rutas y guards. Cero reglas de negocio en componentes. | `application/`, `domain/` (solo tipos y formateadores). |

El cableado (qué adapter implementa cada port) se hace una sola vez en `src/ui/app-context.tsx` con un React Context: patrón **Dependency Injection** por composición. Los tests de `application/` usan adapters en memoria.

### 1.1 Ports

| Port | Métodos principales |
| --- | --- |
| `AuthService` | `signIn(email, password)`, `signOut()`, `currentSession()`, `requestPasswordReset(email)`, `updatePassword(newPassword)`, `verifyPassword(email, password)` |
| `UserRepository` | `getCurrentProfile()`, `listStudents({ activeOnly })`, `createStudent(input)`, `updateStudent(id, input)`, `disableStudent(id)` |
| `TaskRepository` | `listForBoard()`, `listMine()`, `getById(id)`, `create(input)`, `update(id, input)`, `archive(id)`, `saveProgress(id, changes, notes)`, `confirm(id)` |
| `NoticeRepository` | `listMine()`, `countUnread()`, `markAllRead()`, `getNews()`, `dismissNews()`, `syncTimeNotices()` |
| `Clock` | `now(): Date` |

## 2. Qué calcula el domain y qué guarda la base

La base guarda **hechos**; el domain **deriva** lo que depende de la hora actual. Así el estado nunca queda desactualizado en la base.

| Dato | Dónde vive | Cómo |
| --- | --- | --- |
| Estado de la tarea (R9) | domain `computeStatus(task, now)` | Primera condición que se cumpla: `confirmedAt` → Completada; `now ≥ dueAt` → Vencida; sin responsables → No asignada; algún paso marcado → En ejecución; si no, Pendiente. |
| Próxima a vencer (R16.1) | domain `isDueSoon(task, now)` | Estado ∈ {No asignada, Pendiente, En ejecución} y `0 < dueAt − now ≤ 30 min`. Minutos que se muestran: `ceil((dueAt − now) / 60 000)`. |
| Orden (R19.3, R20) | domain `sortForBoard(tasks, now)` | Grupo en el orden Vencidas, En ejecución, Pendientes, No asignadas, Completadas; dentro del grupo, ascendente por `abs(dueAt − now)`. Empate: por título. |
| Fecha en palabras | domain `relativeDay(dueAt, now, status)` | Ver §2.1. |
| Avance «2 de 5» | domain | Pasos marcados / total. |
| ¿Se puede confirmar? (R11.1) | domain **y** base | El domain decide qué muestra la UI; la RPC `confirmar_tarea` lo vuelve a validar. |
| Conteo por estado (R22) | domain `countByStatus(tasks, now)` | Sobre las mismas tareas del tablero. |
| Quién confirmó y cuándo (R11.4) | base | `tareas.confirmada_por`, `tareas.confirmada_en`. |
| Avisos y novedades (R23, R25, R26) | base | Tabla `avisos` (§3). El domain agrupa los no vistos por tipo para la tarjeta de Novedades. |

### 2.1 Fecha en palabras

Se calcula por **día calendario** en la zona horaria del evento, `America/Guayaquil` (variable `VITE_EVENT_TIMEZONE`, por defecto esa).

| Caso | Texto |
| --- | --- |
| Estado Vencida | «Venció» |
| Mismo día | «Hoy» |
| Día siguiente | «Mañana» |
| n ≥ 2 días después | «En n días» |
| Completada con fecha pasada: día anterior | «Ayer» `[DECISIÓN DE SPEC]` |
| Completada con fecha pasada: n ≥ 2 días antes | «Hace n días» `[DECISIÓN DE SPEC]` |

La hora va aparte, en formato 24 h `hh:mm`. En el tablero se agrega el avance: «Mañana (2 de 5)».

> `[DECISIÓN DE SPEC]` DESIGN.md solo define «Hoy», «Mañana», «En n días» y «Venció». Una tarea completada cuya fecha ya pasó no está vencida, así que necesita otro texto. Validar con el equipo.

## 3. Modelo de datos (Supabase / Postgres)

```mermaid
erDiagram
  perfiles ||--o{ responsables : "es responsable"
  tareas ||--o{ responsables : tiene
  tareas ||--|{ pasos : tiene
  perfiles ||--o{ avisos : recibe
  tareas ||--o{ avisos : origina
  perfiles |o--o{ tareas : "confirmó"
```

### 3.1 Tablas

**`perfiles`**: un registro por usuario de `auth.users` (R1, R4).

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | `uuid` PK | = `auth.users.id` |
| `nombre` | `text` not null | R4.1 |
| `correo` | `citext` not null **unique** | R4.1, R4.3. Se mantiene igual a `auth.users.email`. |
| `telefono` | `text` not null | R4.1 |
| `perfil` | enum `perfil_usuario` (`administrador`, `estudiante`) not null | R1.1, R1.2 |
| `activo` | `boolean` not null default `true` | R24.1 |
| `novedades_desde` | `timestamptz` not null default `now()` | Desde cuándo se cuentan novedades (R25.1, R25.3). Se mueve a `now()` al tocar «Entendido». |
| `creado_en` | `timestamptz` default `now()` | |

**`tareas`** (R6.1)

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | `uuid` PK default `gen_random_uuid()` | |
| `titulo` | `text` not null, `check (length(trim(titulo)) > 0)` | R6.2 |
| `vence_en` | `timestamptz` not null | R6.2 |
| `lugar` | `text` not null, `check (length(trim(lugar)) > 0)` | R6.2 |
| `observaciones` | `text` not null default `''` | R13.1, R13.2 |
| `confirmada_por` | `uuid` null → `perfiles.id` | R11.4. **No** se borra al dar de baja (R24.4). |
| `confirmada_en` | `timestamptz` null | R11.4 |
| `archivada_en` | `timestamptz` null | R17.1 |
| `creada_por` | `uuid` not null → `perfiles.id` | |
| `creada_en`, `actualizada_en` | `timestamptz` | `actualizada_en` por trigger |

**`pasos`** (R6.2, R10)

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `tarea_id` | `uuid` not null → `tareas.id` on delete cascade | |
| `orden` | `smallint` not null | 1, 2, 3… → «01», «02» en la UI |
| `texto` | `text` not null, no vacío | |
| `marcado` | `boolean` not null default `false` | Uno solo por tarea, compartido (R10) |
| `marcado_por` | `uuid` null → `perfiles.id` | |
| `marcado_en` | `timestamptz` null | |

Al menos un paso por tarea (R6.2): lo garantiza la RPC `guardar_tarea` (§4), que crea o edita la tarea y sus pasos en una transacción y rechaza listas vacías.

**`responsables`** (R7)

| Columna | Tipo | Notas |
| --- | --- | --- |
| `tarea_id` | `uuid` → `tareas.id` on delete cascade | PK compuesta |
| `estudiante_id` | `uuid` → `perfiles.id` | PK compuesta. Trigger: el perfil debe ser `estudiante` y `activo` (R7.1). |
| `asignado_en` | `timestamptz` default `now()` | Para el aviso de asignación (R23.1) |

**`avisos`**: guarda los avisos de R23 y los eventos de Novedades de R25 (R26.1). Un registro por estudiante destinatario.

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `estudiante_id` | `uuid` not null → `perfiles.id` | Destinatario. Nunca un administrador (R23.5). |
| `tarea_id` | `uuid` not null → `tareas.id` | |
| `tipo` | enum `tipo_aviso` | Ver tabla de tipos. |
| `actor_id` | `uuid` null → `perfiles.id` | Quién lo causó (el administrador que editó, el compañero que completó). |
| `datos` | `jsonb` not null default `'{}'` | Instantánea para el texto: título, lugar, hora, nombre del actor, pasos que faltan, campo que cambió. Así el aviso se lee igual aunque la tarea cambie después. |
| `vence_en_ref` | `timestamptz` null | Para `proxima` y `vencida`: el vencimiento al que se refiere. |
| `creado_en` | `timestamptz` not null default `now()` | La hora del aviso (R26.2). |
| `leido_en` | `timestamptz` null | R26.3, R26.4 |

Índice único parcial `(estudiante_id, tarea_id, tipo, vence_en_ref) where tipo in ('proxima','vencida')`: un solo aviso por vencimiento, aunque la sincronización corra muchas veces. Si la tarea se reagenda (R14.1), el nuevo vencimiento puede generar sus propios avisos.

| `tipo` | Origen | Aviso R23 | Cuenta en Novedades (R25.2) |
| --- | --- | --- | --- |
| `asignada` | Trigger al insertar en `responsables` | Sí (R23.1) | «n tareas nuevas» |
| `proxima` | RPC `sincronizar_avisos` | Sí (R23.2) | No (estado en vivo) |
| `vencida` | RPC `sincronizar_avisos` | Sí (R23.3) | «n venció» |
| `cambio_hora_lugar` | Trigger al cambiar `vence_en` o `lugar` | No (solo panel) | «n cambió de hora o lugar» |
| `retirado` | Trigger al borrar de `responsables` por edición del admin | No (solo panel) | «n ya no es tuya» |
| `archivada` | Trigger al poner `archivada_en` | No (solo panel) | «n ya no es tuya» |
| `completada_por_otro` | RPC `confirmar_tarea`, para los demás responsables | No (solo panel) | «n completada por {nombre}» |

El Panel de avisos (DESIGN.md §7.10) lista todos los tipos; el contador de la Campana cuenta los no leídos de todos los tipos.

### 3.2 Novedades (R25)

- Son los avisos del estudiante con `creado_en > perfiles.novedades_desde` y tipo distinto de `proxima`.
- Se muestran mientras haya al menos uno (R25.4) y hasta que el estudiante toca «Entendido» (R25.3), que ejecuta `descartar_novedades()`: `novedades_desde = now()`.
- `[DECISIÓN DE SPEC]` El PRD dice «desde la última vez que la abrió». La spec lo implementa como «desde la última vez que descartó el resumen»: un cambio que ocurre con la app abierta también aparece en la siguiente carga, y no se pierde una novedad si el estudiante cierra la app sin leerla.

### 3.3 Avisos que dependen de la hora (R23.2, R23.3)

`proxima` y `vencida` no tienen una escritura que los dispare. La RPC `sincronizar_avisos()` los crea para las tareas no archivadas ni completadas que cruzaron el umbral. Es idempotente gracias al índice único. Se llama:

1. Desde el cliente del estudiante al cargar «Mis tareas» y cada 60 s mientras la app está abierta.
2. Si el proyecto tiene `pg_cron`, también cada minuto desde la base (opcional: así se generan aunque nadie tenga la app abierta).

## 4. RPC (funciones SQL `security definer`)

Todas validan `auth.uid()`, que el perfil esté `activo` y el perfil que corresponde. Devuelven un error con código legible (`no_autorizado`, `pasos_incompletos`, `ya_confirmada`, `tarea_archivada`, `sin_pasos`) que la UI traduce con los textos de la spec 01.

| RPC | Quién | Qué hace | Reglas |
| --- | --- | --- | --- |
| `guardar_tarea(id?, titulo, vence_en, lugar, pasos jsonb, responsables uuid[])` | Admin | Crea o edita la tarea, sus pasos y sus responsables en una transacción. Rechaza sin pasos. Responsables solo estudiantes activos. Si la tarea está Completada, no permite cambiar los pasos (sí título, fecha, lugar y responsables). | R6.2, R6.3, R6.5, R7.1–R7.3, R14.1–R14.3 |
| `archivar_tarea(id)` | Admin | `archivada_en = now()`. Irreversible. | R17.1–R17.3 |
| `guardar_avance(tarea_id, cambios jsonb, observaciones text)` | Responsable | Aplica **solo los pasos que el usuario cambió** (`[{paso_id, marcado}]`) y las observaciones. Rechaza si la tarea está archivada o completada. | R10, R12.1, R12.3, R13.1 |
| `confirmar_tarea(tarea_id)` | Responsable | Rechaza si algún paso no está marcado, si ya está confirmada o si está archivada. Escribe `confirmada_por`, `confirmada_en` e inserta `completada_por_otro` para los demás responsables. | R11.1–R11.4, R15.2 |
| `sincronizar_avisos()` | Estudiante (y `pg_cron`) | §3.3 | R23.2, R23.3 |
| `marcar_avisos_leidos()` | Estudiante | `leido_en = now()` en sus avisos no leídos. | R26.4 |
| `descartar_novedades()` | Estudiante | §3.2 | R25.3 |

**Por qué `guardar_avance` recibe cambios y no el checklist completo:** con varios responsables (R10), si Ana y Luis abren la tarea a la vez y cada uno guarda su lista completa, el último en guardar desmarcaría lo que marcó el otro. Enviando solo lo que cada uno tocó, los dos cambios se conservan.

**Checklist de una tarea completada:** queda en solo lectura. Así ninguna tarea completada tiene pasos sin marcar (PRD §3, R11.1) y se conserva el avance al reagendar (R14.2). `[DECISIÓN DE SPEC]`

## 5. RLS por perfil

Funciones auxiliares `security definer`: `es_admin()` (perfil `administrador` y `activo`) y `es_responsable(tarea_id)` (fila en `responsables` con `auth.uid()` y perfil `activo`).

| Tabla | SELECT | INSERT / UPDATE / DELETE directo |
| --- | --- | --- |
| `perfiles` | Uno mismo; admin ve todos; un estudiante ve a los co-responsables de sus tareas (R18.4). | Nadie directo. Gestión de estudiantes solo por la Edge Function (R3.2, R4.4). |
| `tareas` | Admin: `archivada_en is null` (R17.2, R19.2, R19.4). Estudiante: `archivada_en is null and es_responsable(id)` (R18.1). | Nadie directo: solo por RPC. |
| `pasos` | Igual que su tarea. | Nadie directo: solo por RPC. |
| `responsables` | Admin: todas. Estudiante: las de sus tareas (R18.4). | Nadie directo: solo por `guardar_tarea`. |
| `avisos` | Solo `estudiante_id = auth.uid()`. Un administrador no ve ninguno (R23.5). | Nadie directo: triggers y RPC. |

El tablero (R19.1) no tiene tabla propia: un estudiante no puede ver tareas ajenas por RLS, y la ruta `/tablero` tiene guard de administrador.

## 6. Edge Function `admin-usuarios`

Única pieza que usa la `service_role` key (secreto de la función, nunca en el frontend). Verifica el JWT del llamador y que `es_admin()`.

| Acción | Qué hace | Reglas |
| --- | --- | --- |
| `crear` `{nombre, correo, telefono, contrasena_inicial}` | `auth.admin.createUser` con `email_confirm: true` + fila en `perfiles` con perfil `estudiante`. Correo repetido → error `correo_repetido`. Contraseña de 8 caracteres o más. | R3.2, R3.3, R4.1, R4.3 |
| `editar` `{id, nombre, correo, telefono}` | Actualiza `auth.users.email` y `perfiles`. Solo perfiles `estudiante`. | R4.4, R2.3 |
| `dar_de_baja` `{id}` | `ban_duration` indefinido en Auth, `activo = false`, borra sus filas de `responsables` (incluidas tareas completadas y archivadas). No toca `confirmada_por`. Sin aviso `retirado`: el estudiante ya no puede entrar. | R24.1–R24.4 |

Nunca acepta un `id` de un administrador (R2.3).

## 7. Autenticación y sesión

- Supabase Auth con correo y contraseña (R4.2). Registro público **deshabilitado** en el proyecto (R3.1).
- Recuperación (R5.2): `resetPasswordForEmail(correo, { redirectTo: <origen>/restablecer })`. La página `/restablecer` llama a `updateUser({ password })`.
- Cambio de contraseña (R5.1): pide la actual y la verifica con `signInWithPassword` antes de `updateUser`.
- Al iniciar sesión se carga `perfiles`; si `activo = false` se cierra la sesión con el texto de cuenta deshabilitada (R24.1).
- Guards de ruta por perfil (spec 01 §1).

## 8. Variables de entorno

| Variable | Dónde | Para qué |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Frontend | URL del proyecto |
| `VITE_SUPABASE_ANON_KEY` | Frontend | Key pública (protegida por RLS) |
| `VITE_EVENT_TIMEZONE` | Frontend | Zona horaria para la fecha en palabras. Por defecto `America/Guayaquil`. |
| `SUPABASE_SERVICE_ROLE_KEY` | Solo script de seed y secretos de la Edge Function | Crear usuarios de antemano. **Nunca** con prefijo `VITE_`. |

## 9. Datos de demo (`supabase/seed.sql` + `scripts/seed.mjs`)

- 2 administradores de antemano (R2.2) y 5 estudiantes, uno de ellos dado de baja (para D-23).
- Tareas que cubren los cinco estados, una próxima a vencer (a 25 min) y otra a 45 min (D-06), una vencida con pasos a medias, una compartida por dos responsables, una completada con quién la confirmó, una archivada (no debe verse).
- Nombres y lugares realistas del brand board: «Check-in de participantes» en Hall principal, «Preparar sala de mentorías», «Repartir kits de bienvenida», Ana Torres, Luis Mena.
- Las fechas se calculan relativas a `now()` al correr el seed, para que el demo siempre muestre los cinco estados.
