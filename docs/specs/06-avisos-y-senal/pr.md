# spec/06-avisos-y-senal → master · Avisos en Supabase

## Qué hace

Conecta la Campana, el Panel y la Señal con un historial por estudiante en Supabase.
Las tareas conservan su historial de avisos después del retiro o archivo. Cubre R23 y R25–R27.

## Cómo probarlo

Aplica `007_avisos.sql` después de `006` y usa `VITE_DATA_SOURCE=supabase`. Con un administrador
y dos estudiantes, crea una tarea compartida, cambia hora y lugar, guarda avance y confirma desde
una cuenta de estudiante. Comprueba los avisos de la otra cuenta y que leerlos no afecta a la primera.
Prueba también retiro, archivo y una tarea a 30 minutos de vencer.

## Verificación

- Typecheck, lint, diseño, build y 336 tests aprobados.
- PostgreSQL local con roles de prueba para RLS, siete tipos de aviso, límites de plazo y reintentos.
- Chromium en modo memoria a 1280, 390 y 360 px. [Capturas](capturas/).
- Auth, PostgREST y concurrencia contra Supabase alojado pendientes.

## Revisión adversarial

Se aceptaron y corrigieron los cuatro hallazgos. [Informe](revision-adversarial.md).

## Revisión humana

- [ ] Revisé el diff y las capturas contra los wireframes
- [ ] Probé el recorrido en el navegador
- [ ] Verifiqué el flujo en el proyecto Supabase de pruebas
- [ ] Apruebo el merge a master
