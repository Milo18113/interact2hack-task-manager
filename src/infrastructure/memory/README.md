# infrastructure/memory

Adapters **en memoria** de los ports de `src/application/ports/`: `AuthService`, `UserRepository`, `TaskRepository` y `NoticeRepository`. Corren en el navegador sobre `localStorage`, sin Supabase. Sirven para construir y probar la UI antes de que el backend esté listo y como plan B del demo.

Se activan con `VITE_DATA_SOURCE=memory` (el valor por defecto). Con `VITE_DATA_SOURCE=supabase` la app usa los adapters de `infrastructure/supabase/` (los hace Juanda).

## Cuentas de demo

Todas usan la contraseña **`demo1234`**.

| Perfil | Nombre | Correo |
| --- | --- | --- |
| Administrador | Daniela Cruz | `daniela.cruz@ejemplo.edu` |
| Administrador | Marco Vega | `marco.vega@ejemplo.edu` |
| Estudiante | Ana Torres | `ana.torres@ejemplo.edu` |
| Estudiante | Luis Mena | `luis.mena@ejemplo.edu` |
| Estudiante | Sofía Ruiz | `sofia.ruiz@ejemplo.edu` |
| Estudiante | Mateo Andrade | `mateo.andrade@ejemplo.edu` |
| Estudiante | Valentina Cedeño | `valentina.cedeno@ejemplo.edu` |
| Estudiante **dado de baja** | Diego Salazar | `diego.salazar@ejemplo.edu` (no puede entrar; sirve para D-23 y R24.4) |

Las cuentas y la contraseña viven solo en `seed.ts`.

## Qué trae el seed

Las fechas son **relativas al momento de sembrar**, así que el demo muestra los cinco estados a cualquier hora.

- **Vencidas:** «Preparar la sala de mentorías del Reto 02» (Ana y Luis, 2 de 4 pasos) y «Imprimir las credenciales del staff» (Mateo).
- **En ejecución:** «Check-in de participantes» (Ana y Valentina, 3 de 5 pasos, **vence en 25 min**, así que lleva «Próxima: 25 min») y «Montar el audio del teatro» (Luis, Sofía y Mateo, con observaciones).
- **Pendientes:** «Armar el stand de patrocinadores» (a **45 min**: sin marca «Próxima»), «Preparar el desayuno del sábado» (mañana, **nueva** para Ana), «Charla inaugural» (en 3 días) y «Revisar el wifi del auditorio» (hoy).
- **No asignada:** «Rotular las mesas de los equipos».
- **Completadas:** «Repartir kits de bienvenida» (confirmó Sofía; Ana la comparte) y «Probar los proyectores» (confirmó Diego, dado de baja).
- **Archivada** (nadie debe verla): «Cotizar el catering del domingo».

Con Ana, la Señal de urgencia sale en «¡Sigamos!» (1 vencida · 1 en 25 min · 1 nueva) y la Campana en 3 no leídos.

## Volver a empezar

- **`?reset-demo`** en la URL (por ejemplo `http://localhost:5173/?reset-demo`): resiembra y cierra la sesión. Funciona también en el build de producción.
- `resetDemoData()` (exportada por `index.ts`) o `services.resetDemoData()`.
- **Automático:** pasadas 12 h el estado se vuelve a sembrar (`DEMO_TTL_MS` en `store.ts`), porque las fechas relativas del seed dejan de tener sentido.
- Si cambia la forma de los datos, se sube `STATE_VERSION` en `state.ts` y los navegadores con datos viejos resiembran solos.

## Reglas que respeta (como lo haría la base real)

| Regla | Dónde |
| --- | --- |
| R17.2, R18.1 · cada estudiante solo ve sus tareas no archivadas; archivar las saca de las listas | `MemoryTaskRepository` |
| R19.1 · `listForBoard` es solo del administrador | `MemoryTaskRepository` |
| R6.2, D-22 · una tarea sin pasos se rechaza con `sin_pasos` | `MemoryTaskRepository` |
| R7.1 · solo estudiantes activos pueden ser responsables | `MemoryTaskRepository` |
| R10 · el checklist es compartido y `saveProgress` solo toca los pasos que cambiaron | `MemoryTaskRepository` |
| R11 · `confirm` exige todos los pasos, registra quién y cuándo, y falla con `pasos_incompletos` / `ya_confirmada` | `MemoryTaskRepository` |
| R12.3 · un administrador o un ajeno no guardan ni confirman (`no_autorizado`) | `MemoryTaskRepository` |
| R14 · reagendar conserva el avance; una completada no cambia sus pasos | `MemoryTaskRepository` |
| R3.2, R4.3, R2.3 · solo un administrador crea estudiantes; correo único sin importar mayúsculas; no se edita a un administrador | `MemoryUserRepository` |
| R24 · dar de baja deshabilita la cuenta y lo retira de TODAS sus tareas; `confirmedBy` se conserva | `MemoryUserRepository` |
| R23.1 · aviso al asignar | `MemoryTaskRepository` |
| R23.2, R23.3 · avisos «próxima a vencer» y «vencida», idempotentes | `MemoryNoticeRepository.syncTimeNotices` |
| R25.1 a R25.4 · avisos de completada por otra persona, cambio de hora o lugar, retirado y archivada | `MemoryTaskRepository` |
| R26 · lista del más reciente al más antiguo; `markAllRead` | `MemoryNoticeRepository` |

Las decisiones de spec también están: agregar un responsable a una tarea completada no genera aviso, y cambiar solo el título no avisa.

## Recuperar contraseña

No sale ningún correo. `requestPasswordReset` guarda un enlace de recuperación (dura 1 h) y lo imprime en la consola del navegador: `[demo] Enlace de recuperación (simulado): …/restablecer?token=demo`. Con ese enlace, `updatePassword(nueva)` cambia la contraseña y deja la sesión iniciada, como Supabase. Si el correo no corresponde a un usuario activo, no genera enlace y tampoco da error, como Supabase: la pantalla responde igual en los dos casos para no revelar qué correos tienen cuenta (R5.2, DT-20).

## Cómo está hecho

- `DemoStore` no guarda estado en la instancia: cada lectura y cada escritura parten del JSON de `localStorage`. Así varias pestañas ven lo mismo y un error a la mitad de una operación no deja datos a medias.
- Los cuatro adapters comparten un solo `DemoStore`, así que la sesión de `auth` es la que ven los repositorios (como el JWT en Supabase).
- Los errores son `AppError` con los mismos códigos que las RPC reales (`src/application/errors.ts`).

## Pruebas

`npx vitest run src/infrastructure/memory`
