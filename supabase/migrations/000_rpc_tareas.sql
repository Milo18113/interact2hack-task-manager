create function public.guardar_tarea(
  titulo text, vence_en timestamptz, lugar text, pasos jsonb,
  responsables uuid[] default '{}', id uuid default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid := $6;
  v_tarea public.tareas;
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
    update public.tareas t set titulo = $1, vence_en = $2, lugar = $3 where t.id = v_id;
  end if;

  if v_tarea.confirmada_en is null then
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
  elsif $4 is distinct from (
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

create function public.archivar_tarea(id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.es_admin() then raise exception 'no_autorizado'; end if;
  update public.tareas t set archivada_en = now() where t.id = $1 and t.archivada_en is null;
end;
$$;

create function public.guardar_avance(tarea_id uuid, cambios jsonb, observaciones text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_tarea public.tareas;
  v_actualizados integer;
begin
  if not public.es_responsable($1) then raise exception 'no_autorizado'; end if;
  select t.* into v_tarea from public.tareas t where t.id = $1 for update;
  if v_tarea.archivada_en is not null then raise exception 'tarea_archivada'; end if;
  if not public.es_responsable($1) then raise exception 'no_autorizado'; end if;
  if v_tarea.confirmada_en is not null then raise exception 'ya_confirmada'; end if;
  if jsonb_typeof($2) is distinct from 'array' then raise exception 'no_autorizado'; end if;

  update public.pasos p set
    marcado = c.marcado,
    marcado_por = case when c.marcado then auth.uid() end,
    marcado_en = case when c.marcado then now() end
  from jsonb_to_recordset($2) as c(paso_id uuid, marcado boolean)
  where p.tarea_id = $1 and p.id = c.paso_id;
  get diagnostics v_actualizados = row_count;
  if v_actualizados <> jsonb_array_length($2) then raise exception 'no_autorizado'; end if;

  update public.tareas t set observaciones = coalesce($3, '') where t.id = $1;
end;
$$;

create function public.confirmar_tarea(tarea_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_tarea public.tareas;
begin
  if not public.es_responsable($1) then raise exception 'no_autorizado'; end if;
  select t.* into v_tarea from public.tareas t where t.id = $1 for update;
  if v_tarea.archivada_en is not null then raise exception 'tarea_archivada'; end if;
  if not public.es_responsable($1) then raise exception 'no_autorizado'; end if;
  if v_tarea.confirmada_en is not null then raise exception 'ya_confirmada'; end if;
  if not exists (select 1 from public.pasos p where p.tarea_id = $1)
    or exists (select 1 from public.pasos p where p.tarea_id = $1 and not p.marcado)
  then raise exception 'pasos_incompletos'; end if;

  update public.tareas t set confirmada_por = auth.uid(), confirmada_en = now() where t.id = $1;
end;
$$;

revoke execute on function public.guardar_tarea(text, timestamptz, text, jsonb, uuid[], uuid),
  public.archivar_tarea(uuid), public.guardar_avance(uuid, jsonb, text), public.confirmar_tarea(uuid)
from public, anon, authenticated;
grant execute on function public.guardar_tarea(text, timestamptz, text, jsonb, uuid[], uuid),
  public.archivar_tarea(uuid), public.guardar_avance(uuid, jsonb, text), public.confirmar_tarea(uuid)
to authenticated;
