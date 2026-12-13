# Revisión adversarial · Spec 09

| Hallazgo | Decisión |
| --- | --- |
| Una respuesta perdida podía dejar el catálogo local desactualizado incluso al reintentar. | Aceptado. Se vuelve a leer el catálogo después de un fallo de escritura. Hay una prueba de regresión. |
| Quitar un lugar dejaba el foco en un botón que desaparecía. | Aceptado. El foco pasa a «Nuevo lugar» y lo comprueba el test del diálogo. |
| El lápiz heredaba los 52 px del botón estándar. | Aceptado. Usa el alto táctil de 44 px definido para este control. |

La autorización y la independencia del lugar de la tarea pasaron en PostgreSQL local.
