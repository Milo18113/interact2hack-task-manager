# spec/08-guardar-y-confirmar → master · Una acción para guardar y confirmar

## Qué hace

El staff guarda el checklist y las observaciones con «Guardar cambios». Si guarda el checklist
completo, puede confirmar en el diálogo o elegir «Aún no» y confirmar después desde la misma barra.
Cubre R11.1, R11.2, R12.1 y R12.2.

## Cómo probarlo

En modo memoria, inicia sesión como `ana.torres@ejemplo.edu` con `demo1234`. Abre una tarea,
guarda un avance parcial y completa los pasos. Guarda, cierra con «Aún no» o Esc, y comprueba
que la barra ofrece «Confirmar ejecución». Cambia una observación y verifica que vuelve a «Guardar
cambios». Guarda, confirma y comprueba el aviso y el detalle en solo lectura.

## Verificación

Pasaron typecheck, lint, diseño, build y 335 tests. Chromium verificó Esc, retorno del foco y dimensiones a 1280, 390 y 360 px. [Capturas](capturas/).

## Revisión adversarial

Se corrigieron los cuatro hallazgos sobre ícono, reintento, foco y referencia visual.
[Informe de revisión](revision-adversarial.md)

## Revisión humana

- [ ] Revisé el diff y las capturas contra los wireframes
- [ ] Probé el recorrido en el navegador
- [ ] Apruebo el merge a master
