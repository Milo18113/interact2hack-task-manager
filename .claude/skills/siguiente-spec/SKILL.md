---
name: siguiente-spec
description: Flujo de trabajo del proyecto para construir UNA spec de punta a punta. Toma la siguiente spec Pendiente del tablero (docs/backlog/README.md) o la que se pase como argumento (p. ej. «08» o «08-guardar-y-confirmar»), crea la rama spec/NN-slug, completa la spec si le faltan criterios o wireframes, implementa respetando el harness (AGENTS.md, DESIGN.md, PRD), verifica, pide la revisión adversarial y deja listos Resultados, Pendientes y la descripción del PR. Úsala con «/siguiente-spec», «siguiente spec», «toma la spec NN» o «construye la spec NN».
---

# /siguiente-spec

Lleva **una** spec desde el tablero hasta un pull request listo para revisión humana. No hagas más de una spec por ejecución.

## 0. Reglas que no se negocian

- Lee `AGENTS.md` completo al empezar. Manda sobre esta skill si chocan.
- **No ejecutes `git commit`, `git push` ni `gh pr create`.** Los hace el equipo. Tú propones el mensaje de commit y dejas la descripción del PR escrita.
- No inventes reglas de negocio: si algo no está en el PRD, la spec o el DESIGN.md, **pregunta** antes de implementarlo.
- Todos los textos de la interfaz salen de `docs/specs/01-pantallas-y-textos.md`.

## 1. Elegir la spec

1. Si recibiste un argumento (`$ARGUMENTS`), úsalo para encontrar `docs/specs/NN-slug.md`.
2. Si no, abre el tablero `docs/backlog/README.md` y toma la **primera spec en estado Pendiente** respetando el orden y las dependencias que indique.
3. Di en una línea qué spec vas a trabajar y por qué (orden o dependencia).

## 2. Rama

1. `git status`: si hay cambios sin commitear que no son de esta spec, **detente** y avisa; no los mezcles.
2. Crea o cambia a la rama desde `master`:
   - `git switch spec/NN-slug` si ya existe.
   - Si no: `git switch master` y luego `git switch -c spec/NN-slug`.

## 3. Leer el contexto

En este orden: `AGENTS.md` → `docs/prd/PRD.md` (las reglas R-x.y que cite la spec) → `DESIGN.md` (**completo** si la spec toca la interfaz) → la spec → las historias de su épica en `docs/backlog/` → el código que vas a tocar.

## 4. Spec primero

Revisa que la spec tenga: historia (Como / quiero / para que), reglas del PRD que cubre, criterios **DADO / CUANDO / ENTONCES** numerados, sección «Pantallas» con wireframes en `docs/specs/NN-slug/wireframes/` si cambia la interfaz, y la Tabla de archivos prevista.

Si falta algo, **escríbelo**, actualiza el estado en el tablero a «Spec en revisión» y **detente a pedir aprobación** al equipo. No programes una spec sin criterios aprobados.

## 5. Implementar

- Respeta la arquitectura hexagonal (`AGENTS.md` §5): reglas en `domain/`, contratos en `application/ports`, adapters en `infrastructure/`, pantallas en `ui/`.
- Si cambia un port, actualiza **los dos** adapters (`memory` y `supabase`) o deja el de Supabase como pendiente explícito para el back.
- Si la regla protege datos, debe validarse también en la base (RLS o función SQL), no solo en la UI.
- Tokens y componentes por su nombre (DESIGN.md). Cero colores, fuentes o radios literales.
- Escribe los tests de cada criterio de la spec.

## 6. Verificar

Corre y anota el resultado de cada uno:

```sh
npm run typecheck
npm run lint
npm test
npm run check:design
npm run build
```

Después, en el navegador con los datos de demo (`?reset-demo` resiembra los del adapter en memoria):

- Recorre cada criterio de la spec.
- Revisa los D-xx que toque la spec a 1280, 390 y 360 px, sin scroll horizontal.
- Guarda capturas en `docs/specs/NN-slug/capturas/` y compáralas con los wireframes.

## 7. Revisión adversarial

1. Lanza el agente **`revisor-adversarial`** con este encargo: «Revisa el diff de `spec/NN-slug` contra `master` para la spec `docs/specs/NN-slug.md`».
2. Por cada hallazgo decide **Aceptado** (lo corriges y vuelves a verificar) o **Rechazado** (con la razón).
3. Guarda la tabla de hallazgos y decisiones en `docs/specs/NN-slug/revision-adversarial.md`.

## 8. Dejar la spec al día

En `docs/specs/NN-slug.md` completa:

- **Tabla de archivos:** archivo, qué cambió y por qué.
- **Verificación:** los comandos y su resultado.
- **Resultados:** criterio por criterio (✅ / ❌), con enlaces a las capturas.
- **Pendientes:** lo que quedó fuera y quién lo hace (front / back).

En el tablero `docs/backlog/README.md`, cambia el estado de la spec a «En PR».

## 9. Preparar el PR

Escribe `docs/specs/NN-slug/pr.md` con:

```markdown
# spec/NN-slug → master · <título corto>

## Qué hace
<resumen en lenguaje del cliente + reglas R-x.y que cubre>

## Cómo probarlo
<cuentas de demo y pasos>

## Verificación
<tabla de comandos y resultados; capturas>

## Revisión adversarial
<hallazgos, decisión (aceptado/rechazado) y razón>

## Revisión humana
- [ ] Revisé el diff y las capturas contra los wireframes
- [ ] Probé el recorrido en el navegador
- [ ] Apruebo el merge a master
```

## 10. Cerrar

Termina con un mensaje corto que incluya:

- la spec y la rama;
- el resultado de la verificación;
- los hallazgos de la revisión adversarial (aceptados y rechazados);
- el **mensaje de commit propuesto**, por ejemplo `feat(spec-08): un solo botón para guardar y confirmar`;
- y la ruta del `pr.md` para que el equipo haga commit, push y abra el PR.
