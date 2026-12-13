# Revisión adversarial · Spec 10

| Hallazgo | Decisión |
| --- | --- |
| Normalizar un lugar histórico durante una edición de descripción podía generar un aviso; normalizar pasos bloqueados podía rechazar la edición de una tarea completada. | Aceptado. Se preservan los valores de los campos que el administrador mantuvo intactos. Se agregó una prueba de regresión. |
| El test del adapter solo comprobaba lecturas sin descripción. | Aceptado. La prueba de lectura comprueba una descripción no vacía. |

Se verificó la convivencia de 007 y 008 en PostgreSQL local. Falta repetir el recorrido en
Supabase alojado.
