# Pendientes (traspaso al 1 dic, noche) · entrega Avance 3: 2 dic, 14:30

Detalle general en `.claude/plan-proyecto.md`. Nada está commiteado desde `8a1ea36`.

## Estado
- Hecho y verificado: docs (PRD v1.2, DESIGN.md v1.1, brand board con Señal de urgencia), specs, scaffold, domain, adapters en memoria, componentes compartidos, E1 (acceso y estudiantes), E2 (tareas), E4 (tablero). 250 tests en verde al terminar E2.
- **ACTUALIZACIÓN: E3+E5 TERMINÓ** (277 tests, typecheck, lint, check:design y build en verde). Lo que sigue es solo el punto «Para cerrar el Avance 3» de abajo, empezando por el recorrido manual y D-01 a D-23. El skip link ya no cuenta como bloque morado en reposo. Lo de abajo sobre E3+E5 es historial.
- (historial) E3+E5 estaba en curso (Mis tareas, detalle con checklist y confirmación, Señal, Campana, Panel de avisos). Archivos: `src/ui/pages/my-tasks/`, `src/ui/pages/tasks/TaskDetailPage*`, `src/ui/layout/BellSlot*`, `src/ui/layout/StudentNoticesProvider*`, `src/ui/components/notices/`, `src/ui/components/tasks-student/`, `src/ui/copy/execution.ts`, `src/ui/copy/notices.ts`, `src/ui/hooks/execution/`.
  - Si la sesión se cortó antes de que terminara: correr `npm run typecheck && npm test && npm run lint && npm run check:design && npm run build` y ver qué falta contra `docs/specs/E3-ejecucion.md` y `E5-avisos.md`. Errores de lint conocidos: `setState` dentro de `useEffect` en `useMyTasks`, `useTaskDetail` y `StudentNoticesProvider`; import sin usar `RelativeDay` en `copy/notices.ts`.
  - El detalle debe mostrar «‹ Tablero» al admin (spec 01 §5.2).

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
