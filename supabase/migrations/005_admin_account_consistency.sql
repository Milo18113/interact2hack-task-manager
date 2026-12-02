begin;

create table public.solicitudes_estudiante_admin (
  id uuid primary key,
  actor_id uuid not null references public.perfiles(id),
  estudiante_id uuid references public.perfiles(id),
  accion text not null check (accion in ('crear', 'editar')),
  nombre text not null,
  correo extensions.citext not null,
  telefono text not null,
  aplicada boolean not null default false
);
alter table public.solicitudes_estudiante_admin enable row level security;
revoke all on public.solicitudes_estudiante_admin from public, anon, authenticated;

create function public.preparar_estudiante_admin(
  solicitud_id uuid, actor_id uuid, estudiante_id uuid, accion text,
  nombre text, correo text, telefono text
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_solicitud public.solicitudes_estudiante_admin;
begin
  if not exists (select 1 from public.perfiles p where p.id = $2 and p.perfil = 'administrador' and p.activo)
  then raise exception 'no_autorizado'; end if;

  insert into public.solicitudes_estudiante_admin (id, actor_id, estudiante_id, accion, nombre, correo, telefono)
  values ($1, $2, $3, $4, $5, $6, $7)
  on conflict on constraint solicitudes_estudiante_admin_pkey do nothing;

  select s.* into v_solicitud from public.solicitudes_estudiante_admin s where s.id = $1;
  if v_solicitud.actor_id is distinct from $2
    or v_solicitud.accion is distinct from $4
    or ($4 = 'editar' and v_solicitud.estudiante_id is distinct from $3)
    or v_solicitud.nombre is distinct from $5 or v_solicitud.correo::text is distinct from $6
    or v_solicitud.telefono is distinct from $7
  then raise exception 'datos_invalidos'; end if;

  if v_solicitud.aplicada then return v_solicitud.estudiante_id; end if;
  return null;
end;
$$;

create function public.aplicar_solicitud_estudiante_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_marca text := new.raw_app_meta_data->>'solicitud_estudiante_admin';
  v_solicitud public.solicitudes_estudiante_admin;
begin
  if v_marca is null then return new; end if;
  if tg_op = 'UPDATE' then
    if v_marca is not distinct from old.raw_app_meta_data->>'solicitud_estudiante_admin'
    then return new; end if;
  end if;

  select s.* into v_solicitud from public.solicitudes_estudiante_admin s
  where s.id = v_marca::uuid for update;
  if not found or v_solicitud.aplicada
    or not exists (select 1 from public.perfiles p where p.id = v_solicitud.actor_id and p.perfil = 'administrador' and p.activo)
    or v_solicitud.correo::text is distinct from lower(new.email)
  then raise exception 'no_autorizado'; end if;

  -- Auth y el perfil se escriben en la misma transacción, bajo el bloqueo de la fila de Auth.
  -- Auth puede aplicar app_metadata después del INSERT, en esa misma transacción.
  if v_solicitud.accion = 'crear' and v_solicitud.estudiante_id is null then
    insert into public.perfiles (id, nombre, correo, telefono, perfil)
    values (new.id, v_solicitud.nombre, v_solicitud.correo, v_solicitud.telefono, 'estudiante');
  elsif tg_op = 'UPDATE' and v_solicitud.accion = 'editar' and v_solicitud.estudiante_id = new.id then
    update public.perfiles p set nombre = v_solicitud.nombre, correo = v_solicitud.correo, telefono = v_solicitud.telefono
    where p.id = new.id and p.perfil = 'estudiante' and p.activo;
    if not found then raise exception 'no_autorizado'; end if;
  else
    raise exception 'no_autorizado';
  end if;

  update public.solicitudes_estudiante_admin s set aplicada = true, estudiante_id = new.id
  where s.id = v_solicitud.id;
  return new;
end;
$$;

create trigger aplicar_solicitud_estudiante_admin after insert or update of raw_app_meta_data on auth.users
for each row execute function public.aplicar_solicitud_estudiante_admin();

revoke execute on function public.aplicar_solicitud_estudiante_admin(),
  public.preparar_estudiante_admin(uuid, uuid, uuid, text, text, text, text)
from public, anon, authenticated;
grant execute on function public.preparar_estudiante_admin(uuid, uuid, uuid, text, text, text, text) to service_role;

commit;
