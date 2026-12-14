# Staff Interact2Hack · organización del staff

## Propósito

Durante el Interact2Hack 2027, el staff tiene que saber **qué hacer, dónde y hasta cuándo**, y los administradores tienen que saber en cualquier momento qué tareas ya se cumplieron, cuáles están en curso y cuáles se atrasaron (PRD §1).

La herramienta convierte cada tarea en un **checklist paso a paso**, con fecha y hora de vencimiento, lugar y uno o varios responsables:

- **Administradores** (en computadora): crean y asignan tareas, gestionan a los estudiantes y siguen el cumplimiento en el **tablero**.
- **Estudiantes del staff** (en el celular): ven sus tareas, marcan los pasos del checklist compartido y **confirman la ejecución**; reciben avisos y una Señal de urgencia.

Proyecto final de Desarrollo Web 2 (USFQ), construido con un harness (`AGENTS.md`, `CLAUDE.md`, `DESIGN.md`), specs y revisión adversarial.

**Estado al 14 de diciembre de 2026:** las specs 06 y 08–11 están integradas en `master`; la spec 12 (movimiento y pulido) está en revisión humana en `spec/12-pulido-ui`. El recorrido de pruebas puede usar el proyecto Supabase alojado. La verificación automatizada pasó y quedan las pruebas con cuentas reales y la configuración de acceso. Consulta el [plan de verificación](docs/specs/verificacion.md).

### Stack

| Capa | Tecnología |
| --- | --- |
| Frontend | React 18 + TypeScript estricto, Vite, React Router |
| Estilos | CSS puro con los tokens de `src/styles/tokens.css` (sin librerías de estilos ni de componentes) |
| Backend | Supabase: Auth (correo y contraseña, recuperación por correo), Postgres con RLS, funciones SQL y una Edge Function |
| Tests | Vitest + Testing Library |
| Arquitectura | Hexagonal: `domain` puro, ports en `application`, adapters en `infrastructure` |

```mermaid
flowchart LR
  UI["ui/<br/>pantallas, componentes, hooks"] --> APP["application/<br/>ports y casos de uso"]
  APP --> DOM["domain/<br/>estado R9, orden R19–R20,<br/>próxima a vencer R16, Señal R27"]
  MEM["infrastructure/memory/<br/>adapter de demo"] -. implementa .-> APP
  SUP["infrastructure/supabase/<br/>adapters reales"] -. implementa .-> APP
  SUP --> DB[("Supabase<br/>Postgres + RLS<br/>Edge Function")]
  ROOT["app/<br/>composition root<br/>(VITE_DATA_SOURCE)"] --> MEM
  ROOT --> SUP
```

## Setup

Instala las dependencias con npm. La verificación de la rama integrada se ejecutó con Node.js 24.

```sh
npm install
cp .env.example .env.local
```

## Variables de entorno

Van en `.env.local`, que Vite lee y que **no se sube** (`*.local` y `.env` están en `.gitignore`). La plantilla es [.env.example](.env.example).

| Variable | Valor | Para qué |
| --- | --- | --- |
| `VITE_DATA_SOURCE` | `memory` (por defecto) o `supabase` | De dónde salen los datos. `memory` usa datos de demo en el navegador y no necesita Supabase. |
| `VITE_SUPABASE_URL` | URL del proyecto Supabase | Solo con `supabase`. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Clave **pública** (publishable/anon) | Solo con `supabase`. La protege la RLS de la base. |
| `VITE_EVENT_TIMEZONE` | `America/Guayaquil` | Zona horaria del evento para «Hoy», «Mañana», etc. |

**Seguridad:** en el frontend solo va la clave pública. La `service_role` (secret key) **nunca** va en el frontend ni con prefijo `VITE_`: solo la usa la Edge Function `admin-usuarios`, que la recibe de los secretos de su entorno en Supabase. Quién puede ver y modificar qué está definido en la base con RLS (`supabase/schema.sql` y las migraciones), no solo en la interfaz.

## Cómo correr

```sh
npm run dev
```

Abre `http://localhost:5173`. Si el puerto está ocupado por otra app de Vite, ciérrala primero: el enlace de recuperación de contraseña de Supabase apunta a ese puerto.

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | `tsc --noEmit` + build de producción |
| `npm run preview` | Sirve el build |
| `npm test` | Vitest (una pasada) |
| `npm run test:watch` | Vitest en modo watch |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript sin emitir |
| `npm run check:design` | Criterios D-01 a D-03 del DESIGN.md: sin colores, fuentes ni radios literales fuera de `tokens.css` |

