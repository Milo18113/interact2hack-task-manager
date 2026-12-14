# AGENTS.md · Organización del staff del Interact2Hack

Instrucciones para el agente que construye la herramienta. Léelas completas antes de cualquier tarea.

## 1. Propósito

Herramienta web para organizar al staff durante el Interact2Hack 2027. Los **administradores** (en computadora) crean tareas en forma de checklist y las asignan; los **estudiantes del staff** (en celular) las ejecutan paso a paso y confirman su ejecución. Los administradores siguen el cumplimiento en un tablero.

## 2. Qué leer, y en qué orden

| Orden | Archivo | Qué decide | Si choca con otro |
| --- | --- | --- | --- |
| 1 | `docs/prd/PRD.md` | **Qué** hace la herramienta: perfiles, alcance (MoSCoW), reglas de negocio (R1.1, R2.1…), supuestos (S-xx). | Manda en reglas de negocio. |
| 2 | `DESIGN.md` | **Cómo se ve y se comporta**: tokens, layout, componentes, accesibilidad, criterios D-xx. | Manda en apariencia. |
| 3 | `docs/specs/README.md` y las specs que toque la tarea (`docs/specs/NN-slug.md`: 00 arquitectura y datos, 01 pantallas y textos, 02 acceso y usuarios, 03 gestión de tareas, 04 ejecución de tareas, 05 tablero, 06 avisos y señal, 07 navegación, 08 guardar y confirmar, 09 lugares, 10 descripción de tarea, 11 edición en ejecución y reabrir) | **Cómo se construye**: arquitectura, datos, pantallas, textos y criterios DADO / CUANDO / ENTONCES (AC-Ex-nn). | Manda en lo que hace la app; nunca contradice una regla del PRD. |
| 4 | `docs/diseno/brand-board.html` | Referencia visual generada desde DESIGN.md. | Si no coincide, manda DESIGN.md. |

Fuentes del proyecto, solo para consultar el origen de una regla:

- `docs/fuentes/descripcion-proyecto.md`: descripción original del cliente.
- `docs/cliente/preguntas.md`: **versión vigente** de las preguntas del Avance 1, con las respuestas del cliente y las aclaraciones del profesor (A-xx).
- `docs/fuentes/Interact2Hack-Brandboard.html`: identidad oficial del evento (Señal Neón v1.0). DESIGN.md ya la traduce; no copies valores desde aquí.

Si una tarea no está cubierta por PRD + DESIGN.md + specs, **pregunta antes de inventar**.

## 3. Qué IGNORAR

No los uses como contexto del producto. Son material del curso o historia del proceso:

- `docs/fuentes/guia-estudiante-prd-revisado.html` y `docs/fuentes/instrucciones-prd-y-sistema-de-diseno.md`: guías e instrucciones del curso.
- `docs/fuentes/preguntas.md`: versión vieja del Avance 1, sin las respuestas consolidadas. Usa `docs/cliente/preguntas.md`.
- `docs/prd/PRD-borrador.md` y `docs/prd/revision.md`: borrador y revisión previa del PRD.
- `docs/diseno/brief.md`, `docs/diseno/direcciones/` y `docs/diseno/criticas/`: proceso que llevó al DESIGN.md. Sus decisiones ya están en DESIGN.md (citadas como H-xx).
- `docs/backlog/historial/` y `docs/feedback/`: planificación pasada y feedback del equipo. (El tablero `docs/backlog/README.md` y las historias de `docs/backlog/` **sí** se leen: ver §9.)
- `ejemplos/`, si existe en tu copia: ejemplos de otro proyecto del curso. No está en el repositorio.

## 4. Stack

| Capa | Decisión |
| --- | --- |
| Frontend | React 18 + TypeScript estricto, Vite, React Router. Solo functional components + hooks. |
| Estilos | CSS puro con variables de `src/styles/tokens.css`. **Sin** librerías de estilos ni de componentes (ni Tailwind, ni Bootstrap, ni MUI, etc.). |
| Backend | Supabase: Auth (correo y contraseña, recuperación por correo), Postgres con RLS, RPC en SQL y una Edge Function para gestión de usuarios. |
| Tests | Vitest para `domain/` y `application/`; Vitest + Testing Library para `ui/` y los adapters. |
| Fuentes | Autoalojadas en `public/fonts/` (copia de `docs/diseno/fonts/`). Nunca Google Fonts ni otro CDN. |

