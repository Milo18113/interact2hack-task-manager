# infrastructure/supabase

Adapters que implementan los ports de `src/application/ports/` sobre Supabase. **Los hace Juanda (back)**, según `.claude/plan-proyecto.md` §2.5.

- `src/lib/supabase.ts`: cliente único. Lee `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` de `.env`.
- `src/services/authService.ts`: inicio y cierre de sesión y consulta de la sesión actual.
- Pendiente: `SupabaseUserRepository`, `SupabaseTaskRepository` y `SupabaseNoticeRepository`, uno por archivo.

Reglas:

- Traducir filas ↔ entidades del domain (`perfil` → `role`, `tipo_aviso` → `NoticeType`, fechas `timestamptz` → `Date`).
- Traducir los errores de las RPC al `AppError` con su código (`src/application/errors.ts`).
- El contrato es la firma de los ports más `docs/specs/00-arquitectura-y-datos.md`. Si algo tiene que cambiar, primero se cambia la spec.
