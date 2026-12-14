# Spec 02 · Acceso y usuarios

**Épica:** E1 · **Prioridad:** Must · **Estado:** Hecha (adapter en memoria) · Back en Supabase escrito, falta verificar en remoto
**Versión:** 1.1 · **Fecha:** 2 de diciembre de 2026 (la 1.0 del 30 nov era `E1-acceso-y-usuarios.md`)
**Pantallas y textos:** spec 01 §3 y §5.4–5.5 · **Datos:** spec 00 §3.1 (`perfiles`), §6 (Edge Function), §7 (Auth)
**Backlog:** [E1 · Acceso y usuarios](../backlog/E1-acceso-y-usuarios.md)

**Alcance.** Inicio y cierre de sesión con correo y contraseña, sin registro. Redirección y guards por perfil. Cambio y recuperación de contraseña. Gestión de estudiantes por los administradores: crear, editar y dar de baja. Los administradores vienen creados por el seed.
**Fuera:** gestión de administradores desde la app (R2.3), restaurar estudiantes dados de baja, editar los datos propios (R4.4).

## Historias

- **H-E1-1.** Como estudiante, quiero entrar con mi correo y mi contraseña, para ver mis tareas desde el celular.
- **H-E1-2.** Como administrador, quiero crear a los estudiantes del staff con una contraseña inicial, para que puedan entrar sin registrarse.
- **H-E1-3.** Como administrador, quiero corregir los datos de un estudiante y darlo de baja, para que la lista de responsables sea la real.
- **H-E1-4.** Como usuario, quiero cambiar mi contraseña o recuperarla por correo, para no depender de un administrador si la olvido.

## Reglas del PRD que cubre

