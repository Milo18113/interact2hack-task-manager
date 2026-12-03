# Plan del proyecto · Organización del staff del Interact2Hack

Plan maestro desde el Avance 2 hasta la presentación final. El detalle técnico del Avance 3 está en `docs/backlog/historial/plan-avance-3.md` (el tablero vivo es `docs/backlog/README.md`); las specs, en `docs/specs/`.

**Equipo y reparto**

| Quién | Área | Responsable de |
| --- | --- | --- |
| **Juanda** (Juan Burgos) | Back | Supabase: proyecto, migraciones, RLS, RPC, Edge Function, seed y los adapters de `src/infrastructure/supabase/`. |
| **Milo** (Emilio Puga) | Front | Scaffold, `src/domain/`, `src/application/` (ports y casos de uso), `src/ui/`, tokens y estilos. |
| **Ambos** | Docs | PRD, DESIGN.md, brand board, specs, README y presentación. |

**Contrato entre back y front:** los ports de `src/application/` y el modelo de datos de `docs/specs/00-arquitectura-y-datos.md`. Si el back cambia una tabla o una función, primero se actualiza esa spec.

**Fechas**

| Hito | Fecha | Estado |
| --- | --- | --- |
| Avance 1 · preguntas al cliente | 11 nov 2026 | ✅ |
| Avance 2 · PRD, DESIGN.md y brand board | 23–25 nov 2026 | ✅ (con feedback) |
| **Avance 3 · demo funcional para el cliente** | **2 dic 2026, 14:30 (hora de clase)** | 🔄 en curso |
| Presentación final | 16/17 dic 2026 | ⏳ |

---

## 1. Hecho hasta ahora

### Avance 1 y 2 · Ambos · docs
- [x] Preguntas al cliente y respuestas (`docs/cliente/preguntas.md`).
- [x] PRD v1.0 con 26 reglas, épicas, supuestos y trazabilidad.
- [x] Brief, tres direcciones, elección de «Señal», crítica, auditoría y hallazgos (`docs/diseno/`).
- [x] DESIGN.md y brand board.

### Correcciones del feedback del Avance 2 · Ambos · docs
- [x] Reglas del PRD partidas en sub-reglas (PRD v1.1) y trazabilidad por sub-regla.
- [x] `ejemplos/` fuera del repo (sigue en el disco).
- [x] Fuentes autoalojadas en `docs/diseno/fonts/`.
- [x] Feedback registrado en `docs/feedback/avance-2.md`.

### Harness y specs · Ambos · docs
- [x] `AGENTS.md`, `CLAUDE.md` y `scripts/check-design.mjs` (D-01 a D-03).
- [x] Specs: arquitectura y datos, pantallas y textos, E1 a E5 (110 criterios DADO/CUANDO/ENTONCES).

### Supabase · Juanda · back
- [x] Proyecto creado (`luhomkjxzwqajnmuincj`).

---

## 2. Avance 3 · demo funcional (hasta el 2 dic, 14:30)

### 2.1 Cambio de diseño: la señal pasa a «Señal de urgencia» (opción C) · Ambos · docs

Decidido el 1 dic: la tarjeta de Novedades se reemplaza.

- **Novedades desaparece como resumen.** Sus cinco tipos (tarea nueva, completada por otra persona, venció, cambió de hora o lugar, ya no es tuya) pasan a ser **tipos de aviso** en el Panel de avisos (R26). No hay «Entendido».
- **La tarjeta morada pasa a ser la Señal de urgencia**, solo para estudiantes. Cuenta tres cosas:
  - **V**: tareas vencidas sin completar.
  - **P**: tareas próximas a vencer (30 min o menos, R16).
  - **N**: tareas nuevas, es decir, con el aviso «Nueva tarea» sin leer.
