# spec/10-descripcion-de-tarea → master · Descripción de tarea

## Qué hace

El administrador escribe una descripción opcional de hasta 500 caracteres. El staff la ve antes
del checklist y conserva sus propias observaciones. Cubre R6.5, R12.3 y R13.

## Cómo probarlo

En modo memoria, usa `daniela.cruz@ejemplo.edu` o `ana.torres@ejemplo.edu`, ambas con
`demo1234`. Edita «Check-in de participantes» como administradora y revisa la descripción como
estudiante. Comprueba el contador y que un guardado de observaciones conserve la descripción.

## Verificación

- Typecheck, lint, build, diseño y 335 tests aprobados. Vite emitió el aviso de tamaño del bundle.
- PostgreSQL local con 007 y 008 para edición, seguridad, longitud, precisión del plazo y avisos.
- Chromium a 1280, 390 y 360 px. [Capturas](capturas/).
- Aplicar 008 y repetir el recorrido con el proyecto alojado antes de publicar.

## Revisión adversarial

Se corrigieron la normalización de campos históricos y la cobertura del adapter. [Informe](revision-adversarial.md).

## Revisión humana

- [ ] Revisé el diff y las capturas contra los wireframes
- [ ] Probé el recorrido en el navegador
- [ ] Apliqué 008 y verifiqué el entorno alojado
- [ ] Apruebo el merge a master
