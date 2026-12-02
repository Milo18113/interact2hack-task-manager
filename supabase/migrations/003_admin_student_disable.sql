begin;

grant select, insert, update on public.perfiles to service_role;

create function public.desactivar_estudiante_admin(actor_id uuid, estudiante_id uuid)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (
    select 1 from public.perfiles p
    where p.id = $1 and p.perfil = 'administrador' and p.activo
  ) then raise exception 'no_autorizado'; end if;

  update public.perfiles p set activo = false
  where p.id = $2 and p.perfil = 'estudiante';
  if not found then raise exception 'no_autorizado'; end if;

  delete from public.responsables r where r.estudiante_id = $2;
end;
$$;

revoke execute on function public.desactivar_estudiante_admin(uuid, uuid)
from public, anon, authenticated;
grant execute on function public.desactivar_estudiante_admin(uuid, uuid) to service_role;

commit;