- **Se muestra** solo si V + P + N ≥ 1.
- **Frase** (titular corto en Big Shoulders):

  | Condición (se aplica la primera que se cumpla) | Frase |
  | --- | --- |
  | V ≥ 3 | «¡Sin pánico!» |
  | Hay más de un tipo a la vez (V, P o N) | «¡Sigamos!» |
  | Solo V | «¡Vamos!» |
  | Solo P | «¡Pilas!» |
  | Solo N | «¡Nueva!» (1) o «¡Nuevas!» (2 o más) |

- **Línea de detalle**, solo con lo que no es cero: «1 vencida · 1 en 25 min · 2 nuevas». Con más de una próxima a vencer: «2 por vencer».
- **Al tocarla** abre el Panel de avisos, lo mismo que la Campana. Los tres tipos ya generan aviso (R23: nueva asignación, próxima a vencer, vencida). Al abrir el panel los avisos quedan leídos: N vuelve a 0, mientras que V y P siguen porque son estado en vivo de las tareas. Si V y P también son 0, la señal desaparece.

Documentos que hay que actualizar:
- [x] PRD: reescribir R25 (eventos → avisos) y agregar la regla de la Señal de urgencia. Actualizar S-20, el alcance Should, E5 y la trazabilidad.
- [x] DESIGN.md: §7.8 pasa a «Señal de urgencia». Actualizar §4 (decisiones), §9 (reglas para el agente) y el criterio D-18. Agregar los títulos de los cinco tipos nuevos a §7.7 y §7.10.
- [x] Brand board: regenerar la tarjeta (los cinco casos de frase) y los avisos nuevos.
- [x] Specs: E5 y `01-pantallas-y-textos.md` (frases y textos).
- [ ] Revisar juntos las 6 `[DECISIÓN DE SPEC]` listadas en `docs/specs/README.md`.

### 2.2 Configuración de Supabase · Juanda · back
- [ ] `npx supabase login` y `npx supabase link --project-ref luhomkjxzwqajnmuincj`.
- [ ] Auth:
  - Site URL = `http://localhost:5173`.
  - Apagar «Allow new users to sign up».
- [ ] `SUPABASE_SECRET_KEY`: a revisar. Juanda dice que no hace falta (las Edge Functions reciben la service key automáticamente; el seed puede ir por SQL).
- [ ] Cambiar en la spec 00 el nombre de variable `VITE_SUPABASE_ANON_KEY` por `VITE_SUPABASE_PUBLISHABLE_KEY`.

### 2.3 Scaffold · Milo · front
- [x] Vite + React + TS estricto, React Router, Vitest, ESLint y `npm run check:design`.
- [x] Árbol hexagonal, `tokens.css` y fuentes en `public/fonts/`.
- [x] `.env` y `.env.example` con `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`.

### 2.4 Domain y ports · Milo · front
- [x] Estado R9, vencida R15, próxima a vencer R16, orden R18–R20, fechas en palabras, confirmación R11/R12. Todo con tests.
- [x] Lógica de la Señal de urgencia (frase, detalle y destino), con tests.
- [x] Ports de repositorio en `src/application/` (contrato con el back).

### 2.5 Base de datos y adapters · Juanda · back
- [ ] Migraciones: perfiles, tareas, pasos, responsables, confirmación, avisos (los tipos de R23 más los cinco de Novedades).
- [ ] RLS por perfil (R17, R18, R19).
- [ ] RPC `confirmar_tarea` (R11).
- [ ] Edge Function `admin-usuarios` para crear un estudiante (R3) y darlo de baja (R24).
- [ ] Seed: los admins de antemano y tareas de demo en los cinco estados, más una próxima a vencer y una nueva.
- [ ] Adapters de `src/infrastructure/supabase/` que implementan los ports.

