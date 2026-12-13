begin;

create table public.lugares (
  id uuid primary key default gen_random_uuid(),
  nombre extensions.citext not null unique check (length(trim(nombre::text)) > 0),
  creado_en timestamptz not null default now()
);

insert into public.lugares (nombre) values
  ('Salón Azul'), ('Patio interno Da Vinci'), ('Casa Blanca'), ('Teatro Shakespeare'), ('Teatro Calderón');

alter table public.lugares enable row level security;
revoke all on public.lugares from public, anon, authenticated;
grant select on public.lugares to authenticated;

create policy lugares_lectura on public.lugares for select to authenticated
using (exists (select 1 from public.perfiles p where p.id = (select auth.uid()) and p.activo));

create function public.agregar_lugar(nombre text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_lugar public.lugares;
  v_nombre text := regexp_replace($1, '^[[:space:]]+|[[:space:]]+$', '', 'g');
begin
  if not public.es_admin() then raise exception 'no_autorizado'; end if;
  if v_nombre is null or v_nombre = '' then raise exception 'lugar_vacio'; end if;
  insert into public.lugares (nombre) values (v_nombre)
  on conflict on constraint lugares_nombre_key do nothing
  returning * into v_lugar;
  if not found then raise exception 'lugar_repetido'; end if;
  return jsonb_build_object('id', v_lugar.id, 'nombre', v_lugar.nombre);
end;
$$;

create function public.quitar_lugar(id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.es_admin() then raise exception 'no_autorizado'; end if;
  -- Las tareas guardan un nombre de lugar independiente de este catálogo.
  delete from public.lugares l where l.id = $1;
end;
$$;

revoke execute on function public.agregar_lugar(text), public.quitar_lugar(uuid) from public, anon, authenticated;
grant execute on function public.agregar_lugar(text), public.quitar_lugar(uuid) to authenticated;
notify pgrst, 'reload schema';
commit;
