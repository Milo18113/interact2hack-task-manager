# AGENTS.md · Organización del staff del Interact2Hack

Instrucciones para el agente que construye la herramienta. Léelas completas antes de cualquier tarea.

## 1. Propósito

Herramienta web para organizar al staff durante el Interact2Hack 2027. Los **administradores** (en computadora) crean tareas en forma de checklist y las asignan; los **estudiantes del staff** (en celular) las ejecutan paso a paso y confirman su ejecución. Los administradores siguen el cumplimiento en un tablero.

## 2. Qué leer, y en qué orden

| Orden | Archivo | Qué decide | Si choca con otro |
| --- | --- | --- | --- |
| 1 | `docs/prd/PRD.md` | **Qué** hace la herramienta: perfiles, alcance (MoSCoW), reglas de negocio (R1.1, R2.1…), supuestos (S-xx). | Manda en reglas de negocio. |
| 2 | `DESIGN.md` | **Cómo se ve y se comporta**: tokens, layout, componentes, accesibilidad, criterios D-xx. | Manda en apariencia. |
| 3 | `docs/specs/README.md` y las specs que toque la tarea | **Cómo se construye**: arquitectura, datos, pantallas, textos y criterios DADO / CUANDO / ENTONCES (AC-Ex-nn). | Manda en lo que hace la app; nunca contradice una regla del PRD. |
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
- `docs/backlog/` y `docs/feedback/`: planificación y feedback del equipo.
- `ejemplos/`, si existe en tu copia: ejemplos de otro proyecto del curso. No está en el repositorio.

## 4. Stack

| Capa | Decisión |
| --- | --- |
| Frontend | React 18 + TypeScript estricto, Vite, React Router. Solo functional components + hooks. |
| Estilos | CSS puro con variables de `src/styles/tokens.css`. **Sin** librerías de estilos ni de componentes (ni Tailwind, ni Bootstrap, ni MUI, etc.). |
| Backend | Supabase: Auth (correo y contraseña, recuperación por correo), Postgres con RLS, RPC en SQL y una Edge Function para gestión de usuarios. |
| Tests | Vitest para `domain/` y `application/`. |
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
```

Reglas de dependencia: `ui → application → domain`; `infrastructure → application (ports) → domain`. El `domain/` no importa nada de fuera de `domain/`. Los componentes no llaman a Supabase directamente: usan hooks que llaman a casos de uso.

## 6. Comandos

Previstos a partir de la Fase 3 del plan (todavía no hay `package.json`):

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo en `http://localhost:5173`. |
| `npm run build` | Build de producción (incluye `tsc --noEmit`). |
| `npm test` | Vitest. |
| `npm run check:design` | `node scripts/check-design.mjs`: D-01, D-02 y D-03 sobre `src/`. Hoy ya se puede correr con `node scripts/check-design.mjs`. |

## 7. Reglas

**DEBE:**

- Usar solo los tokens de DESIGN.md §5, por su nombre, y los componentes de DESIGN.md §7 por su nombre.
- Tomar **todos los textos** de la interfaz de `docs/specs/01-pantallas-y-textos.md` (DESIGN.md §9). No los reescribas.
- Calcular estado, «próxima a vencer», orden y fechas en palabras en `domain/`, con funciones puras que reciben la hora actual como parámetro (port `Clock`).
- Validar en la base lo que protege una regla de negocio (RLS, RPC `confirmar_tarea`): la UI no es la única barrera.
- Escribir TypeScript sin `any` implícito; `async/await`, nunca cadenas `.then()`.
- Leer la configuración desde variables de entorno (`.env`, ver `.env.example`). Sin hardcodear URLs ni keys.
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

1. `npm test`: los tests de `domain/` cubren R9, R11.1, R16.1, R19.3, R20 y las fechas en palabras, incluidos los bordes (30 vs 31 min, justo al vencer).
2. `npm run check:design`: sin violaciones de D-01, D-02 y D-03.
3. Cada criterio AC-Ex-nn de las specs se comprueba en el navegador con los datos de demo de `supabase/seed.sql`.
4. Los criterios D-04 a D-23 de DESIGN.md §10 se recorren a mano; el resultado se anota en `docs/specs/verificacion.md`.
