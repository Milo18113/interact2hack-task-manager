# infrastructure/supabase

Adapters que implementan los ports de `src/application/ports/` sobre Supabase. **Los hace Juanda (back)**, según `.claude/plan-proyecto.md` §2.5.

- `src/lib/supabase.ts`: cliente único. Lee `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` de `.env`.
- `src/services/authService.ts`: inicio y cierre de sesión y consulta de la sesión actual.
- Pendiente: `SupabaseUserRepository`, `SupabaseTaskRepository` y `SupabaseNoticeRepository`, uno por archivo.

Reglas:

- Traducir filas ↔ entidades del domain (`perfil` → `role`, `tipo_aviso` → `NoticeType`, fechas `timestamptz` → `Date`).
- Traducir los errores de las RPC al `AppError` con su código (`src/application/errors.ts`).
- El contrato es la firma de los ports más `docs/specs/00-arquitectura-y-datos.md`. Si algo tiene que cambiar, primero se cambia la spec.

## Punto de entrada que espera la app (composition root)

`src/app/services.ts` busca `src/infrastructure/supabase/createSupabaseServices.ts` y, con `VITE_DATA_SOURCE=supabase`, llama a su función exportada. Mientras ese archivo no exista, la app arranca en modo `memory` y, si se pide `supabase`, muestra un mensaje claro en vez de fallar. Juanda solo tiene que crearlo:

```ts
// src/infrastructure/supabase/createSupabaseServices.ts
export function createSupabaseServices(): {
  auth: AuthService;
  users: UserRepository;
  tasks: TaskRepository;
  notices: NoticeRepository;
} {
  /* instanciar los cuatro adapters con getSupabaseClient() */
}
```

Referencia de comportamiento: `src/infrastructure/memory/` implementa los mismos ports con las reglas del PRD ya aplicadas (errores con los mismos códigos, avisos de R23 y R25, `syncTimeNotices` idempotente) y tiene tests; sirve como lista de casos que el adapter real también debe cumplir.