## 5. Arquitectura

Hexagonal: el domain es puro y la infraestructura vive en los bordes. Detalle en `docs/specs/00-arquitectura-y-datos.md`.

```
src/
├── domain/                  # Entidades y reglas puras (sin React, sin Supabase, sin fechas del sistema)
│   ├── task/                # Task, estado (R9), próxima a vencer (R16), orden (R19.3, R20)
│   ├── user/                # User, perfiles (R1)
│   ├── notice/              # Avisos y Señal de urgencia (R23, R25, R26, R27)
│   └── time/                # Fechas en palabras («Hoy», «Mañana (2 de 5)»)
├── application/
│   ├── ports/               # Interfaces: TaskRepository, UserRepository, AuthService, NoticeRepository, Clock
│   └── use-cases/           # Un caso de uso por archivo (confirmTask, saveProgress, createTask…)
├── app/                     # Composition root: ServicesProvider (useServices), AuthProvider (useAuth), guards por perfil
├── infrastructure/
│   ├── supabase/            # Adapters que implementan los ports
│   ├── memory/              # Adapters de demo en localStorage (VITE_DATA_SOURCE=memory); ver su README
│   └── config/env.ts        # Lee y valida las variables de entorno
├── ui/
│   ├── components/          # Componentes de DESIGN.md §7, uno por carpeta (Badge, TaskStrip…)
│   ├── pages/               # Pantallas de docs/specs/01-pantallas-y-textos.md
│   ├── hooks/               # Hooks que llaman a los casos de uso
│   ├── copy/                # Textos de la interfaz, copiados de la spec 01
│   └── routes.tsx           # Rutas y guards por perfil
├── styles/
│   ├── tokens.css           # ÚNICO archivo con colores, fuentes y tamaños literales
│   └── base.css
└── main.tsx
supabase/
├── migrations/              # SQL versionado: tablas, RLS, RPC
├── functions/admin-usuarios/
└── seed.sql                 # Administradores de antemano y datos de demo
scripts/check-design.mjs     # D-01, D-02, D-03
scripts/hooks/               # Hooks del harness: format.mjs y quality-gate.mjs
.claude/
├── skills/siguiente-spec/   # Skill del flujo (§9)
├── agents/                  # revisor-adversarial.md
└── settings.json            # Hooks del proyecto
```

Reglas de dependencia: `ui → application → domain`; `infrastructure → application (ports) → domain`. El `domain/` no importa nada de fuera de `domain/`. Los componentes no llaman a Supabase directamente: usan hooks que llaman a casos de uso.

## 6. Comandos

Definidos en `package.json`:

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo en `http://localhost:5173`. |
| `npm run build` | Build de producción (incluye `tsc --noEmit`). |
| `npm run preview` | Sirve el build de producción. |
| `npm test` | Vitest, una pasada (`vitest run`). |
| `npm run test:watch` | Vitest en modo watch. |
| `npm run lint` | ESLint sobre todo el repositorio. |
| `npm run typecheck` | `tsc --noEmit`. |
| `npm run check:design` | `node scripts/check-design.mjs`: D-01, D-02 y D-03 sobre `src/`. |

La configuración va en `.env.local` (plantilla en `.env.example`). `VITE_DATA_SOURCE` elige los adapters: `memory` (por defecto, datos de demo en el navegador) o `supabase` (necesita `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`).

## 7. Reglas

**DEBE:**

- Leer `DESIGN.md` completo antes de cualquier tarea visual (pantallas, componentes, estilos, textos de la interfaz).
- Usar solo los tokens de DESIGN.md §5, por su nombre, y los componentes de DESIGN.md §7 por su nombre.
- Tomar **todos los textos** de la interfaz de `docs/specs/01-pantallas-y-textos.md` (DESIGN.md §9). No los reescribas.
- Calcular estado, «próxima a vencer», orden y fechas en palabras en `domain/`, con funciones puras que reciben la hora actual como parámetro (port `Clock`).
- Validar en la base lo que protege una regla de negocio (RLS, RPC `confirmar_tarea`): la UI no es la única barrera.
- Escribir TypeScript sin `any` implícito; `async/await`, nunca cadenas `.then()`.
- Leer la configuración desde variables de entorno (`.env.local`, ver `.env.example`). Sin hardcodear URLs ni keys.
- Un componente por archivo; separar en archivos propios los que superen ~80 líneas.
- Comentar el *por qué*, no el *qué*. No borrar comentarios existentes.
- Probar las pantallas a 1280, 390 y 360 px.

