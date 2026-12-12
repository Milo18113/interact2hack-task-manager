begin;

create type public.tipo_aviso as enum (
  'asignada', 'proxima', 'vencida', 'completada_por_otro',
  'cambio_hora_lugar', 'retirado', 'archivada'
);

create table public.avisos (
  id uuid primary key default gen_random_uuid(),
  estudiante_id uuid not null references public.perfiles(id),
  tarea_id uuid not null references public.tareas(id),
  tipo public.tipo_aviso not null,
  actor_id uuid references public.perfiles(id),
  datos jsonb not null default '{}',
  vence_en_ref timestamptz,
  creado_en timestamptz not null default statement_timestamp(),
  leido_en timestamptz,
  check ((tipo in ('proxima', 'vencida')) = (vence_en_ref is not null))
);

create index avisos_destinatario_id on public.avisos (estudiante_id, id);
create index avisos_sin_leer on public.avisos (estudiante_id) where leido_en is null;
create unique index avisos_vencimiento_unico
  on public.avisos (estudiante_id, tarea_id, tipo, vence_en_ref)
  where tipo in ('proxima', 'vencida');

alter table public.avisos enable row level security;
revoke all on public.avisos from public, anon, authenticated;
grant select on public.avisos to authenticated;

create function public.es_estudiante_avisos() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.perfiles p where p.id = auth.uid() and p.perfil = 'estudiante' and p.activo
  );
$$;

create policy avisos_propios on public.avisos for select to authenticated
using (estudiante_id = (select auth.uid()) and (select public.es_estudiante_avisos()));

create function public.sincronizar_avisos() returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_ahora timestamptz := statement_timestamp();
  v_tareas uuid[];
begin
  if not public.es_estudiante_avisos() then raise exception 'no_autorizado'; end if;
  -- Comparte el bloqueo de la tarea con las transiciones que cambian su vencimiento o estado.
  select array_agg(eligibles.id) into v_tareas
  from (
    select t.id
    from public.tareas t
    join public.responsables r on r.tarea_id = t.id and r.estudiante_id = auth.uid()
    where t.archivada_en is null and t.confirmada_en is null and t.vence_en <= v_ahora + interval '30 minutes'
    order by t.id
    for share of t
  ) eligibles;
  -- Tras esperar el bloqueo, relee la asignación y el estado en la misma escritura del aviso.
  insert into public.avisos (estudiante_id, tarea_id, tipo, datos, vence_en_ref)
  select auth.uid(), t.id,
    case when t.vence_en <= v_ahora then 'vencida'::public.tipo_aviso else 'proxima'::public.tipo_aviso end,
    jsonb_build_object('titulo', t.titulo, 'vence_en', t.vence_en, 'pasos_pendientes',
      (select count(*) from public.pasos p where p.tarea_id = t.id and not p.marcado)),
    t.vence_en
  from public.tareas t
  join public.responsables r on r.tarea_id = t.id and r.estudiante_id = auth.uid()
  where t.id = any(v_tareas) and t.archivada_en is null and t.confirmada_en is null
    and t.vence_en <= v_ahora + interval '30 minutes' and public.es_estudiante_avisos()
  order by t.id
  on conflict (estudiante_id, tarea_id, tipo, vence_en_ref)
    where tipo in ('proxima', 'vencida') do nothing;
end;
$$;

create function public.marcar_avisos_leidos() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.es_estudiante_avisos() then raise exception 'no_autorizado'; end if;
  update public.avisos a set leido_en = statement_timestamp()
  where a.estudiante_id = auth.uid() and a.leido_en is null;
end;
$$;

-- La actualización de una tarea cambia sus campos antes de ajustar responsables.
-- Comparamos los conjuntos dentro del guardado para notificar el cambio solo a quienes se quedan.
alter function public.guardar_tarea(text, timestamptz, text, jsonb, uuid[], uuid)
  rename to guardar_tarea_sin_avisos;
revoke execute on function public.guardar_tarea_sin_avisos(text, timestamptz, text, jsonb, uuid[], uuid)
  from public, anon, authenticated;

