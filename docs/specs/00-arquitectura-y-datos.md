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
| `domain/` | Tipos y reglas puras: estado (R9), próxima a vencer (R16.1), orden (R19.3, R20), fechas en palabras, si se puede confirmar (R11.1), Señal de urgencia (R27.2, R27.4). Sin `Date.now()`: la hora actual entra como parámetro. | Nada fuera de `domain/`. |
| `application/` | Casos de uso que orquestan ports y domain (`confirmTask`, `saveProgress`, `createTask`, `listMyTasks`, `getBoard`…). Ports como interfaces TypeScript. | `domain/`. |
| `infrastructure/` | Adapters de Supabase que implementan los ports y traducen filas ↔ entidades. Lectura y validación de variables de entorno. | `application/ports`, `domain/`, `@supabase/supabase-js`. |
| `ui/` | Páginas, componentes de DESIGN.md §7, hooks, rutas y guards. Cero reglas de negocio en componentes. | `application/`, `domain/` (solo tipos y formateadores). |

El cableado (qué adapter implementa cada port) se hace una sola vez en `src/ui/app-context.tsx` con un React Context: patrón **Dependency Injection** por composición. Los tests de `application/` usan adapters en memoria.

### 1.1 Ports

| Port | Métodos principales |
| --- | --- |
| `AuthService` | `signIn(email, password)`, `signOut()`, `currentSession()`, `onSessionChange(listener)`, `requestPasswordReset(email, redirectTo)`, `updatePassword(newPassword)`, `verifyPassword(email, password)` |
| `UserRepository` | `getCurrentProfile()`, `listStudents({ activeOnly })`, `createStudent(input)`, `updateStudent(id, input)`, `disableStudent(id)` |
| `TaskRepository` | `listForBoard()`, `listMine()`, `getById(id)`, `create(input)`, `update(id, input)`, `archive(id)`, `saveProgress(id, changes, notes)`, `confirm(id)` |
| `NoticeRepository` | `listMine()`, `countUnread()`, `markAllRead()`, `syncTimeNotices()` |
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
| Avisos (R23, R25, R26) | base | Tabla `avisos` (§3). |
| Señal de urgencia (R27) | domain `countUrgency(tasks, notices, now)`, `pickUrgencyPhrase(counts)` y `computeUrgencySignal(…)` | V, P y N y la frase; `ui/copy` redacta los textos. Ver §3.2. |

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
| `creado_en` | `timestamptz` default `now()` | |

**`tareas`** (R6.1)

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | `uuid` PK default `gen_random_uuid()` | |
| `titulo` | `text` not null, `check (length(trim(titulo)) > 0)` | R6.2 |
| `vence_en` | `timestamptz` not null | R6.2 |
| `lugar` | `text` not null, `check (length(trim(lugar)) > 0)` | R6.2 |
| `observaciones` | `text` not null default `''` | R13.1, R13.2 |
| `descripcion` | `text` not null default `''`, máximo 500 caracteres | Spec 10. El administrador la modifica mediante `guardar_tarea_con_descripcion`. |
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

**`lugares`** (spec 09): catálogo con `id` UUID, `nombre` de tipo `citext` único y `creado_en`.
Los perfiles activos lo leen con RLS. El port `PlaceRepository` expone `list`, `add` y `remove`;
`agregar_lugar` y `quitar_lugar` validan administrador activo. `tareas.lugar` sigue siendo texto.

**`avisos`**: guarda los avisos de R23 y de R25 (R26.1). Un registro por estudiante destinatario.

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

| `tipo` | Origen | Regla | Cuenta en la Señal (R27.2) |
| --- | --- | --- | --- |
| `asignada` | RPC `guardar_tarea`, para responsables nuevos de una tarea sin confirmar | R23.1 | Sí, como **nueva** (N) mientras `leido_en is null` |
| `proxima` | RPC `sincronizar_avisos` | R23.2 | No: P sale del estado de la tarea (R27.6) |
| `vencida` | RPC `sincronizar_avisos` | R23.3 | No: V sale del estado de la tarea (R27.6) |
| `completada_por_otro` | Trigger al pasar de sin confirmar a confirmada, para los demás responsables | R25.1 | No |
| `cambio_hora_lugar` | RPC `guardar_tarea`, para quienes siguen asignados; `datos.campos` indica `hora`, `lugar` o `ambos` | R25.2 | No |
| `retirado` | RPC `guardar_tarea`, para responsables que el administrador retiró de la tarea | R25.3 | No |
| `reabierta` | RPC `reabrir_tarea` para los responsables activos | R14.5 | No |
| `archivada` | Trigger al poner `archivada_en` | R25.4 | No |

