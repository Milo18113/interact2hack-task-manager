# Revisión adversarial · Spec 13

| Hallazgo | Decisión |
| --- | --- |
| El texto de cancelación estaba duplicado en el componente. | Aceptado. Se reutiliza el texto del formulario de estudiantes. |
| Faltaba cubrir la cancelación y la limpieza de campos al reabrir. | Aceptado. La prueba de interfaz incluye ambos campos. |
| La consulta del perfil y el cambio de contraseña son llamadas separadas. | Pendiente documentado. Una baja concurrente conserva su bloqueo de cuenta. Sería necesario un guard de base transaccional para impedir también la escritura de contraseña en esa concurrencia. |
