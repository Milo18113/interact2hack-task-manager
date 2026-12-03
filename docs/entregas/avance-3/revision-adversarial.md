# Revisión adversarial · entrega documental del Avance 3

**Rama:** `entrega-avance-3` → `master` · **Fecha:** 2 dic 2026 · **Revisor:** agente `revisor-adversarial` (solo lectura)
**Veredicto del revisor:** aprobar con cambios.

## Hallazgos y decisión

| # | Severidad | Hallazgo | Evidencia | Decisión | Razón / dónde quedó |
| --- | --- | --- | --- | --- | --- |
| 1 | Alta | La puerta de «revisión adversarial» solo se disparaba con `git push`/`gh pr create`, que el agente no ejecuta, y no comprobaba la revisión. | `scripts/hooks/quality-gate.mjs`, `.claude/settings.json` | Aceptado (parcial) | Matcher ampliado a `Bash\|PowerShell` y hook nuevo `review-gate.mjs` que bloquea escribir un `pr.md` sin su `revision-adversarial.md`. Falta probarlo en vivo y alinear README/AGENTS: queda en la deuda. |
| 2 | Media | El hook de formato solo aplica autofixes de ESLint; no hay formateador. | `scripts/hooks/format.mjs`, `eslint.config.js` | Aceptado como deuda | Agregar Prettier en un PR propio. |
| 3 | Media | Faltan capturas a 360 px (solo hay `senal-sin-panico-360`). | `docs/specs/*/capturas/` | Aceptado como deuda | La verificación a 360 se midió (`scrollWidth`) pero no se guardó como captura. |
| 4 | Media | Código del primer login fuera de la arquitectura hexagonal (`src/services/`, `src/lib/`, `src/ui/authRoutes.ts`). | `SupabaseAuthService.ts:5-6` | Aceptado como deuda | Responsable: Juanda. |
| 5 | Media | `correo_habilitado_para_recuperacion` (security definer, grant a `anon`) permite averiguar qué correos tienen cuenta. | `supabase/migrations/006_…sql:6,18` | Aceptado como deuda, prioridad **Alta** | Respuesta neutra y sin grant a `anon`. Responsable: Juanda. |
| 6 | Media | El README decía que el trabajo en `master` era «anterior al 2 dic»; el 2 dic también entró directo (spec 07). | `README.md`, `git log` | Aceptado | Esta entrega es el primer PR; desde la spec 08 se usa `spec/NN-slug`. |
| 7 | Baja | La vulnerabilidad de `npm audit` está en `react-router(-dom)`, que va a producción. | `npm audit` | Aceptado como deuda | Subir a la versión parcheada en un PR propio con sus tests. |
| 8 | Baja | La skill usa estados que el tablero no define. | `SKILL.md` vs `docs/backlog/README.md` | Aceptado como deuda | Unificar los estados. |
| 9 | Baja | Spec 00 sin `VITE_DATA_SOURCE` y citando `scripts/seed.mjs`, que no existe. | `docs/specs/00-…md:233-242` | Aceptado como deuda | Corregir con la próxima spec que toque datos. |
| 10 | Baja | AGENTS describe `verificacion.md` como verificación; hoy es índice. | `AGENTS.md` §8 | Aceptado como deuda | — |
| 11 | Baja | El acta cita mal R14 para tareas En ejecución. | `docs/cliente/demo-2-dic.md:41` | Aceptado como deuda | La spec 11 lo dice bien. |
| 12 | Baja | Incoherencias menores en el tablero (rango de specs, estado de H-E5-3, épica de la navegación). | `docs/backlog/README.md` | Aceptado como deuda | — |
| 13 | Baja | AGENTS cita casos de uso que no existen (`saveProgress`, `createTask`) y solo el formato `AC-Ex-nn`. | `AGENTS.md` | Aceptado como deuda | — |
| 14 | Baja | Robustez de los hooks (comando armado con el nombre del archivo, rutas, regex). | `scripts/hooks/*` | Aceptado (parcial) | Parte aplicada; el resto queda en la deuda. |
| 15 | Baja | La spec 11 y su historia se contradicen en el texto del bloqueo. | `docs/specs/11-…md` | Aceptado como deuda | Se resuelve al confirmar con el cliente. |
| 16 | Baja (posible) | `leer_responsables` no filtra tareas archivadas. | `supabase/schema.sql:115` | Aceptado como deuda | Verificar con Supabase. Responsable: Juanda. |
| 17 | Baja | La configuración local está en `.env` y no en `.env.local`. | `.gitignore` | Aceptado como deuda | Los dos están ignorados; no hay riesgo. |

## Qué verificó el revisor y salió bien

- Lint, typecheck y `check:design` sin errores; 331 tests en verde.
- Conteos de tests por spec (02 → 52, 03 → 62, 04 → 79, 05 → 25, 06 → 40, 07 → 24) coinciden con sus Resultados.
- Las tablas de archivos de las specs 02–07 apuntan a archivos reales; los scripts del README existen en `package.json`.
- No hay claves en el repositorio; la `service_role` solo vive en la Edge Function; RLS activa en todas las tablas.
- La deuda técnica declara los atajos reales: trabajo en `master` sin PRs, demo con el adapter en memoria, avisos sin backend y wireframes hechos después.

## Lo que no se pudo comprobar

- Las políticas RLS y la Edge Function contra una base desplegada.
- Si las ramas `feature/*` tuvieron PR (el conector de GitHub no estaba disponible).

## Nota de proceso

Las correcciones de esta revisión se cortaron a mitad por el límite de uso del agente. Lo aplicado y lo pendiente está en la columna «Decisión». Lo pendiente se agrega como ítems DT en `docs/deuda-tecnica.md` en el siguiente PR.
