-- La pantalla pública solo necesita saber si el correo pertenece a un perfil activo.
create or replace function public.correo_habilitado_para_recuperacion(correo_solicitado text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.perfiles as perfil
    where perfil.activo
      and perfil.correo operator(extensions.=) pg_catalog.btrim(correo_solicitado)::extensions.citext
  );
$$;

revoke execute on function public.correo_habilitado_para_recuperacion(text) from public;
grant execute on function public.correo_habilitado_para_recuperacion(text) to anon, authenticated;

notify pgrst, 'reload schema';
