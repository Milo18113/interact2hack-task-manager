# spec/02-recuperacion-errores · Mensajes y enlaces de recuperación

## Qué cambia

- La contraseña repetida tiene un error específico en el campo.
- Un callback inválido muestra cómo pedir otro enlace. El guard de Supabase requiere una sesión de recuperación.
- El aviso de solicitud conserva el texto neutral ante el límite de correo y ofrece pasos si el enlace no llega.

## Cómo probarlo

Con un estudiante de prueba, pide una recuperación, abre el enlace, intenta guardar la contraseña actual y después una distinta. Abre un enlace vencido o reutilizado y comprueba «Pedir otro enlace». Cuando Supabase limite un envío, revisa que el aviso no confirme la entrega.

## Verificación

- 388 pruebas, lint, typecheck incluido en build, build y D-01 a D-03 pasaron.
- Chromium en memoria. Enlace vencido y aviso de solicitud a [1280](capturas/recuperacion-vencida-1280.png), [390](capturas/recuperacion-vencida-390.png) y [360](capturas/recuperacion-vencida-360.png) px. Las capturas muestran el aviso de enlace vencido.
- [Revisión adversarial](revision-adversarial.md).
- [ ] Recorrido con correo y sesiones reales en el despliegue de pruebas.

## Revisión humana

- [ ] Revisé el diff y las capturas.
- [ ] Probé la recuperación en el navegador.
- [ ] Apruebo el merge a master.
