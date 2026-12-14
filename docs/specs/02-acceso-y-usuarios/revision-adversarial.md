# Revisión adversarial · Errores de recuperación

| Hallazgo | Decisión |
| --- | --- |
| Una sesión normal podía abrir el formulario mediante un marcador de recuperación inválido. | Aceptado. Supabase debe emitir `PASSWORD_RECOVERY` para la sesión vigente y el adapter vuelve a verificarla al enviar. |
| El callback podía terminar antes de que React instalara el listener. | Aceptado. El seguimiento de recuperación se registra al componer los servicios de Supabase. |
| Un enlace vencido puede regresar al inicio del sitio. | Aceptado. El callback de expiración también muestra el aviso cuando llega a `/`. |

La verificación alojada debe incluir un enlace nuevo real y un enlace vencido o reutilizado.
