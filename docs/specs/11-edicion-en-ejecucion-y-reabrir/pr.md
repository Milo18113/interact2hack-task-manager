# spec/11-edicion-en-ejecucion-y-reabrir → master · Reasignar en ejecución y reabrir tareas

## Qué hace

El administrador puede modificar vencimiento, lugar y responsables en ejecución, con título y pasos bloqueados (R14.6). Puede reabrir una tarea completada conservando el checklist, registrando ambas autorías y fechas y avisando al staff (R14.5).

## Cómo probarlo

1. En modo memoria, inicia sesión como `daniela.cruz@ejemplo.edu` con `demo1234`.
2. Edita «Check-in de participantes». Cambia el lugar y los responsables. Comprueba que se conserva el avance y que título y pasos están en solo lectura.
3. Abre «Repartir kits de bienvenida», pulsa «Reabrir» y confirma. Comprueba que aparece el historial y los pasos siguen marcados.
4. Entra como `sofia.ruiz@ejemplo.edu` con la misma contraseña y abre la Campana. Comprueba el aviso y que la tarea vuelve a aparecer fuera de Completadas.

## Verificación

Typecheck, lint, 343 pruebas, D-01 a D-03 y build pasaron. [Resultados y capturas](../11-edicion-en-ejecucion-y-reabrir.md#resultados).

El PR incluye el commit de la spec 06 por dependencia. Para verificar contra Supabase, aplica `010_reabrir_y_bloqueo.sql` después de `007_avisos.sql`. Queda por validar el rechazo de edición directa y la restricción de reapertura con una sesión de estudiante.

## Revisión adversarial

[Hallazgos y decisiones](revision-adversarial.md).

## Revisión humana

- [ ] Revisé el diff y las capturas contra los wireframes.
- [ ] Probé el recorrido en el navegador y las RPC en Supabase.
- [ ] Apruebo el merge a master.