create function public.guardar_tarea(
  titulo text, vence_en timestamptz, lugar text, pasos jsonb,
  responsables uuid[] default '{}', id uuid default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_antes public.tareas;
  v_despues public.tareas;
  v_previos uuid[] := '{}';
  v_id uuid;
  v_campos text;
begin
  if not public.es_admin() then raise exception 'no_autorizado'; end if;
  if $6 is not null then
    select t.* into v_antes from public.tareas t where t.id = $6 for update;
    select coalesce(array_agg(r.estudiante_id), '{}') into v_previos
    from public.responsables r where r.tarea_id = $6;
  end if;

  v_id := public.guardar_tarea_sin_avisos($1, $2, $3, $4, $5, $6);
  select t.* into v_despues from public.tareas t where t.id = v_id;

  insert into public.avisos (estudiante_id, tarea_id, tipo, actor_id, datos)
  select r.estudiante_id, v_id, 'asignada', auth.uid(), jsonb_build_object(
    'titulo', v_despues.titulo, 'lugar', v_despues.lugar, 'vence_en', v_despues.vence_en
  )
  from public.responsables r
  where r.tarea_id = v_id and v_despues.confirmada_en is null and not (r.estudiante_id = any(v_previos));

  insert into public.avisos (estudiante_id, tarea_id, tipo, actor_id, datos)
  select p.id, v_id, 'retirado', auth.uid(), jsonb_build_object('titulo', v_despues.titulo)
  from public.perfiles p
  where p.id = any(v_previos) and p.perfil = 'estudiante' and p.activo
    and not exists (select 1 from public.responsables r where r.tarea_id = v_id and r.estudiante_id = p.id);

  if $6 is not null and (v_antes.vence_en <> v_despues.vence_en or v_antes.lugar <> v_despues.lugar) then
    v_campos := case
      when v_antes.vence_en <> v_despues.vence_en and v_antes.lugar <> v_despues.lugar then 'ambos'
      when v_antes.vence_en <> v_despues.vence_en then 'hora' else 'lugar'
    end;
    insert into public.avisos (estudiante_id, tarea_id, tipo, actor_id, datos)
    select r.estudiante_id, v_id, 'cambio_hora_lugar', auth.uid(), jsonb_build_object(
      'titulo', v_despues.titulo, 'lugar', v_despues.lugar,
      'vence_en', v_despues.vence_en, 'campos', v_campos
    )
    from public.responsables r where r.tarea_id = v_id and r.estudiante_id = any(v_previos);
  end if;
  return v_id;
end;
$$;

create function public.avisar_transicion_tarea() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.archivada_en is null and new.archivada_en is not null then
    insert into public.avisos (estudiante_id, tarea_id, tipo, actor_id, datos)
    select r.estudiante_id, new.id, 'archivada', auth.uid(), jsonb_build_object('titulo', new.titulo)
    from public.responsables r join public.perfiles p on p.id = r.estudiante_id and p.activo
    where r.tarea_id = new.id;
  elsif old.confirmada_en is null and new.confirmada_en is not null then
    insert into public.avisos (estudiante_id, tarea_id, tipo, actor_id, datos, creado_en)
    select r.estudiante_id, new.id, 'completada_por_otro', new.confirmada_por,
      jsonb_build_object('titulo', new.titulo, 'actor_nombre', actor.nombre), new.confirmada_en
    from public.responsables r
    join public.perfiles p on p.id = r.estudiante_id and p.activo
    join public.perfiles actor on actor.id = new.confirmada_por
    where r.tarea_id = new.id and r.estudiante_id <> new.confirmada_por;
  end if;
  return new;
end;
$$;

create trigger avisar_transicion_tarea after update of archivada_en, confirmada_en on public.tareas
for each row execute function public.avisar_transicion_tarea();

revoke execute on function public.es_estudiante_avisos(), public.sincronizar_avisos(),
  public.marcar_avisos_leidos(), public.avisar_transicion_tarea(),
  public.guardar_tarea(text, timestamptz, text, jsonb, uuid[], uuid)
from public, anon, authenticated;
grant execute on function public.es_estudiante_avisos(), public.sincronizar_avisos(),
  public.marcar_avisos_leidos(), public.guardar_tarea(text, timestamptz, text, jsonb, uuid[], uuid)
to authenticated;

commit;
