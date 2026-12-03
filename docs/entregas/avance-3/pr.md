# PR · Entrega del Avance 3: harness, specs, backlog, wireframes y evidencia

**Rama:** `entrega-avance-3` → `master`

## Qué incluye

| Sección del deber | Qué hay |
| --- | --- |
| 2.1 Recorrido funcional | Ya estaba en `master` (admin crea y asigna, estudiante ejecuta, tablero). El README explica cómo correrlo y las cuentas de demo. |
| 2.2 Harness | `AGENTS.md` al día, `CLAUDE.md` con `@AGENTS.md`, skill `/siguiente-spec`, agente `revisor-adversarial` y hooks de formato y de revisión en `.claude/settings.json`. Sin Trello, así que no hay `.mcp.json`. |
| 2.3 Specs y backlog | Specs en formato `docs/specs/NN-slug.md` (02–07 hechas, 08–11 pendientes del demo) con historia, reglas, criterios, tabla de archivos, verificación, resultados y pendientes. Historias por épica y tablero en `docs/backlog/`. Wireframes en `docs/specs/NN-slug/wireframes/`. |
| 2.4 Evidencia | Capturas en `docs/specs/NN-slug/capturas/`, comparadas con los wireframes en cada spec. `docs/deuda-tecnica.md`. `docs/cliente/demo-2-dic.md`. Este PR y su revisión adversarial. |
| 2.5 Seguridad | Solo la clave pública en el front; `.env` y `*.local` fuera del repo; RLS en la base. |

## Cómo verificar

```sh
npm install
npm run typecheck && npm run lint && npm run check:design && npm test && npm run build
npm run dev   # cuentas de demo en el README
```

## Revisión adversarial

Veredicto: **aprobar con cambios**. Hallazgos y decisión de cada uno en [revision-adversarial.md](revision-adversarial.md).

## Deuda declarada

Ver [docs/deuda-tecnica.md](../../deuda-tecnica.md) y los hallazgos aceptados como deuda en la revisión.

## Revisión humana

- [ ] Revisión humana: Juan Burgos
- [ ] Revisión humana: Emilio Puga

🤖 Generated with [Claude Code](https://claude.com/claude-code)
