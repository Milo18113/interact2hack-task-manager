begin;

alter type public.tipo_aviso add value 'reabierta';

create table public.reaperturas_tarea (
  id uuid primary key default gen_random_uuid(),
  tarea_id uuid not null references public.tareas(id),
  confirmada_por uuid not null references public.perfiles(id),
  confirmante_nombre text not null,
  confirmada_en timestamptz not null,
  reabierta_por uuid not null references public.perfiles(id),
  reapertor_nombre text not null,
  reabierta_en timestamptz not null
);
create index reaperturas_tarea_detalle on public.reaperturas_tarea (tarea_id, reabierta_en desc);
alter table public.reaperturas_tarea enable row level security;
revoke all on public.reaperturas_tarea from public, anon, authenticated;
grant select on public.reaperturas_tarea to authenticated;
create policy reaperturas_admin on public.reaperturas_tarea for select to authenticated
using ((select public.es_admin()));

-- 007 conserva los avisos de asignación, retiro y cambio de hora o lugar en la RPC pública.
create or replace function public.guardar_tarea_sin_avisos(
  titulo text, vence_en timestamptz, lugar text, pasos jsonb,
  responsables uuid[] default '{}', id uuid default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid := $6;
  v_tarea public.tareas;
  v_bloqueada boolean := false;
begin
  if not public.es_admin() then raise exception 'no_autorizado'; end if;
  if jsonb_typeof($4) is distinct from 'array' then raise exception 'sin_pasos'; end if;
  if jsonb_array_length($4) = 0 then raise exception 'sin_pasos'; end if;

  if v_id is null then
    insert into public.tareas (titulo, vence_en, lugar, creada_por)
    values ($1, $2, $3, auth.uid()) returning tareas.id into v_id;
  else
    -- Serializa la edición con el guardado de avance, el archivo y la confirmación.
    select t.* into v_tarea from public.tareas t where t.id = v_id for update;
    if not found then raise exception 'no_autorizado'; end if;
    if v_tarea.archivada_en is not null then raise exception 'tarea_archivada'; end if;
    v_bloqueada := v_tarea.confirmada_en is null and v_tarea.vence_en > clock_timestamp()
      and exists (select 1 from public.responsables r where r.tarea_id = v_id)
      and exists (select 1 from public.pasos p where p.tarea_id = v_id and p.marcado);
    if v_bloqueada and ($1 is distinct from v_tarea.titulo or $4 is distinct from (
      select jsonb_agg(jsonb_build_object('id', p.id, 'texto', p.texto) order by p.orden)
      from public.pasos p where p.tarea_id = v_id
    )) then raise exception 'tarea_en_ejecucion'; end if;
    update public.tareas t set titulo = $1, vence_en = $2, lugar = $3 where t.id = v_id;
  end if;

  if v_tarea.confirmada_en is null and not v_bloqueada then
    if exists (
      select 1 from jsonb_array_elements($4) as entrada(paso)
      where paso->>'id' is not null and not exists (
        select 1 from public.pasos p where p.tarea_id = v_id and p.id = (paso->>'id')::uuid
      )
    ) then raise exception 'no_autorizado'; end if;

    delete from public.pasos p where p.tarea_id = v_id and not exists (
      select 1 from jsonb_array_elements($4) as entrada(paso) where (paso->>'id')::uuid = p.id
    );

    insert into public.pasos as p (id, tarea_id, orden, texto)
    select coalesce((paso->>'id')::uuid, gen_random_uuid()), v_id, posicion, paso->>'texto'
    from jsonb_array_elements($4) with ordinality as entrada(paso, posicion)
    on conflict on constraint pasos_pkey do update
      set orden = excluded.orden, texto = excluded.texto
      where p.tarea_id = v_id;
  elsif v_tarea.confirmada_en is not null and $4 is distinct from (
    select jsonb_agg(jsonb_build_object('id', p.id, 'texto', p.texto) order by p.orden)
    from public.pasos p where p.tarea_id = v_id
  ) then
    raise exception 'ya_confirmada';
  end if;

  delete from public.responsables r where r.tarea_id = v_id and not exists (
    select 1 from unnest($5) as entrada(estudiante) where estudiante = r.estudiante_id
  );
  insert into public.responsables (tarea_id, estudiante_id)
  select v_id, estudiante from (
    select distinct estudiante from unnest($5) as entrada(estudiante)
  ) solicitados
  order by estudiante
  on conflict on constraint responsables_pkey do nothing;

  return v_id;
end;
$$;

create function public.reabrir_tarea(tarea_id uuid, confirmada_ms bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_tarea public.tareas;
  v_ahora timestamptz;
begin
  if not public.es_admin() then raise exception 'no_autorizado'; end if;

  select t.* into v_tarea from public.tareas t where t.id = $1 for update;
  if not found then raise exception 'no_autorizado'; end if;
  if v_tarea.archivada_en is not null then raise exception 'tarea_archivada'; end if;
  if v_tarea.confirmada_en is null or floor(extract(epoch from v_tarea.confirmada_en) * 1000) is distinct from $2
    then raise exception 'confirmacion_cambio'; end if;
  v_ahora := clock_timestamp();

  insert into public.reaperturas_tarea (
    tarea_id, confirmada_por, confirmante_nombre, confirmada_en,
    reabierta_por, reapertor_nombre, reabierta_en
  )
  select v_tarea.id, confirmante.id, confirmante.nombre, v_tarea.confirmada_en,
    administrador.id, administrador.nombre, v_ahora
  from public.perfiles confirmante
  cross join public.perfiles administrador
  where confirmante.id = v_tarea.confirmada_por and administrador.id = auth.uid();

  update public.tareas t set confirmada_por = null, confirmada_en = null
  where t.id = $1;

  insert into public.avisos (estudiante_id, tarea_id, tipo, actor_id, datos, creado_en)
  select r.estudiante_id, $1, 'reabierta', auth.uid(),
    jsonb_build_object('titulo', v_tarea.titulo), v_ahora
  from public.responsables r join public.perfiles p on p.id = r.estudiante_id and p.activo
  where r.tarea_id = $1;
end;
$$;

revoke execute on function public.reabrir_tarea(uuid, bigint) from public, anon, authenticated;
grant execute on function public.reabrir_tarea(uuid, bigint) to authenticated;
notify pgrst, 'reload schema';
commit;
