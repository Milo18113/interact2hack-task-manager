# Revisión adversarial · Spec 06

| Hallazgo | Decisión |
| --- | --- |
| El aviso de confirmación escribía la fecha en la columna reservada para vencimientos. | Aceptado. Guarda la hora en `creado_en`; la confirmación y su aviso pasaron en PostgreSQL. |
| Faltaban `actor_id` y el valor predeterminado de `datos`. | Aceptado. El esquema coincide con la spec 00 y los avisos por acciones guardan el actor. |
| Una sincronización podía comparar un plazo o una asignación mientras cambiaba. | Aceptado. La sincronización bloquea las tareas elegibles en orden y vuelve a comprobar el estado y la asignación antes de insertar. Las sesiones simultáneas en el proyecto alojado quedan por verificar. |
| El panel podía anunciar un historial vacío durante la carga o después de un fallo. | Aceptado. El panel distingue carga, error con reintento y vacío confirmado. |
