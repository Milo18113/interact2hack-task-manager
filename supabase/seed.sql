-- Cuentas ficticias para Supabase local. La contraseña de demo es Interact2Hack-demo.
do $$
declare
  v_admin uuid := '10000000-0000-4000-8000-000000000001';
  v_ana uuid := '10000000-0000-4000-8000-000000000003';
  v_luis uuid := '10000000-0000-4000-8000-000000000004';
  v_sofia uuid := '10000000-0000-4000-8000-000000000005';
  v_diego uuid := '10000000-0000-4000-8000-000000000006';
  v_inactivo uuid := '10000000-0000-4000-8000-000000000007';
  v_usuario record;
  v_demo record;
  v_tarea uuid;
  v_password text := extensions.crypt('Interact2Hack-demo', extensions.gen_salt('bf'));
begin
  for v_usuario in
    select * from (values
      (v_admin, 'Valeria Vega', 'admin@example.test', 'administrador'),
      ('10000000-0000-4000-8000-000000000002'::uuid, 'Mateo Díaz', 'mateo@example.test', 'administrador'),
      (v_ana, 'Ana Torres', 'ana@example.test', 'estudiante'),
      (v_luis, 'Luis Mena', 'luis@example.test', 'estudiante'),
      (v_sofia, 'Sofía Ruiz', 'sofia@example.test', 'estudiante'),
      (v_diego, 'Diego Paz', 'diego@example.test', 'estudiante'),
      (v_inactivo, 'Elena Ríos', 'elena@example.test', 'estudiante')
    ) as usuarios(id, nombre, correo, perfil)
  loop
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      confirmation_token, email_change, email_change_token_new, recovery_token,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at, banned_until
    ) values (
      '00000000-0000-0000-0000-000000000000', v_usuario.id, 'authenticated', 'authenticated',
      v_usuario.correo, v_password, now(), '', '', '', '',
      '{"provider":"email","providers":["email"]}', '{}', now(), now(),
      case when v_usuario.id = v_inactivo then now() + interval '100 years' end
    );
    insert into auth.identities (provider_id, user_id, identity_data, provider, created_at, updated_at)
    values (v_usuario.id::text, v_usuario.id,
      jsonb_build_object('sub', v_usuario.id, 'email', v_usuario.correo, 'email_verified', true),
      'email', now(), now());
    insert into public.perfiles (id, nombre, correo, telefono, perfil, activo)
    values (v_usuario.id, v_usuario.nombre, v_usuario.correo, '0000000000',
      v_usuario.perfil::public.perfil_usuario, v_usuario.id <> v_inactivo);
  end loop;

  for v_demo in
    select * from (values
      ('Check-in de participantes', 'Hall principal', interval '25 minutes', array[v_ana, v_luis], 0, false, false),
      ('Preparar sala de mentorías', 'Aula 204', interval '45 minutes', array[v_ana], 1, false, false),
      ('Repartir kits de bienvenida', 'Hall principal', interval '-15 minutes', array[v_luis], 1, false, false),
      ('Probar equipo de sonido', 'Auditorio', interval '2 hours', array[]::uuid[], 0, false, false),
      ('Verificar señalización', 'Entrada norte', interval '-1 hour', array[v_sofia], 2, true, false),
      ('Revisar acceso al auditorio', 'Auditorio', interval '3 hours', array[v_diego], 0, false, true)
    ) as demos(titulo, lugar, plazo, responsables, marcados, completada, archivada)
  loop
    insert into public.tareas (
      titulo, lugar, vence_en, creada_por, confirmada_por, confirmada_en, archivada_en
    ) values (
      v_demo.titulo, v_demo.lugar, now() + v_demo.plazo, v_admin,
      case when v_demo.completada then v_demo.responsables[1] end,
      case when v_demo.completada then now() - interval '30 minutes' end,
      case when v_demo.archivada then now() end
    ) returning id into v_tarea;

    insert into public.pasos (tarea_id, orden, texto, marcado, marcado_por, marcado_en)
    select v_tarea, orden, texto, orden <= v_demo.marcados,
      case when orden <= v_demo.marcados then v_demo.responsables[1] end,
      case when orden <= v_demo.marcados then now() - interval '35 minutes' end
    from (values (1, 'Verificar el material'), (2, 'Dejar listo el espacio')) as pasos(orden, texto);
    insert into public.responsables (tarea_id, estudiante_id)
    select v_tarea, estudiante from unnest(v_demo.responsables) as lista(estudiante);
  end loop;
end;
$$;
