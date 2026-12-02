begin;

-- Solo las RPC de escritura llaman esta función, después de validar el acceso.
create function public.resultado_ejecucion_staff(id_tarea uuid) returns jsonb
language sql set search_path = '' as $$
  select jsonb_build_object(
    'tarea', to_jsonb(t) || jsonb_build_object(
      'pasos', (
        select coalesce(jsonb_agg(to_jsonb(p) order by p.orden), '[]'::jsonb)
        from public.pasos p where p.tarea_id = t.id
      ),
      'responsables', (
        select coalesce(jsonb_agg(jsonb_build_object(
          'estudiante', jsonb_build_object('id', p.id, 'nombre', p.nombre)
        )), '[]'::jsonb)
        from public.responsables r
        join public.perfiles p on p.id = r.estudiante_id
        where r.tarea_id = t.id
      )
    ),
    'confirmante', case when c.id is not null then jsonb_build_object(
      'tarea_id', t.id, 'confirmada_por', c.id, 'nombre', c.nombre
    ) end
  )
  from public.tareas t
  left join public.perfiles c on c.id = t.confirmada_por
  where t.id = $1;
$$;

create function public.guardar_avance_staff(
  tarea_id uuid, cambios jsonb, observaciones text
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_observaciones text;
begin
  if not public.es_responsable_para_ejecucion($1) then raise exception 'no_autorizado'; end if;

  -- null conserva la observación vigente; el bloqueo evita leer una versión anterior a otro guardado.
  select t.observaciones into v_observaciones from public.tareas t where t.id = $1 for update;
  perform public.guardar_avance($1, $2, coalesce($3, v_observaciones));
  return public.resultado_ejecucion_staff($1);
end;
$$;

create function public.confirmar_tarea_staff(tarea_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform public.confirmar_tarea($1);
  return public.resultado_ejecucion_staff($1);
end;
$$;

revoke execute on function public.resultado_ejecucion_staff(uuid),
  public.guardar_avance_staff(uuid, jsonb, text), public.confirmar_tarea_staff(uuid)
from public, anon, authenticated;
grant execute on function public.guardar_avance_staff(uuid, jsonb, text),
  public.confirmar_tarea_staff(uuid) to authenticated;

commit;