El Panel de avisos (DESIGN.md §7.10) lista todos los tipos; el contador de la Campana cuenta los no leídos de todos los tipos.

### 3.2 Señal de urgencia (R27)

No tiene tabla propia: se deriva en el domain cada vez que se carga «Mis tareas», con `countUrgency(tasks, notices, now)` sobre `TaskRepository.listMine()` y `NoticeRepository.listMine()`.

- **V (vencidas):** tareas del estudiante con estado Vencida (R9) según `computeStatus`.
- **P (próximas a vencer):** tareas con `isDueSoon` (R16.1). Si P = 1, el detalle usa sus minutos (`ceil((dueAt − now) / 60 000)`).
- **N (nuevas):** tareas no archivadas ni completadas a su cargo con un aviso `asignada` (`assigned` en el domain) sin leer (`leido_en is null`) entre los de `NoticeRepository.listMine()` (R23.1, R26.4).
- **Cada tarea cuenta una sola vez**, en su tipo más urgente: vencida, luego próxima a vencer, luego nueva (R27.7). Una tarea recién asignada que ya está vencida cuenta en V, no en N.
- **Frase y detalle:** el domain devuelve los conteos y la frase (`no_panic`, `keep_going`, `lets_go`, `heads_up`, `new`) según la tabla de la spec 01 §4.4, o ninguna si V + P + N = 0 (R27.3); `ui/copy` redacta la frase, el detalle y el nombre accesible.
- **Leer:** abrir el Panel ejecuta `marcar_avisos_leidos()`; al cerrarlo, la UI vuelve a pedir `listMine()` y recalcula: N pasa a 0, V y P no cambian (R27.5, R27.6).
- **Reloj:** la UI recalcula cada 60 s junto con `sincronizar_avisos()` (§3.3), así P y V se mueven solas.

### 3.3 Avisos que dependen de la hora (R23.2, R23.3)

`proxima` y `vencida` no tienen una escritura que los dispare. La RPC `sincronizar_avisos()` los crea para las tareas no archivadas ni completadas que cruzaron el umbral. Es idempotente gracias al índice único. Se llama:

1. Desde el cliente del estudiante al cargar «Mis tareas» y cada 60 s mientras la app está abierta.
2. Si el proyecto tiene `pg_cron`, también cada minuto desde la base (opcional: así se generan aunque nadie tenga la app abierta).

## 4. RPC (funciones SQL `security definer`)

El frontend usa `guardar_tarea_con_descripcion`, que delega en `guardar_tarea_admin` y `guardar_tarea`. La migración 010 aplica el bloqueo de título y pasos sobre la escritura compartida y conserva los avisos de la migración 007. El staff usa `guardar_avance_staff` y `confirmar_tarea_staff`, que devuelven la tarea actualizada.

Todas validan `auth.uid()`, que el perfil esté `activo` y el perfil que corresponde. Devuelven un error con código legible (`no_autorizado`, `pasos_incompletos`, `ya_confirmada`, `tarea_archivada`, `sin_pasos`) que la UI traduce con los textos de la spec 01.

| RPC | Quién | Qué hace | Reglas |
| --- | --- | --- | --- |
| `guardar_tarea(id?, titulo, vence_en, lugar, pasos jsonb, responsables uuid[])` | Admin | Crea o edita la tarea, sus pasos y sus responsables en una transacción. Rechaza sin pasos. Responsables solo estudiantes activos. Si la tarea está Completada, no permite cambiar los pasos (sí título, fecha, lugar y responsables). | R6.2, R6.3, R6.5, R7.1–R7.3, R14.1–R14.3 |
| `archivar_tarea(id)` | Admin | `archivada_en = now()`. Irreversible. | R17.1–R17.3 |
| `guardar_tarea_con_descripcion(..., descripcion, original)` | Admin | Guarda la descripción en la misma transacción que la tarea, respetando el ID de solicitud y la comparación con el borrador original. | Spec 10 |
| `guardar_avance(tarea_id, cambios jsonb, observaciones text)` | Responsable | Aplica **solo los pasos que el usuario cambió** (`[{paso_id, marcado}]`) y las observaciones. Rechaza si la tarea está archivada o completada. | R10, R12.1, R12.3, R13.1 |
| `reabrir_tarea(tarea_id, confirmada_ms)` | Admin | Bloquea la fila y verifica la confirmación vigente. Guarda ambas autorías y fechas en `reaperturas_tarea` (lectura exclusiva del administrador por RLS), limpia la confirmación, desmarca todos los pasos y crea avisos en una transacción. | R14.5 |
| `confirmar_tarea(tarea_id)` | Responsable | Rechaza si algún paso no está marcado, si ya está confirmada o si está archivada. Escribe `confirmada_por`, `confirmada_en` e inserta `completada_por_otro` para los demás responsables. | R11.1–R11.4, R15.2 |
| `sincronizar_avisos()` | Estudiante (y `pg_cron`) | §3.3 | R23.2, R23.3 |
| `marcar_avisos_leidos()` | Estudiante | `leido_en = now()` en sus avisos no leídos. | R26.4 |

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
| `lugares` | Usuarios con perfil activo. | Solo admin por `agregar_lugar` y `quitar_lugar`. |
| `reaperturas_tarea` | Solo administradores activos. | Por `reabrir_tarea`. |
| `avisos` | Solo `estudiante_id = auth.uid()`. Un administrador no ve ninguno (R23.5). | Nadie directo: triggers y RPC. |

