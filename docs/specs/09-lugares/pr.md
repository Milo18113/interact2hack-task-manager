# spec/09-lugares → master · Catálogo de lugares

## Qué hace

Permite elegir un lugar del catálogo o escribir uno para la tarea. El lápiz abre la edición del
catálogo. Quitar una opción conserva el lugar de las tareas ya guardadas. Cubre R6.1, R6.2 y R6.5.

## Cómo probarlo

En modo memoria, entra como `daniela.cruz@ejemplo.edu` con `demo1234`. Abre «Crear tarea»,
filtra el catálogo con «tea», elige con flechas y Enter, y abre el lápiz. Agrega «Coliseo»,
intenta agregar «salón azul» y vuelve con Esc. Crea una tarea con «Auditorio Norte» y verifica
que el nombre quede en la tarea sin añadirse al catálogo.

## Verificación

- Typecheck, lint, build, diseño y 334 tests aprobados.
- Chromium a 1280, 390 y 360 px. [Capturas](capturas/).
- PostgreSQL local con las migraciones 000–009. Roles, duplicados, catálogo inicial y lugar independiente.
- Aplicación de 009 y prueba end-to-end en Supabase alojado pendientes.

## Revisión adversarial

Se corrigieron los tres hallazgos. [Informe](revision-adversarial.md).

## Revisión humana

- [ ] Revisé el diff y las capturas contra los wireframes
- [ ] Probé el recorrido en el navegador
- [ ] Apliqué 009 y verifiqué el entorno alojado
- [ ] Apruebo el merge a master