### 2.6 UI de los Must · Milo · front
- [x] **Oleada 1 hecha (1 dic):** adapters en memoria (`VITE_DATA_SOURCE=memory`), composition root, guards por perfil, marco `AppShell`, todas las rutas con su página placeholder y los componentes compartidos (`/__componentes`). Mapa de archivos por agente en `src/ui/pages/README.md`.
- [ ] E1: login, guard por perfil, cambio y recuperación de contraseña, gestión de estudiantes.
- [ ] E2: formulario de tarea (Editor de pasos y Selector de responsables), editar, reagendar y archivar.
- [ ] E3: «Mis tareas» con Franjas y el detalle con checklist, observaciones, guardar y confirmar.
- [ ] E4: tablero con Indicador y secciones en el orden de R19.

### 2.7 E5 · solo si alcanza
- [ ] **Juanda · back:** generar los avisos (asignación, cambio de hora o lugar, retiro, archivado y completada por otra persona) y su lectura (R26).
- [ ] **Milo · front:** Señal de urgencia, Campana con contador y Panel de avisos.
- Si no alcanza, la Señal se muestra solo con V y P, que salen del domain sin necesidad de avisos.

### 2.8 Cierre del Avance 3 · Ambos
- [ ] Tests en verde y `check:design` limpio.
- [ ] Recorrer D-01 a D-23 a 1280, 390 y 360 px y anotar en `docs/specs/verificacion.md`.
- [ ] Guion del demo y lista de supuestos S-xx para validar con el cliente.
- [ ] README: propósito → setup → variables de entorno → cómo correr.
- [ ] Todo en el repo antes de las 14:30 del 2 dic (feedback F-4).

**Si el tiempo no da, se recorta en este orden:**
1. E5 completo.
2. Recuperación de contraseña por correo.
3. Reagendar (R14).
4. Verificación a 360 px.

---

## 3. Del Avance 3 a la presentación final (3–16 dic)

- [ ] **Ambos · docs:** espacio para el feedback del Avance 3 (profe y cliente). Registrarlo en `docs/feedback/avance-3.md` con qué se hizo con cada punto.
- [ ] **Ambos · docs:** actualizar el PRD con los supuestos S-xx que el cliente confirme o descarte en el demo.
- [ ] **Juanda · back + Milo · front:** E5 completo si quedó fuera del Avance 3.
- [ ] **Juanda · back:** avisos en tiempo real (Supabase Realtime) y aviso «próxima a vencer» por tiempo (pg_cron o cálculo al abrir).
- [ ] **Juanda · back + Milo · front:** Could (E6), si hay tiempo: historial de cambios de la tarea (P-16) y evidencias con Supabase Storage (P-18).
- [ ] **Milo · front:** auditoría de accesibilidad y pulido (`/impeccable audit` sobre la app real), D-01 a D-23 completos.
- [ ] **Ambos:** pruebas end-to-end de los flujos principales (por definir si Playwright).
- [ ] **Juanda · back:** deploy (frontend en Vercel o Netlify, Supabase en producción, Site URL de producción).
- [ ] **Ambos · docs:** README final, diagramas (Mermaid) y presentación final con su guion de demo.

## 4. Decisiones registradas

| Fecha | Decisión |
| --- | --- |
| 30 nov | Stack: React + TS (Vite), CSS puro con tokens, Supabase. |
| 30 nov | Reglas del PRD con sub-numeración (R4.1…) para no romper las citas existentes. |
| 30 nov | `ejemplos/` fuera del repo; `docs/fuentes/` se queda y AGENTS.md dice qué ignorar. |
| 1 dic | Reparto: Juanda back, Milo front, ambos docs. |
| 1 dic | Opción C: la Señal de urgencia reemplaza a Novedades; los cinco tipos de Novedades pasan a ser avisos. |
| 1 dic | «Nueva» en la Señal = aviso «Nueva tarea» sin leer (informativo sin ser molesto). Confirmado por Milo. |
| 1 dic | Frases: ¡Sin pánico! / ¡Sigamos! / ¡Vamos! / ¡Pilas! / ¡Nueva(s)!. Confirmado por Milo. |
| 1 dic | Tocar la Señal abre el Panel de avisos (no hace scroll a una franja). |
