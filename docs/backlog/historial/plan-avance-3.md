# Plan · Avance 3 (demo funcional, 2 de diciembre de 2026)

**Stack decidido (30 nov):** React + TypeScript (Vite), React Router, CSS puro con `tokens.css` (DESIGN.md prohíbe librerías de estilos), Supabase (Auth + Postgres + RLS + Edge Function), Vitest para el domain.
**Alcance decidido:** Must (E1–E4) completo; E5 (avisos, Novedades, campana) solo si sobra tiempo.
**Arquitectura:** hexagonal. `domain/` puro (estados R9, orden R19/R20, umbral R16, fechas en palabras), `application/` (casos de uso), `infrastructure/supabase/` (adapters de los ports), `ui/` (componentes de DESIGN.md §7 y páginas).

---

## Fase 0 · Correcciones del feedback del Avance 2

**Estado:** ✅ hecha el 30 de noviembre (F-1, F-2, F-3 y F-5; F-4 depende de la entrega). Registro en `docs/feedback/avance-2.md`.

| Id | Feedback | Qué se hace |
| --- | --- | --- |
| F-1 | Cada regla debe ser una sola decisión (separar permisos de datos) para escribir criterios DADO/CUANDO/ENTONCES. | Partir las reglas mixtas del PRD (R2, R4, R6, R11, R14, R18, R24, R25 y las que aparezcan) en sub-reglas `R4.1`, `R4.2`… Se usa sub-numeración para no romper las citas a R-xx del DESIGN.md, de `04-hallazgos.md` y de la trazabilidad. Actualizar la tabla de trazabilidad. |
| F-2 | Ruido en el repo: `ejemplos/` y archivos del curso en `docs/fuentes/`. | `ejemplos/` sale del repo (`git rm -r --cached` + `.gitignore`), **sin borrarlo del disco**. `docs/fuentes/` se queda; `AGENTS.md` dice qué archivos de ahí son del curso y se ignoran (guía, instrucciones) y cuáles son fuente del proyecto (descripción, brandboard oficial, preguntas). |
| F-3 | El brand board carga fuentes desde Google Fonts. | Descargar los `.woff2` (con su licencia OFL) a `docs/diseno/fonts/`, cambiar el brand board a `@font-face` local. La app usa los mismos archivos en `public/fonts/`. |
| F-4 | Un commit llegó después de la fecha. | Dejar el trabajo listo con margen antes del 2 de diciembre. |
| F-5 | (Registro) | Guardar el feedback textual en `docs/prd/revision.md` o `docs/feedback/avance-2.md` con lo que se corrigió. |

## Fase 1 · Harness ✅

- [x] `AGENTS.md` en la raíz: qué leer (PRD, DESIGN.md, specs), qué ignorar, stack, estructura de carpetas, comandos, reglas (tokens, sin librerías de estilos, textos desde specs), cómo verificar (D-xx y tests).
- [x] `CLAUDE.md` mínimo que importa `AGENTS.md`.
- [x] Script `npm run check:design` con los greps de D-01, D-02 y D-03.

## Fase 2 · Specs (`docs/specs/`) ✅

Una spec por épica, con criterios **DADO / CUANDO / ENTONCES** que citan las sub-reglas de la Fase 0, más dos specs transversales.

- [x] `00-arquitectura-y-datos.md`: capas, modelo de datos, RLS por perfil, qué calcula el domain y qué guarda la base.
- [x] `01-pantallas-y-textos.md`: rutas, pantallas por perfil y todos los textos de la interfaz (DESIGN.md §9: los textos vienen de las specs).
- [x] `E1-acceso-y-usuarios.md`, `E2-gestion-de-tareas.md`, `E3-ejecucion.md`, `E4-tablero.md`, `E5-avisos.md`.

## Fase 3 · Scaffold

- [ ] Vite + React + TS estricto, React Router, Vitest, ESLint.
- [ ] Árbol `src/domain`, `src/application`, `src/infrastructure/supabase`, `src/ui/components`, `src/ui/pages`, `src/styles/tokens.css` (copiado de DESIGN.md §5).
- [ ] `.env.example` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`), `.env` en `.gitignore`.

## Fase 4 · Domain (sin dependencias, con tests)

- [ ] Cálculo de estado R9 (orden de condiciones), vencida R15, próxima a vencer R16 (30 min).
- [ ] Orden del tablero y de la lista R18–R20.
- [ ] Fechas en palabras («Hoy», «Mañana», «En n días», «Venció») y «Mañana (2 de 5)».
- [ ] Regla de confirmación R11/R12 (todos los pasos marcados).

## Fase 5 · Supabase

- [ ] Migraciones SQL en `supabase/migrations/`: perfiles, tareas, pasos, responsables, confirmación (quién y cuándo), eventos para R25/R26.
- [ ] RLS: el estudiante solo ve y modifica tareas donde es responsable (R18); el administrador ve todo; nadie ve archivadas (R17).
- [ ] RPC `confirmar_tarea` que valida en la base que todos los pasos están marcados (R11).
- [ ] Edge Function `admin-usuarios` (crear estudiante con contraseña inicial R3, dar de baja R24) con service role.
- [ ] Seed: administradores de antemano (R2) y datos de demo con los cinco estados y una tarea próxima a vencer.

## Fase 6 · E1 Acceso y usuarios

- [ ] Login, guard por perfil, logout.
- [ ] Cambio de contraseña y recuperación por correo (Supabase Auth).
- [ ] CRUD de estudiantes del administrador con Fila de estudiante (DESIGN §7.14).

## Fase 7 · E2 Gestión de tareas

- [ ] Formulario de tarea con Editor de pasos (§7.12) y Selector de responsables (§7.13, solo estudiantes activos, D-23).
- [ ] Editar, reagendar (R14) y archivar (R17).

## Fase 8 · E3 Ejecución

- [ ] «Mis tareas» con Franjas agrupadas por estado (§7.4).
- [ ] Detalle con checklist compartido, observaciones, guardar avance, diálogo de confirmación con responsables (D-14, D-15).

## Fase 9 · E4 Tablero

- [ ] Indicador con conteos por estado (R22, §7.11) y secciones de tarjetas en el orden de R19.

## Fase 10 · E5 Avisos (solo si alcanza)

- [ ] Avisos R23, tarjeta Novedades R25, Campana con contador y Panel de avisos R26.

## Fase 11 · Verificación y demo

- [ ] Tests del domain en verde, `check:design` limpio.
- [ ] Recorrer D-01 a D-23 a 1280, 390 y 360 px; anotar resultado en `docs/specs/verificacion.md`.
- [ ] Guion del demo para el cliente y lista de supuestos S-xx a validar con él (todos dicen «validar en el Avance 3»).
- [ ] README: propósito → setup → variables de entorno → cómo correr.

---

## Dependencias

Fase 0 → 1 → 2 son solo documentos y se pueden hacer ya. Fase 3–4 no necesitan Supabase. Fase 5 en adelante necesita el proyecto Supabase configurado. Fases 6–9 dependen de 5; la 10 depende de 8.

## Prerrequisitos de Milo para Supabase

1. Crear el proyecto en Supabase.
2. Poner `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en `.env` (no se sube).
3. Para que el agente aplique migraciones y despliegue la Edge Function: instalar Supabase CLI, `supabase login` y `supabase link --project-ref <ref>` (pide la contraseña de la base).
4. En Auth → URL Configuration, poner `http://localhost:5173` como Site URL (para el enlace de recuperación).
