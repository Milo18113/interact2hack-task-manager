begin;

create or replace function public.reabrir_tarea(tarea_id uuid, confirmada_ms bigint) returns void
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

  update public.pasos p set marcado = false, marcado_por = null, marcado_en = null
  where p.tarea_id = $1;

  update public.tareas t set confirmada_por = null, confirmada_en = null
  where t.id = $1;

  insert into public.avisos (estudiante_id, tarea_id, tipo, actor_id, datos, creado_en)
  select r.estudiante_id, $1, 'reabierta', auth.uid(),
    jsonb_build_object('titulo', v_tarea.titulo), v_ahora
  from public.responsables r join public.perfiles p on p.id = r.estudiante_id and p.activo
  where r.tarea_id = $1;
end;
$$;

notify pgrst, 'reload schema';
commit;
