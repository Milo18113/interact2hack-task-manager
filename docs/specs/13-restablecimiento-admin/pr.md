# spec/13-restablecimiento-admin → master · Restablecer contraseña del staff

## Qué hace

Un administrador puede asignar una contraseña nueva a un estudiante activo desde su pantalla de edición. La Edge Function verifica el rol y estado de las cuentas y actualiza la credencial mediante Auth. El flujo no envía correo (R5.4).

## Cómo probarlo

En modo memoria, inicia sesión como `daniela.cruz@ejemplo.edu` con `demo1234`. Desde Estudiantes, edita a Ana Torres, abre «Restablecer contraseña», valida que cancelar limpia los campos y guarda una contraseña nueva. Inicia una sesión nueva como Ana y comprueba que funciona con la nueva contraseña.

## Verificación

Pasaron 394 pruebas, lint, typecheck, build y D-01 a D-03.

[Resultados y capturas](../13-restablecimiento-admin.md#resultados) · [Revisión adversarial](revision-adversarial.md).

## Revisión humana

- [ ] Revisé el diff y las capturas.
- [ ] Desplegué `admin-usuarios` y probé cuentas activas e inactivas en Supabase alojado.
- [ ] Apruebo el merge a `master`.