### Modo `memory` (demo local)

Es el modo por defecto y el que se usó en la demo del 2 de diciembre. Todas las cuentas usan la contraseña **`demo1234`**:

| Perfil | Correo |
| --- | --- |
| Administrador | `daniela.cruz@ejemplo.edu`, `marco.vega@ejemplo.edu` |
| Estudiante | `ana.torres@ejemplo.edu` (tiene una vencida, una próxima a vencer y una nueva: la Señal sale «¡Sigamos!»), `luis.mena@ejemplo.edu`, `sofia.ruiz@ejemplo.edu`, `mateo.andrade@ejemplo.edu`, `valentina.cedeno@ejemplo.edu` |
| Dado de baja | `diego.salazar@ejemplo.edu` (no puede entrar, R24) |

Las fechas de demo son relativas a la hora actual. Agrega `?reset-demo` a la URL para volver a sembrar los datos. Detalle en [src/infrastructure/memory/README.md](src/infrastructure/memory/README.md).

### Modo `supabase`

1. Aplica `supabase/schema.sql` y las migraciones de `supabase/migrations/` en orden, y despliega la Edge Function `admin-usuarios`. Los pasos están en [supabase/README.md](supabase/README.md).
2. En Auth, apaga el registro público y pon la Site URL (`http://localhost:5173` en local).
3. En `.env.local`: `VITE_DATA_SOURCE=supabase`, `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`.

