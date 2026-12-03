# Pendientes (traspaso al 1 dic, noche) · entrega Avance 3: 2 dic, 14:30

Detalle general en `.claude/plan-proyecto.md`. Nada está commiteado desde `8a1ea36`.

## Estado
- Hecho y verificado: docs (PRD v1.2, DESIGN.md v1.1, brand board con Señal de urgencia), specs, scaffold, domain, adapters en memoria, componentes compartidos, E1 (acceso y estudiantes), E2 (tareas), E4 (tablero). 250 tests en verde al terminar E2.
- **ACTUALIZACIÓN: E3+E5 TERMINÓ** (277 tests, typecheck, lint, check:design y build en verde). Lo que sigue es solo el punto «Para cerrar el Avance 3» de abajo, empezando por el recorrido manual y D-01 a D-23. El skip link ya no cuenta como bloque morado en reposo. Lo de abajo sobre E3+E5 es historial.
- (historial) E3+E5 estaba en curso (Mis tareas, detalle con checklist y confirmación, Señal, Campana, Panel de avisos). Archivos: `src/ui/pages/my-tasks/`, `src/ui/pages/tasks/TaskDetailPage*`, `src/ui/layout/BellSlot*`, `src/ui/layout/StudentNoticesProvider*`, `src/ui/components/notices/`, `src/ui/components/tasks-student/`, `src/ui/copy/execution.ts`, `src/ui/copy/notices.ts`, `src/ui/hooks/execution/`.
  - Si la sesión se cortó antes de que terminara: correr `npm run typecheck && npm test && npm run lint && npm run check:design && npm run build` y ver qué falta contra `docs/specs/04-ejecucion-de-tareas.md` y `06-avisos-y-senal.md`. Errores de lint conocidos: `setState` dentro de `useEffect` en `useMyTasks`, `useTaskDetail` y `StudentNoticesProvider`; import sin usar `RelativeDay` en `copy/notices.ts`.
  - El detalle debe mostrar «‹ Tablero» al admin (spec 01 §5.2).

