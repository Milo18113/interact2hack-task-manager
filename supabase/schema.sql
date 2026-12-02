create schema if not exists extensions;
create extension if not exists citext with schema extensions;
create extension if not exists pgcrypto with schema extensions;

create type public.perfil_usuario as enum ('administrador', 'estudiante');

create table public.perfiles (
  id uuid primary key references auth.users(id),
  nombre text not null,
  correo extensions.citext not null unique,
  telefono text not null,
  perfil public.perfil_usuario not null,
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

create table public.tareas (
  id uuid primary key default gen_random_uuid(),
  titulo text not null check (length(trim(titulo)) > 0),
  vence_en timestamptz not null,
  lugar text not null check (length(trim(lugar)) > 0),
  observaciones text not null default '',
  confirmada_por uuid references public.perfiles(id),
  confirmada_en timestamptz,
  archivada_en timestamptz,
  creada_por uuid not null references public.perfiles(id),
  creada_en timestamptz not null default now(),
  actualizada_en timestamptz not null default now(),
  check ((confirmada_por is null) = (confirmada_en is null))
);

create table public.pasos (
  id uuid primary key default gen_random_uuid(),
  tarea_id uuid not null references public.tareas(id) on delete cascade,
  orden smallint not null check (orden > 0),
  texto text not null check (length(trim(texto)) > 0),
  marcado boolean not null default false,
  marcado_por uuid references public.perfiles(id),
  marcado_en timestamptz,
  unique (tarea_id, orden) deferrable initially deferred
);

create table public.responsables (
  tarea_id uuid references public.tareas(id) on delete cascade,
  estudiante_id uuid references public.perfiles(id),
  asignado_en timestamptz not null default now(),
  primary key (tarea_id, estudiante_id)
);

create index responsables_estudiante_idx on public.responsables (estudiante_id, tarea_id);

create function public.actualizar_fecha_tarea() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.actualizada_en := now();
  return new;
end;
$$;

create trigger actualizar_fecha_tarea before update on public.tareas
for each row execute function public.actualizar_fecha_tarea();

create function public.validar_responsable() returns trigger
language plpgsql set search_path = '' as $$
begin
  perform 1 from public.perfiles
  where id = new.estudiante_id and perfil = 'estudiante' and activo
  for share;
  if not found then raise exception 'no_autorizado'; end if;
  return new;
end;
$$;

create trigger validar_responsable before insert or update on public.responsables
for each row execute function public.validar_responsable();

create function public.es_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.perfiles where id = auth.uid() and perfil = 'administrador' and activo
  );
$$;

create function public.es_responsable(tarea_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.responsables r
    join public.perfiles p on p.id = r.estudiante_id
    join public.tareas t on t.id = r.tarea_id
    where r.tarea_id = $1 and p.id = auth.uid()
      and p.perfil = 'estudiante' and p.activo and t.archivada_en is null
  );
$$;

create function public.es_companero(estudiante_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.responsables r
    where r.estudiante_id = $1 and public.es_responsable(r.tarea_id)
  );
$$;

alter table public.perfiles enable row level security;
alter table public.tareas enable row level security;
alter table public.pasos enable row level security;
alter table public.responsables enable row level security;

revoke all on public.perfiles, public.tareas, public.pasos, public.responsables
from public, anon, authenticated;
grant select on public.perfiles, public.tareas, public.pasos, public.responsables to authenticated;

create policy leer_perfiles on public.perfiles for select to authenticated
using (id = auth.uid() or public.es_admin() or public.es_companero(id));
create policy leer_tareas on public.tareas for select to authenticated
using (archivada_en is null and (public.es_admin() or public.es_responsable(id)));
create policy leer_pasos on public.pasos for select to authenticated
using (exists (select 1 from public.tareas t where t.id = tarea_id));
create policy leer_responsables on public.responsables for select to authenticated
using (public.es_admin() or public.es_responsable(tarea_id));

revoke execute on function public.es_admin(), public.es_responsable(uuid),
  public.es_companero(uuid), public.actualizar_fecha_tarea(), public.validar_responsable()
from public, anon, authenticated;
grant execute on function public.es_admin(), public.es_responsable(uuid),
  public.es_companero(uuid) to authenticated;