**NO DEBE:**

- Escribir colores, fuentes, tamaños o radios literales fuera de `src/styles/tokens.css`.
- Instalar librerías de estilos o de componentes.
- Mostrar la Señal de urgencia, la Campana o el Panel de avisos a un administrador (R23.5, R27.1).
- Borrar tareas: se archivan (R17.1).
- Usar la `service_role` key en el frontend. Solo la usa la Edge Function.
- Subir secretos. `.env` está en `.gitignore`.
- Hacer commits ni push: los hace el equipo.

## 8. Cómo verificar

1. `npm run typecheck`, `npm run lint` y `npm run build` sin errores.
2. `npm test`: los tests de `domain/` cubren R9, R11.1, R16.1, R19.3, R20 y las fechas en palabras, incluidos los bordes (30 vs 31 min, justo al vencer); los de `ui/` y de los adapters cubren los criterios de cada spec.
3. `npm run check:design`: sin violaciones de D-01, D-02 y D-03.
4. Cada criterio de la spec se comprueba en el navegador con los datos de demo: los del adapter en memoria (`VITE_DATA_SOURCE=memory`, cuentas en `src/infrastructure/memory/README.md`) o los de `supabase/seed.sql` (`VITE_DATA_SOURCE=supabase`). Lo que dependa de RLS o de la Edge Function se prueba con Supabase.
5. Los criterios D-04 a D-26 de DESIGN.md §10 que toque la spec se recorren a 1280, 390 y 360 px, con capturas comparadas con los wireframes de la spec.
6. El resultado de todo lo anterior se anota en la sección **Resultados** de la spec (y lo que falte, en **Pendientes**). `docs/specs/verificacion.md` guarda la verificación de lo construido antes del 2 de diciembre.

## 9. Flujo de trabajo

Cada funcionalidad sigue este flujo; no hay trabajo de código fuera de una spec.

1. **Tablero.** Lee `docs/backlog/README.md` y toma la siguiente spec en estado Pendiente (o la que te indiquen).
2. **`/siguiente-spec`.** La skill (`.claude/skills/siguiente-spec/SKILL.md`) guía todos los pasos siguientes.
3. **Rama.** Trabaja en `spec/NN-slug`, creada desde `main` (la rama principal del repositorio; se llamó `master` hasta el 13 de diciembre).
4. **Spec primero.** Si a la spec le faltan historia, reglas del PRD, criterios DADO / CUANDO / ENTONCES o wireframes (cuando tiene sección «Pantallas»), escríbelos y pide aprobación antes de programar.
5. **Implementación** respetando este harness: PRD, DESIGN.md (antes de cualquier tarea visual), specs y las reglas de §7.
6. **Verificación** según §8.
7. **Revisión adversarial.** Lanza el agente `revisor-adversarial` (`.claude/agents/revisor-adversarial.md`) sobre el diff de la rama contra `main`. Corrige los hallazgos que aceptes y registra los rechazados con su razón.
8. **Spec al día.** Completa en la spec la Tabla de archivos, Resultados (con las capturas) y Pendientes, y actualiza el estado en el tablero.
9. **PR.** Deja el título y la descripción del pull request en `docs/specs/NN-slug/pr.md`, con la revisión adversarial y una casilla para la revisión humana.
10. **Commits y push los hace el equipo.** Propón el mensaje de commit; no ejecutes `git commit` ni `git push`. El merge a `main` ocurre después de la revisión humana del PR.

Hooks del proyecto (`.claude/settings.json`): después de cada edición se aplica `eslint --fix` al archivo de código editado (formato), y antes de `git push` o `gh pr create` se corren lint, `check:design` y tests, y la acción se bloquea si fallan.