Las cuentas del seed de Supabase (solo para una base local y descartable) están en [supabase/README.md](supabase/README.md). El modo Supabase incluye avisos, catálogo de lugares, descripción y reapertura. Usa las cuentas de prueba del proyecto alojado para el [recorrido de aceptación](docs/specs/verificacion.md#recorrido-en-supabase-alojado).

## Deploy en Vercel

El repositorio trae [vercel.json](vercel.json): Vercel construye con Vite y la regla de `rewrites` sirve `index.html` en cualquier ruta, para que `/tablero` o `/restablecer` no den 404 al abrirlas directo o recargar.

1. **Importa el repositorio** en Vercel. Deja lo que detecta: framework Vite, `npm run build`, salida `dist`, Node 22 o 24. La rama de producción es `master`.
2. **Variables de entorno** (Project Settings → Environment Variables), antes del primer build: `VITE_DATA_SOURCE=supabase`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` y `VITE_EVENT_TIMEZONE=America/Guayaquil`. Solo la clave **pública**; nunca la `service_role`. Vite las fija al construir: si cambian, hay que volver a desplegar.
3. **Supabase → Auth → URL Configuration:** pon la URL publicada como Site URL y agrega `https://<tu-dominio>/restablecer` a las Redirect URLs. Sin esto, el enlace de recuperación no vuelve a la app.
4. **Supabase → Auth:** apaga el registro público (DT-22).
5. **Después** de que el frontend nuevo esté publicado, aplica `supabase/migrations/011_recuperacion_sin_enumeracion.sql`. Al revés, la versión anterior falla en `/recuperar`.
6. **Comprueba** en la URL publicada: recargar `/tablero`, entrar con una cuenta de cada perfil, pedir recuperación con un correo real y uno inventado, y el [recorrido de aceptación](docs/specs/verificacion.md#recorrido-en-supabase-alojado).

Para una demo sin tocar datos reales, se puede publicar con `VITE_DATA_SOURCE=memory`: usa las cuentas de demo de arriba, los datos viven en el navegador de cada persona y no se comparten entre equipos.

## Documentación

| Documento | Qué decide |
| --- | --- |
| [docs/prd/PRD.md](docs/prd/PRD.md) | **Qué** hace la herramienta: perfiles, alcance MoSCoW, reglas de negocio (R1.1, R2.1…), supuestos (S-xx) y trazabilidad. |
| [DESIGN.md](DESIGN.md) | **Cómo se ve y se comporta**: tokens, layout, componentes, accesibilidad y criterios D-xx. |
| [docs/diseno/brand-board.html](docs/diseno/brand-board.html) | Brand board generado desde el DESIGN.md (ábrelo en el navegador). |
| [docs/specs/](docs/specs/) | Una spec por funcionalidad (`NN-slug.md`): historia, reglas, criterios DADO/CUANDO/ENTONCES, archivos, verificación, resultados y pendientes, con sus wireframes y capturas. |
| [docs/backlog/README.md](docs/backlog/README.md) | **Tablero**: historias por épica y estado de cada spec. |
| [docs/cliente/](docs/cliente/) | Preguntas al cliente (Avance 1) y lo que dijo en la demo del 2 de diciembre. |
| [docs/deuda-tecnica.md](docs/deuda-tecnica.md) | Atajos tomados y su prioridad. |
| [docs/feedback/](docs/feedback/) | Feedback del profesor por avance y qué hicimos con cada punto. |

## Harness y flujo de trabajo

- **[AGENTS.md](AGENTS.md)**: proyecto, stack, arquitectura, comandos, reglas y flujo de trabajo para el agente. **[CLAUDE.md](CLAUDE.md)** lo importa con `@AGENTS.md`.
- **[DESIGN.md](DESIGN.md)**: el agente lo lee antes de cualquier tarea visual.
- **`.claude/skills/siguiente-spec/`**: skill `/siguiente-spec`, que toma la siguiente spec del tablero y la lleva hasta el PR.
- **`.claude/agents/revisor-adversarial.md`**: agente de solo lectura que revisa el diff de la rama contra el PRD, el DESIGN.md, la spec y la seguridad.
- **Hooks** (`.claude/settings.json`). Solo actúan sobre lo que hace el agente dentro de Claude Code; un `git push` del equipo desde su propia terminal no pasa por ellos.
  - **Formato** (`scripts/hooks/format.mjs`, después de cada edición): aplica los **autofixes de ESLint** (`eslint --fix`) al archivo `.ts`, `.tsx`, `.js` o `.mjs` editado en `src/` o `scripts/`. No es un formateador completo: no hay Prettier todavía (DT-17). Nunca bloquea.
  - **Revisión adversarial** (`scripts/hooks/review-gate.mjs`, antes de escribir): bloquea la escritura de un `pr.md` en `docs/specs/NN-slug/` o `docs/entregas/<algo>/` si en la misma carpeta no hay un `revision-adversarial.md` con la tabla de hallazgos y su decisión (Aceptado o Rechazado). Así el agente no puede redactar un PR sin revisión.
  - **Puerta de calidad** (`scripts/hooks/quality-gate.mjs`, antes de un comando de Bash o PowerShell): si el comando es `git push` (también `git -C <dir> push`) o `gh pr create`, corre lint, `check:design` y los tests, y bloquea si fallan. Cualquier otro comando pasa de inmediato.

**Flujo por spec:**

```text
tablero (docs/backlog) → /siguiente-spec → rama spec/NN-slug → implementar con el harness
→ verificación (typecheck, lint, test, check:design, build) → revisor-adversarial
→ resultados y pendientes en la spec → PR con revisión humana → merge a master
```

La rama principal es **`master`** (se decidió no renombrarla a `main` para no romper las ramas y las copias locales del equipo). Las specs 06 y 08–11 se trabajaron en ramas `spec/NN-slug` y ya están en `master`. El [registro del Avance 3](docs/entregas/avance-3/) conserva la evidencia de la entrega anterior. Los commits y los push los hace el equipo, no el agente.

## Estructura del repositorio

```text
AGENTS.md · CLAUDE.md · DESIGN.md · README.md
.claude/        skills, agentes, hooks y plan del proyecto
docs/
├── prd/PRD.md
├── backlog/    tablero e historias por épica
├── specs/      NN-slug.md + NN-slug/wireframes/ y capturas
├── diseno/     brief, direcciones, críticas, brand board, fuentes y logo
├── cliente/    preguntas y demo-2-dic.md
├── feedback/
└── deuda-tecnica.md
public/         fuentes autoalojadas y logo
scripts/        check-design.mjs y hooks/
src/            domain · application · app · infrastructure · ui · styles
supabase/       schema.sql, migrations/, functions/admin-usuarios/, seed.sql
```

## Equipo

| Integrante | Área |
| --- | --- |
| Juan Burgos Landazuri | Back: Supabase (esquema, RLS, funciones, Edge Function) y adapters |
| Emilio Puga | Front: scaffold, domain, UI y sistema de diseño |
| Ambos | PRD, DESIGN.md, specs y documentación |