El tablero (R19.1) no tiene tabla propia: un estudiante no puede ver tareas ajenas por RLS, y la ruta `/tablero` tiene guard de administrador.

## 6. Edge Function `admin-usuarios`

Única pieza que usa la secret key (`SUPABASE_SECRET_KEY`, antes `service_role`; secreto de la función, nunca en el frontend). Verifica el JWT del llamador y que `es_admin()`.

| Acción | Qué hace | Reglas |
| --- | --- | --- |
| `crear` `{nombre, correo, telefono, contrasena_inicial}` | `auth.admin.createUser` con `email_confirm: true` + fila en `perfiles` con perfil `estudiante`. Correo repetido → error `correo_repetido`. Contraseña de 8 caracteres o más. | R3.2, R3.3, R4.1, R4.3 |
| `editar` `{id, nombre, correo, telefono}` | Actualiza `auth.users.email` y `perfiles`. Solo perfiles `estudiante`. | R4.4, R2.3 |
| `dar_de_baja` `{id}` | `ban_duration` indefinido en Auth, `activo = false`, borra sus filas de `responsables` (incluidas tareas completadas y archivadas). No toca `confirmada_por`. Sin aviso `retirado`: el estudiante ya no puede entrar. | R24.1–R24.4 |

Nunca acepta un `id` de un administrador (R2.3).

## 7. Autenticación y sesión

- Supabase Auth con correo y contraseña (R4.2). Registro público **deshabilitado** en el proyecto (R3.1).
- Recuperación (R5.2): llama directo a `resetPasswordForEmail(correo, { redirectTo: <origen>/restablecer })`, sin consultar antes si el correo existe, y la pantalla responde con el mismo texto en los dos casos (DT-20: la RPC `correo_habilitado_para_recuperacion` dejaba averiguar qué correos tienen cuenta; la migración 011 la elimina). A una cuenta deshabilitada el enlace no le sirve: al entrar se cierra su sesión (R24.1). La página `/restablecer` llama a `updateUser({ password })`.
- Cambio de contraseña (R5.1): pide la actual y la verifica con `signInWithPassword` antes de `updateUser`.
- Al iniciar sesión se carga `perfiles`; si `activo = false` se cierra la sesión con el texto de cuenta deshabilitada (R24.1).
- Guards de ruta por perfil (spec 01 §1).

## 8. Variables de entorno

| Variable | Dónde | Para qué |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Frontend | URL del proyecto |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Frontend | Publishable key (`sb_publishable_…`), pública y protegida por RLS |
| `VITE_EVENT_TIMEZONE` | Frontend | Zona horaria para la fecha en palabras. Por defecto `America/Guayaquil`. |
| `SUPABASE_SECRET_KEY` | Solo script de seed y secretos de la Edge Function | Secret key (`sb_secret_…`, reemplaza a la antigua `service_role`). Crear usuarios de antemano. **Nunca** con prefijo `VITE_`. |

## 9. Datos de demo (`supabase/seed.sql` + `scripts/seed.mjs`)

- 2 administradores de antemano (R2.2) y 5 estudiantes, uno de ellos dado de baja (para D-23).
- Tareas que cubren los cinco estados, una próxima a vencer (a 25 min) y otra a 45 min (D-06), una vencida con pasos a medias, una compartida por dos responsables, una completada con quién la confirmó, una archivada (no debe verse).
- Nombres y lugares realistas del brand board: «Check-in de participantes» en Hall principal, «Preparar sala de mentorías», «Repartir kits de bienvenida», Ana Torres, Luis Mena.
- Las fechas se calculan relativas a `now()` al correr el seed, para que el demo siempre muestre los cinco estados.
