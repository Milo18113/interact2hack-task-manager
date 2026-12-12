begin;

alter table public.tareas add column descripcion text not null default ''
  check (char_length(descripcion) <= 500);

create function public.guardar_tarea_con_descripcion(
  titulo text, vence_en timestamptz, lugar text, pasos jsonb, responsables uuid[],
  descripcion text default null, id uuid default null, solicitud_id uuid default null,
  original jsonb default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
  v_tarea public.tareas;
  v_vence_en timestamptz := $2;
begin
  if not public.es_admin() then raise exception 'no_autorizado'; end if;
  if char_length($6) > 500 then raise exception 'descripcion_larga'; end if;

  if $7 is null then
    if $8 is null then raise exception 'no_autorizado'; end if;
    -- Usa el mismo bloqueo de la solicitud para no modificar una creación ya confirmada.
    perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text || ':' || $8::text, 0));
    select s.tarea_id into v_id from public.solicitudes_tarea_admin s
    where s.actor_id = auth.uid() and s.solicitud_id = $8;
    if found then return v_id; end if;
  else
    select t.* into v_tarea from public.tareas t where t.id = $7 for update;
    if not found then raise exception 'no_autorizado'; end if;
    if v_tarea.archivada_en is not null then raise exception 'tarea_archivada'; end if;
    if v_tarea.descripcion is distinct from $9->>'descripcion' then raise exception 'tarea_editada'; end if;
    -- El cliente transmite milisegundos. Un cambio de descripción conserva la precisión original.
    if date_trunc('milliseconds', v_tarea.vence_en) = $2 then v_vence_en := v_tarea.vence_en; end if;
  end if;

  v_id := public.guardar_tarea_admin($1, v_vence_en, $3, $4, $5, $7, $8, $9 - 'descripcion');
  if $6 is not null then
    update public.tareas t set descripcion = regexp_replace($6, '^[[:space:]]+|[[:space:]]+$', '', 'g')
    where t.id = v_id;
  end if;
  return v_id;
end;
$$;

revoke execute on function public.guardar_tarea_con_descripcion(text, timestamptz, text, jsonb, uuid[], text, uuid, uuid, jsonb)
from public, anon, authenticated;
grant execute on function public.guardar_tarea_con_descripcion(text, timestamptz, text, jsonb, uuid[], text, uuid, uuid, jsonb)
to authenticated;

notify pgrst, 'reload schema';
commit;