[PRD §6](../prd/PRD.md#6-reglas-de-negocio): R1.1, R1.2, R2.1–R2.3, R3.1–R3.3, R4.1–R4.4, R5.1, R5.2, R24.1–R24.4. Supuestos: S-01, S-16, S-17, S-19.

## Pantallas

Wireframes en [`02-acceso-y-usuarios/wireframes/`](02-acceso-y-usuarios/wireframes/) · capturas en [`02-acceso-y-usuarios/capturas/`](02-acceso-y-usuarios/capturas/).

| Pantalla | Ruta | Perfil | Qué hace |
| --- | --- | --- | --- |
| Ingresar | `/ingresar` | Sin sesión | Correo y contraseña; error neutro; enlace a recuperar. |
| Recuperar contraseña | `/recuperar` | Sin sesión | Pide el correo y envía el enlace (R5.2). |
| Restablecer contraseña | `/restablecer` | Con enlace | Nueva contraseña repetida; entra con ella. |
| Mi cuenta | `/cuenta` | Ambos | Datos propios en solo lectura (R4.4), cambiar contraseña (R5.1) y, hasta 1024 px, «Salir» (spec 07). |
| Estudiantes | `/estudiantes` | Admin | Lista con Fila de estudiante, «Crear estudiante», editar y dar de baja. |
| Crear / editar estudiante | `/estudiantes/nuevo`, `/estudiantes/:id/editar` | Admin | Formulario con contraseña inicial al crear (R3.3). |
| Diálogo «Dar de baja» | sobre `/estudiantes` | Admin | Explica las consecuencias (R24) antes de confirmar. |

## Criterios DADO / CUANDO / ENTONCES

| Id | DADO | CUANDO | ENTONCES | Reglas |
| --- | --- | --- | --- | --- |
| AC-E1-01 | un estudiante activo con correo y contraseña válidos | ingresa en `/ingresar` | entra y llega a `/mis-tareas`. | R4.2, R1.1 |
| AC-E1-02 | un administrador creado por el seed | ingresa | llega a `/tablero`. | R2.2, R4.2 |
| AC-E1-03 | un correo existente con contraseña incorrecta | intenta ingresar | ve «El correo o la contraseña no coinciden.» y sigue en `/ingresar`; el mismo texto aparece con un correo que no existe. | R4.2 |
| AC-E1-04 | la pantalla `/ingresar` | se busca una opción de registro | no existe ninguna ruta ni botón de registro, y el registro público está deshabilitado en Supabase Auth (un `signUp` directo con la anon key falla). | R3.1 |
| AC-E1-05 | un estudiante con sesión | abre `/tablero`, `/estudiantes` o `/tareas/nueva` | es redirigido a `/mis-tareas`. | R1.2, R19.1 |
| AC-E1-06 | un administrador con sesión | abre `/mis-tareas` | es redirigido a `/tablero`; nunca ve la Campana. | R1.2, R23.5 |
| AC-E1-07 | un administrador en «Crear estudiante» | guarda nombre, correo, teléfono y contraseña inicial de 8+ caracteres | el estudiante aparece en `/estudiantes` y puede ingresar con esa contraseña. | R3.2, R3.3, R4.1 |
| AC-E1-08 | un administrador creando o editando un estudiante | deja vacío nombre, correo, teléfono o (al crear) contraseña | ve el error bajo el campo vacío y no se guarda. | R4.1, R3.3 |
| AC-E1-09 | un usuario con el correo `ana.torres@ejemplo.edu` | un administrador crea otro estudiante con `ANA.TORRES@ejemplo.edu` | ve «Ya hay un usuario con este correo.» y no se crea (comparación sin mayúsculas). | R4.3 |
| AC-E1-10 | un estudiante existente | el administrador edita su nombre, correo y teléfono | los datos cambian en la lista; si cambió el correo, el estudiante ingresa con el nuevo. | R4.4 |
| AC-E1-11 | un estudiante en `/cuenta` | busca editar su nombre, correo o teléfono | solo los ve como texto, con la nota para pedírselo a un administrador. | R4.4 |
| AC-E1-12 | la lista de `/estudiantes` y la Edge Function | se intenta editar o dar de baja a un administrador (por UI o llamando a la función con su `id`) | la lista no muestra administradores y la función responde `no_autorizado`. | R2.3 |
| AC-E1-13 | un estudiante llama a la Edge Function `admin-usuarios` con su propio JWT | intenta `crear` | responde `no_autorizado` y no se crea nada. | R3.2 |
| AC-E1-14 | un usuario con sesión en `/cuenta` | escribe su contraseña actual correcta y una nueva de 8+ caracteres repetida igual | ve «Cambiaste tu contraseña.» y la próxima vez entra con la nueva. | R5.1 |
| AC-E1-15 | un usuario en `/cuenta` | escribe mal su contraseña actual | ve «Tu contraseña actual no coincide.» y la contraseña no cambia. | R5.1 |
| AC-E1-16 | un usuario en `/recuperar` | pide el enlace con su correo | ve «Solicitud recibida» y, si llega el correo, puede abrir el enlace a `/restablecer`, guardar una contraseña nueva y entrar con ella. | R5.2 |
| AC-E1-17 | `/recuperar` con un correo que no existe, de una cuenta deshabilitada o ante un límite de envío | pide el enlace | ve el mismo aviso neutral de la spec 01 §3.2. El aviso ofrece pasos para revisar el correo y volver a intentar sin confirmar el envío ni revelar cuentas (DT-20). | R5.2, R5.3 |
| AC-E1-18 | un estudiante responsable de 3 tareas (una completada que él confirmó, una en ejecución compartida con Luis Mena, una pendiente solo suya) | el administrador lo da de baja y confirma el diálogo | su cuenta queda deshabilitada; deja de aparecer en `/estudiantes` y en el Selector de responsables; la compartida queda solo con Luis Mena; la pendiente queda **No asignada**; la completada sigue Completada y muestra «Confirmó {nombre} (cuenta deshabilitada)…». | R24.1–R24.4, R9, D-23 |
| AC-E1-19 | un estudiante dado de baja | intenta ingresar | ve «Tu cuenta está deshabilitada. Habla con un administrador del staff.» y no entra. | R24.1 |
| AC-E1-20 | un estudiante con sesión abierta en su celular | un administrador lo da de baja | en su siguiente acción contra la base (guardar, recargar) la RLS le niega los datos y la app cierra la sesión con el texto de cuenta deshabilitada. | R24.1 |
| AC-E1-21 | el diálogo «Dar de baja» de un estudiante con 3 tareas no archivadas | se abre | dice «Perderá el acceso y se retirará de sus 3 tareas. Se conserva quién confirmó cada una.» | R24.2, R24.4 |

### Casos borde

- Un estudiante dado de baja que era el único responsable de una tarea **vencida**: la tarea sigue Vencida (R9: Vencida va antes que No asignada).
- Un estudiante dado de baja retirado de una tarea **archivada**: se borra su fila en `responsables` aunque nadie vea la tarea (R24.2).
- Dar de baja no genera aviso `retirado`: el estudiante ya no puede entrar a leerlo.
- Cambiar el correo de un estudiante a uno que ya existe → `correo_repetido` (R4.3).

## Tabla de archivos

| Archivo | Capa | Qué hace |
| --- | --- | --- |
| `src/domain/user/User.ts` | domain | Perfil, rol y estado activo del usuario (R1, R24.1). |
| `src/application/ports/AuthService.ts`, `UserRepository.ts` | application | Contrato de sesión, contraseña y gestión de estudiantes. |
| `src/application/use-cases/session.ts` | application | Resuelve la sesión y el perfil activo al arrancar. |
| `src/app/AuthProvider.tsx`, `authContext.ts`, `homePath.ts` | app | Contexto `useAuth` y destino por perfil tras ingresar. |
| `src/app/guards/*` | app | `RequireAuth`, `RequireRole`, `RedirectIfSignedIn`, `HomeRedirect` (R1.2, R19.1). |
| `src/infrastructure/memory/MemoryAuthService.ts`, `MemoryUserRepository.ts`, `access.ts`, `seed.ts` | infrastructure | Adapter de demo: credenciales, correo único, baja con retiro de tareas. |
| `src/infrastructure/supabase/SupabaseAuthService.ts`, `SupabaseUserRepository.ts`, `postgrestError.ts` | infrastructure (Juanda) | Adapter real contra Supabase Auth y `perfiles`. |
| `src/lib/supabase.ts`, `src/services/authService.ts`, `src/services/profileService.ts` | infrastructure (Juanda) | Cliente de Supabase y helpers de sesión que usan los adapters. |
| `supabase/schema.sql` (`perfiles`, RLS) | base (Juanda) | Tabla de perfiles con correo `citext` único y políticas de lectura. |
| `supabase/migrations/003_admin_student_disable.sql`, `005_admin_account_consistency.sql`, `006_password_recovery_profile.sql` | base (Juanda) | Baja transaccional, alta y edición consistentes con Auth, correo habilitado para recuperar. |
| `supabase/functions/admin-usuarios/handler.ts`, `index.ts` | Edge Function (Juanda) | `crear`, `editar` y `dar_de_baja` con la service key, solo para administradores activos. |
| `src/ui/pages/auth/LoginPage.tsx`, `RecoverPasswordPage.tsx`, `ResetPasswordPage.tsx` | ui | Pantallas sin sesión. |
| `src/ui/pages/account/AccountPage.tsx` (+ `.css`) | ui | Mi cuenta, cambio de contraseña y «Salir» en celular. |
| `src/ui/pages/students/StudentsPage.tsx`, `StudentFormPage.tsx` | ui | Lista y formulario de estudiantes. |
| `src/ui/components/students/StudentRow.tsx`, `StudentForm.tsx`, `DisableStudentDialog.tsx` | ui | Fila de estudiante (DESIGN §7.14), formulario y diálogo de baja. |
| `src/ui/components/forms/FormStack.tsx`, `focusField.ts` | ui | Pila de campos y foco al primer error. |
| `src/ui/hooks/students/useStudentList.ts`, `countTasksByStudent.ts`, `src/ui/hooks/auth/useRecoveryLink.ts` | ui | Carga de la lista, conteo para el diálogo de baja, lectura del enlace de recuperación. |
| `src/ui/validation/credentials.ts` | ui | Validación de correo y contraseña. |
| `src/ui/copy/auth.ts`, `students.ts` | ui | Textos (spec 01 §3, §5.4–5.5). |
| `src/ui/pages/e1.test.tsx`, `src/app/app.test.tsx`, `src/ui/validation/credentials.test.ts`, `src/ui/hooks/students/countTasksByStudent.test.ts`, `src/infrastructure/supabase/adminUsersHandler.test.ts`, `src/infrastructure/memory/memory.test.ts` | tests | Flujos E1, guards, validación, handler de la Edge Function y reglas del adapter. |
| `src/ui/pages/LoginPage.tsx`, `src/ui/authRoutes.ts` (+ test), `src/ui/pages/AuthRouteError.tsx`, `src/ui/copy/login.ts` | ui (Juanda, versión anterior) | Primera versión del login con loaders de React Router. **No la usa `routes.tsx`**; ver Pendientes. |

## Verificación

1. `npx vitest run src/ui/pages/e1.test.tsx src/app/app.test.tsx src/ui/validation src/ui/hooks/students src/infrastructure/supabase/adminUsersHandler.test.ts`.
2. `npm run check:design` (D-01 a D-03).
3. Recorrido manual con el adapter en memoria (`VITE_DATA_SOURCE=memory`, contraseña `demo1234`): ingresar como `daniela.cruz@ejemplo.edu` → `/tablero`; como `ana.torres@ejemplo.edu` → `/mis-tareas`; con `diego.salazar@ejemplo.edu` (dado de baja) → mensaje de cuenta deshabilitada; crear un estudiante con correo repetido en mayúsculas; dar de baja a un estudiante con tareas y revisar el tablero.
4. Con Supabase (`VITE_DATA_SOURCE=supabase`): migraciones hasta `006` aplicadas y `admin-usuarios` desplegada (ver `supabase/README.md`); repetir el recorrido con las cuentas de `supabase/seed.sql`.
5. A 1280, 390 y 360 px: D-09 (sin scroll horizontal), D-10 (foco), D-11 (44 px).

## Resultados

**Tests (2 dic, todos en verde):** `e1.test.tsx` 25 · `app.test.tsx` 9 (guards y marco) · `credentials.test.ts` 3 · `countTasksByStudent.test.ts` 2 · `adminUsersHandler.test.ts` 9 · `authRoutes.test.ts` 4 → **52**, más las reglas de acceso y baja dentro de `memory.test.ts` (32 en total, compartido con otras specs).

| Criterios | Evidencia automatizada | Pendiente en Supabase |
| --- | --- | --- |
| AC-E1-01–03, 05–11, 14–19, 21 | Pantallas reales con el adapter en memoria (`e1.test.tsx`) y guards (`app.test.tsx`). | Repetir con cuentas reales de `seed.sql`. |
| AC-E1-04, 12, 13, 20 | Handler de la Edge Function probado con respuestas simuladas: autorización, validación, recuperación de respuestas perdidas y baja antes del bloqueo en Auth. | Desplegar `admin-usuarios` después de `005`. Probar alta, edición concurrente, correo repetido, rechazo de operaciones sobre administradores y baja con sesión abierta. Comprobar que el registro público esté apagado en Auth. |
| AC-E1-18 | Retiro de asignaciones y conservación de la confirmación en `memory.test.ts`. | Comprobar el retiro en tareas archivadas y la confirmación conservada en la base. |

**Diseño:** D-01 a D-03 pasan con `npm run check:design`. D-09 (0 px de scroll a 360, 390 y 1280) se midió con Chrome headless en las capturas de trabajo del 1 dic; falta guardarlas en el repo.

**Capturas** (las llena el agente de wireframes y capturas):

| Pantalla | Ancho | Wireframe | Captura | ¿Coincide? |
| --- | --- | --- | --- | --- |
| Ingresar | 390 | [wireframe](02-acceso-y-usuarios/wireframes/ingresar-390.png) | [captura](02-acceso-y-usuarios/capturas/ingresar-390.png) | Parcial: el enlace dice «Olvidé mi contraseña» (wireframe: «¿Olvidaste tu contraseña?») y la captura agrega la nota «No hay registro…». |
| Ingresar | 1280 | [wireframe](02-acceso-y-usuarios/wireframes/ingresar-1280.png) | [captura](02-acceso-y-usuarios/capturas/ingresar-1280.png) | Sí |
| Recuperar | 390 | [wireframe](02-acceso-y-usuarios/wireframes/recuperar-390.png) | [captura](02-acceso-y-usuarios/capturas/recuperar-390.png) | Parcial: el regreso va abajo («Volver a ingresar») y no arriba («‹ Ingresar»); el wireframe muestra además el aviso de confirmación neutra después de enviar. |
| Mi cuenta (estudiante, con «Salir») | 390 | [wireframe](02-acceso-y-usuarios/wireframes/cuenta-390.png) | [captura](02-acceso-y-usuarios/capturas/cuenta-390.png) | Parcial: la captura muestra el formulario de cambio de contraseña completo en la misma pantalla, con «Repite la contraseña», y los datos en una lista; el wireframe solo tiene la tarjeta de datos y los dos botones. |
| Estudiantes | 1280 | [wireframe](02-acceso-y-usuarios/wireframes/estudiantes-1280.png) | [captura](02-acceso-y-usuarios/capturas/estudiantes-1280.png) | Sí |
| Estudiantes | 390 | [wireframe](02-acceso-y-usuarios/wireframes/estudiantes-390.png) | [captura](02-acceso-y-usuarios/capturas/estudiantes-390.png) | Parcial: «Editar» y «Dar de baja» van apilados a ancho completo (wireframe: lado a lado) y «Crear estudiante» no ocupa todo el ancho. |
| Crear estudiante | 1280 | [wireframe](02-acceso-y-usuarios/wireframes/estudiante-form-1280.png) | [captura](02-acceso-y-usuarios/capturas/estudiante-form-1280.png) | Sí |
| Diálogo «Dar de baja» | 1280 | [wireframe](02-acceso-y-usuarios/wireframes/dar-de-baja-1280.png) | [captura](02-acceso-y-usuarios/capturas/dar-de-baja-1280.png) | Sí (mismo orden: «Cancelar» y luego «Dar de baja»). |

## Pendientes

- **Juanda · back:** verificar alta, edición, baja y recuperación con cuentas de prueba. El equipo reportó las migraciones aplicadas y el preflight de `admin-usuarios` respondió `204`. Desactivar «Allow new users to sign up», que seguía habilitado el 13 de diciembre (AC-E1-04).
- **Equipo:** después de desplegar, comprobar con un enlace real de Supabase que la recuperación abre el formulario y que un enlace vencido o reutilizado muestra el aviso. Probar también una contraseña repetida y el aviso neutral cuando se alcanza el límite de envío.
- **Juanda · back:** decidir si se borra la primera versión del login (`src/ui/pages/LoginPage.tsx`, `src/ui/authRoutes.ts`, `AuthRouteError.tsx`, `copy/login.ts`), que ya no usa `routes.tsx` pero sí usa `services/authService.ts`.
- **Ambos · docs:** pasar a la spec 01 los textos marcados `[no está en la spec]` en `copy/auth.ts` y `copy/students.ts` («Ingresando…», «Dando de baja…», singular de la baja, etc.).
- La lista de gestión muestra las cuentas dadas de baja en «Estudiantes inactivos». El correo permanece asociado a la cuenta por el historial. La decisión sobre mostrar la contraseña inicial en texto sigue pendiente de revisión.
