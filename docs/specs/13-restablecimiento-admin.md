# Spec 13 · Restablecimiento de contraseña por un administrador

**Épica:** E1 · **Estado:** En PR · verificación alojada pendiente

## Historia

Como administrador, quiero asignar una contraseña nueva a un estudiante activo para ayudarle a recuperar acceso cuando el correo de recuperación no llega.

## Reglas

- R2.3, R3.3 y R5.4 en el [PRD](../prd/PRD.md). R3.3 establece el precedente de asignar una contraseña inicial.
- **RP-13.1:** solo un administrador activo puede restablecer la contraseña de un estudiante activo. La Edge Function comprueba ambas condiciones.
- **RP-13.2:** el administrador introduce y confirma una contraseña de al menos ocho caracteres. La Edge Function actualiza la credencial mediante Supabase Auth sin enviar correo. El administrador entrega la contraseña al estudiante por un canal privado.
- **RP-13.3:** el estudiante puede cambiar voluntariamente la contraseña desde «Mi cuenta».

## Pantallas

En `/estudiantes/:id/editar`, añadir la acción «Restablecer contraseña» con un diálogo de confirmación y dos campos enmascarados. Ver el [wireframe](13-restablecimiento-admin/wireframes/dialogo.md).

## Criterios DADO / CUANDO / ENTONCES

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-13-01 | un administrador activo edita un estudiante activo | guarda una contraseña válida repetida correctamente | el estudiante puede iniciar una sesión nueva con la nueva contraseña y la anterior deja de ser aceptada en nuevos inicios de sesión. |
| AC-13-02 | el diálogo está abierto | el administrador cancela o las contraseñas son inválidas | se conserva la contraseña vigente. |
| AC-13-03 | una sesión de estudiante, un administrador inactivo o un destino inactivo o administrador | se solicita el restablecimiento directamente a la Edge Function | se rechaza la operación y se conserva la contraseña vigente. |
| AC-13-04 | Supabase Auth responde con error | el administrador envía el diálogo | se muestra el error y se permite corregir o reintentar sin mostrar la contraseña en respuestas ni registros. |
| AC-13-05 | el correo de recuperación está limitado | un administrador restablece la contraseña desde Estudiantes | el flujo cambia la credencial sin llamar al endpoint de envío de recuperación. |

## Tabla de archivos

| Archivo o área | Cambio |
| --- | --- |
| `src/application/ports/UserRepository.ts` | Operación de restablecimiento para estudiantes. |
| `src/infrastructure/memory/` y `src/infrastructure/supabase/` | Implementar la operación y verificar los adapters. |
| `supabase/functions/admin-usuarios/` | Acción autorizada de restablecimiento sin correo. |
| `src/ui/pages/students/` y `src/ui/components/students/` | Acción y diálogo de restablecimiento. |
| `docs/specs/01-pantallas-y-textos.md` y PRD | Incorporar los textos y reglas aprobados. |

## Resultados

- AC-13-01 y 02: pruebas de edición en memoria cubren el inicio de sesión con la nueva contraseña, el rechazo de la anterior, la validación y la cancelación.
- AC-13-03 a 05: pruebas de la Edge Function cubren los rechazos, las respuestas sin credenciales y la acción directa de Auth. La verificación alojada sigue pendiente.
- Chromium en memoria a [1280](13-restablecimiento-admin/capturas/dialogo-1280.png), [390](13-restablecimiento-admin/capturas/dialogo-390.png) y [360](13-restablecimiento-admin/capturas/dialogo-360.png) px. Se compararon título, campos y orden de controles con el wireframe y se comprobó el envío sin desplazamiento horizontal.

## Pendiente

- Desplegar la versión actualizada de `admin-usuarios` y probar con un estudiante activo en Supabase alojado.
- La consulta de perfil activo y la escritura de Auth son operaciones separadas. Si una baja y un restablecimiento coinciden, la baja sigue impidiendo el acceso aunque ambas escrituras lleguen a aplicarse.
