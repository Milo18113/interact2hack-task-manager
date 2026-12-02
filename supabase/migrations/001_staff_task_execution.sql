begin;

-- La escritura distingue un archivo de una pérdida de asignación sin hacer visible la tarea.
create function public.es_responsable_para_ejecucion(tarea_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.responsables r
    join public.perfiles p on p.id = r.estudiante_id
    where r.tarea_id = $1 and p.id = auth.uid()
      and p.perfil = 'estudiante' and p.activo
  );
$$;

revoke execute on function public.es_responsable_para_ejecucion(uuid) from public, anon, authenticated;

create function public.confirmantes_de_tareas(ids uuid[])
returns table (tarea_id uuid, confirmada_por uuid, nombre text)
language sql stable security definer set search_path = '' as $$
  select t.id, t.confirmada_por, p.nombre
  from public.tareas t
  join public.perfiles p on p.id = t.confirmada_por
  where t.id = any($1) and t.archivada_en is null
    and (public.es_admin() or public.es_responsable(t.id));
$$;

revoke execute on function public.confirmantes_de_tareas(uuid[]) from public, anon, authenticated;
grant execute on function public.confirmantes_de_tareas(uuid[]) to authenticated;

create or replace function public.guardar_avance(tarea_id uuid, cambios jsonb, observaciones text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_tarea public.tareas;
  v_actualizados integer;
begin
  if not public.es_responsable_para_ejecucion($1) then raise exception 'no_autorizado'; end if;
  select t.* into v_tarea from public.tareas t where t.id = $1 for update;
  if not public.es_responsable_para_ejecucion($1) then raise exception 'no_autorizado'; end if;
  if v_tarea.archivada_en is not null then raise exception 'tarea_archivada'; end if;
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

create or replace function public.confirmar_tarea(tarea_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_tarea public.tareas;
begin
  if not public.es_responsable_para_ejecucion($1) then raise exception 'no_autorizado'; end if;
  select t.* into v_tarea from public.tareas t where t.id = $1 for update;
  if not public.es_responsable_para_ejecucion($1) then raise exception 'no_autorizado'; end if;
  if v_tarea.archivada_en is not null then raise exception 'tarea_archivada'; end if;
  if v_tarea.confirmada_en is not null then raise exception 'ya_confirmada'; end if;
  if not exists (select 1 from public.pasos p where p.tarea_id = $1)
    or exists (select 1 from public.pasos p where p.tarea_id = $1 and not p.marcado)
  then raise exception 'pasos_incompletos'; end if;

  update public.tareas t set confirmada_por = auth.uid(), confirmada_en = now() where t.id = $1;
end;
$$;

commit;
