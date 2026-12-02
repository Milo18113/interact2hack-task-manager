begin;

create table public.solicitudes_tarea_admin (
  actor_id uuid not null references public.perfiles(id),
  solicitud_id uuid not null,
  tarea_id uuid not null references public.tareas(id),
  primary key (actor_id, solicitud_id)
);
alter table public.solicitudes_tarea_admin enable row level security;
revoke all on public.solicitudes_tarea_admin from public, anon, authenticated;

create function public.guardar_tarea_admin(
  titulo text, vence_en timestamptz, lugar text, pasos jsonb, responsables uuid[],
  id uuid default null, solicitud_id uuid default null, original jsonb default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
  v_actual jsonb;
  v_archivada timestamptz;
begin
  if not public.es_admin() then raise exception 'no_autorizado'; end if;

  if $6 is null then
    if $7 is null then raise exception 'no_autorizado'; end if;
    -- Serializa los reintentos de la misma creación antes de escribir la tarea.
    perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text || ':' || $7::text, 0));
    select s.tarea_id into v_id from public.solicitudes_tarea_admin s
    where s.actor_id = auth.uid() and s.solicitud_id = $7;
    if found then return v_id; end if;

    v_id := public.guardar_tarea($1, $2, $3, $4, $5, null);
    insert into public.solicitudes_tarea_admin (actor_id, solicitud_id, tarea_id)
    values (auth.uid(), $7, v_id);
    return v_id;
  end if;

  select t.archivada_en into v_archivada from public.tareas t where t.id = $6 for update;
  if not found then raise exception 'no_autorizado'; end if;
  if v_archivada is not null then raise exception 'tarea_archivada'; end if;
  -- Compara solo lo que puede editar el administrador. El avance compartido no invalida el formulario.
  select jsonb_build_object(
    'titulo', t.titulo,
    'vence_ms', floor(extract(epoch from t.vence_en) * 1000),
    'lugar', t.lugar,
    'pasos', (select jsonb_agg(jsonb_build_object('id', p.id, 'texto', p.texto) order by p.orden)
      from public.pasos p where p.tarea_id = t.id),
    'responsables', (select coalesce(jsonb_agg(r.estudiante_id order by r.estudiante_id), '[]'::jsonb)
      from public.responsables r where r.tarea_id = t.id)
  ) into v_actual from public.tareas t where t.id = $6;
  if $8 is distinct from v_actual then raise exception 'tarea_editada'; end if;

  return public.guardar_tarea($1, $2, $3, $4, $5, $6);
end;
$$;

revoke execute on function public.guardar_tarea_admin(text, timestamptz, text, jsonb, uuid[], uuid, uuid, jsonb)
from public, anon, authenticated;
grant execute on function public.guardar_tarea_admin(text, timestamptz, text, jsonb, uuid[], uuid, uuid, jsonb)
to authenticated;

commit;