## ACTUALIZACIÓN 2 dic (tarde): navegación y logo HECHOS
- Navegación nueva implementada y documentada (DESIGN.md v1.2 §7.16/§7.17, spec 01 §2, brand board 7.16/7.17). 331 tests, typecheck, lint, check:design y build en verde.
- Logo del brandboard conectado en `TopBar` y `PublicLayout` (`BrandLogo withStaffLabel`, PNG en `public/brand/`, reglas en `docs/diseno/logo.md`).
- Token `--texto-nav` (Sora 600 16 px) agregado a tokens.css y DESIGN.md §5.3.
- **Falta de esto:**
  - Mencionar el logo en DESIGN.md (§7.16 o una sección de marca) y en el brand board.
  - Decidir el contraste del ítem activo (`--color-nav-activo` #3A2F52 contra el fondo = 1.67:1; alternativa `#6A5890` = 3.34:1).
  - Pasar a la spec 01 los textos `[DECISIÓN]` (incluidos los enlaces «‹ Tablero», «‹ Tarea», «‹ Estudiantes»).
  - Mover las medidas locales del marco (`--shell-*`) a tokens si se quiere.
- Lo que sigue de abajo sobre navegación es el plan original; ya está hecho.

## Navegación nueva (decidido 2 dic, HECHO)
- **Hecho (Opus):** 5 íconos nuevos en `src/ui/components/Icon/Icon.tsx`, dibujados a mano con el mismo trazo (2 px, extremos cuadrados, esquinas vivas): `board` (Tablero), `list` (Mis tareas), `person` (Mi cuenta), `sign-out` (Salir), `save` (Guardar avance). También agregados a la galería `/__componentes`. Sin librería de íconos.
- **Falta (Sonnet):**
  1. Docs:
     - DESIGN.md:
       - §3 principio 2: el fondo de nav activo no cuenta como bloque morado.
       - §5: token `--color-nav-activo`, morado oscuro desaturado (≈ `#2E2540`), con texto `--color-texto`; calcular el contraste en §8.
       - §6: layout.
       - §7.16 «Navegación» (nuevo).
       - D-24 a D-26: nombre accesible y `aria-current`; ≥44 px; barra oculta en detalle y formularios.
       - Los 5 íconos nuevos.
     - Spec 01 §2.
     - Brand board: navegación en escritorio y en móvil.
  2. Layout:
     - **Barra inferior solo con íconos hasta 1024 px** (estudiante: Mis tareas y Mi cuenta; admin: Tablero, Estudiantes y Mi cuenta), con `aria-label` en cada ícono.
     - **Sidebar persistente desde 1025 px**, con ícono y texto en Sora 600 de 15–16 px, sin mayúsculas forzadas, y «Salir» al pie.
     - Campana arriba a la derecha en el header en todos los tamaños.
  3. Ítem activo: fondo `--color-nav-activo` con ícono y texto blancos, igual en escritorio y en móvil, más `aria-current="page"`.
  4. Pantallas sin barra inferior: la barra se **oculta en el detalle de tarea y en los formularios** (crear o editar tarea o estudiante). Ahí se vuelve con «‹ volver» y la acción fija del detalle se queda (H-19).
  5. **«Salir»:** en móvil va dentro de «Mi cuenta», como botón de contorno con el ícono `sign-out`.
  6. **«Guardar avance»:** lleva el ícono `save` a la izquierda, con `aria-hidden`.
  7. Código y verificación:
     - Partir `AppShell` en `TopBar`, `SideNav` y `BottomNav`, cada uno en su archivo.
     - Agregar al `main` el espacio inferior para que la barra no tape contenido.
     - Tests de navegación por perfil.
     - Capturas a 360, 390, 800 y 1280 px.
     - typecheck, lint, check:design, test y build en verde.

## Para cerrar el Avance 3 (en este orden)
1. Verificar E3+E5 (comandos de arriba) y probar el recorrido completo con el adapter en memoria: login admin (`daniela.cruz@ejemplo.edu` / `demo1234`) → tablero → crear tarea → login estudiante (`ana.torres@ejemplo.edu`) → Señal, campana, marcar pasos, confirmar → tablero. `?reset-demo` en la URL resiembra los datos.
2. D-01 a D-23 a 1280, 390 y 360 px; anotar en `docs/specs/verificacion.md`.
3. Docs: agregar a `tokens.css` `--texto-chip` (13 px, Sora 600); documentar en DESIGN.md `--grosor-foco` y `--separacion-foco`; mencionar en DESIGN §7.12 los botones de reordenar pasos; pasar a la spec 01 los textos marcados `[DECISIÓN]` y `[no está en la spec]` (E1, E2, E4, E3+E5).
4. `AGENTS.md`: la sección «Comandos» aún dice que no hay `package.json`.
5. README (propósito → setup → variables de entorno → cómo correr), guion del demo (5–7 min) y lista de supuestos S-xx a validar con el cliente.
6. Revisar con Juanda las `[DECISIÓN DE SPEC]` de `docs/specs/README.md`.

## Juanda (back)
- `npx supabase login` + `link --project-ref luhomkjxzwqajnmuincj`; Auth: Site URL `http://localhost:5173` y sign-ups apagados.
- Migraciones, RLS, RPC `confirmar_tarea`, Edge Function `admin-usuarios`, seed, y `src/infrastructure/supabase/createSupabaseServices.ts` (contrato en el README de esa carpeta). Se activa con `VITE_DATA_SOURCE=supabase`.
- `updatePassword` con enlace vencido debe lanzar `AppError('sesion_vencida')`; idealmente `isRecoverySession()` en `AuthService`.
- `SUPABASE_SECRET_KEY`: a revisar (Juanda dice que no hace falta).
- Sin esto, el demo se presenta con el adapter en memoria, que cumple las mismas reglas.

## Otras notas
- El puerto 5173 lo ocupa otra app de Milo; cerrarla antes de `npm run dev`, o el Site URL de Supabase no coincide.
- `npm audit` muestra avisos sin tratar.
- Los datos en memoria se resiembran solos a las 12 h (fechas relativas).

## 2 dic (noche) · entregables del Avance 3 (agente B)
- Hechos: README.md, docs/deuda-tecnica.md (DT-01 a DT-15), docs/cliente/demo-2-dic.md reestructurado, AGENTS.md (§6 Comandos, §8 Verificar, §9 Flujo de trabajo, regla de leer DESIGN.md), .env.example (usar .env.local), skill .claude/skills/siguiente-spec, agente .claude/agents/revisor-adversarial.md y hooks en .claude/settings.json (scripts/hooks/format.mjs y quality-gate.mjs). Los hooks se activan al reiniciar la sesión o abrir /hooks.
