# Revisión adversarial · Spec 11

| Hallazgo | Decisión |
| --- | --- |
| Esc podía cerrar el diálogo durante la RPC y ocultar un error. | Aceptado. Se cancela el cierre nativo mientras se guarda y una prueba cubre el error y reintento. |
| El texto del diálogo difería de la spec. El estado derivado omitía No asignada. | Aceptado. Se alineó el texto y se documentó y probó R9 sin responsables. |
| El historial usaba la fecha como clave y podía duplicarla. | Aceptado. Cada registro tiene su propio identificador. |
| Una prueba anterior intentaba editar el título de una tarea En ejecución. | Aceptado. La prueba usa una tarea Pendiente y la spec 11 prueba el bloqueo. |

La revisión estática comprobó la cadena de RPC con las migraciones 007 y 008. Falta la verificación contra Supabase.
