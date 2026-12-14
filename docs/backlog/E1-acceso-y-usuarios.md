# E1 · Acceso y usuarios

**Épica del PRD:** E1 · **Prioridad:** Must · **Specs:** [02-acceso-y-usuarios](../specs/02-acceso-y-usuarios.md), [07-navegacion](../specs/07-navegacion.md)
**Reglas:** R1.1–R5.2, R24.1–R24.4

Inicio de sesión con correo y contraseña, sin registro. Los administradores vienen creados de antemano y gestionan a los estudiantes; cada usuario cambia y recupera su contraseña. Incluye el marco de navegación de todas las pantallas con sesión.

## H-E1-1 · Entrar con correo y contraseña

> Como estudiante, quiero entrar con mi correo y mi contraseña, para ver mis tareas desde el celular.

**Prioridad:** Must · **Spec:** 02 · **Estado:** Hecha (memoria) · Supabase por verificar · **Responsable:** Milo (front), Juanda (Auth)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-E1-01 | un estudiante activo con correo y contraseña válidos | ingresa en `/ingresar` | llega a `/mis-tareas`. |
| AC-E1-02 | un administrador creado por el seed | ingresa | llega a `/tablero`. |
| AC-E1-03 | un correo con contraseña incorrecta, o un correo que no existe | intenta ingresar | ve «El correo o la contraseña no coinciden.» y sigue en `/ingresar`. |
| AC-E1-19 | un estudiante dado de baja | intenta ingresar | ve «Tu cuenta está deshabilitada. Habla con un administrador del staff.» |

Más criterios: AC-E1-04 a AC-E1-06 en la spec 02.

## H-E1-2 · Crear estudiantes con contraseña inicial

> Como administrador, quiero crear a los estudiantes del staff con una contraseña inicial, para que puedan entrar sin registrarse.

**Prioridad:** Must · **Spec:** 02 · **Estado:** Hecha (memoria) · Edge Function desplegada · operaciones autenticadas por verificar · **Responsable:** Milo (front), Juanda (Edge Function)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-E1-07 | un administrador en «Crear estudiante» | guarda nombre, correo, teléfono y contraseña inicial de 8+ caracteres | el estudiante aparece en `/estudiantes` y puede ingresar con esa contraseña. |
| AC-E1-09 | ya existe `ana.torres@ejemplo.edu` | el admin crea otro con `ANA.TORRES@ejemplo.edu` | ve «Ya hay un usuario con este correo.» y no se crea. |
| AC-E1-13 | un estudiante llama a la Edge Function con su JWT | intenta `crear` | responde `no_autorizado`. |

Más criterios: AC-E1-08 y AC-E1-12 en la spec 02.

## H-E1-3 · Corregir y dar de baja estudiantes

> Como administrador, quiero corregir los datos de un estudiante y darlo de baja, para que la lista de responsables sea la real.

**Prioridad:** Must · **Spec:** 02 · **Estado:** Hecha (memoria) · Supabase por verificar · **Responsable:** Milo (front), Juanda (base)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-E1-10 | un estudiante existente | el admin edita su nombre, correo y teléfono | los datos cambian; con el correo nuevo ingresa. |
| AC-E1-18 | un estudiante responsable de 3 tareas | el admin lo da de baja | pierde el acceso, sale de sus tareas, la que era solo suya queda No asignada y la completada conserva quién la confirmó. |
| AC-E1-21 | el diálogo «Dar de baja» | se abre | dice «Perderá el acceso y se retirará de sus 3 tareas. Se conserva quién confirmó cada una.» |

Más criterios: AC-E1-11 y AC-E1-20 en la spec 02.

## H-E1-4 · Cambiar y recuperar la contraseña

> Como usuario, quiero cambiar mi contraseña o recuperarla por correo, para no depender de un administrador si la olvido.

**Prioridad:** Must · **Spec:** 02 · **Estado:** Hecha (memoria) · Recuperación por correo depende de Supabase · **Responsable:** Milo (front), Juanda (Auth)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-E1-14 | un usuario en `/cuenta` | escribe su contraseña actual y una nueva de 8+ caracteres repetida | ve «Cambiaste tu contraseña.» |
| AC-E1-16 | un usuario en `/recuperar` | pide el enlace con su correo | recibe un correo con un enlace a `/restablecer` y guarda una contraseña nueva. |
| AC-E1-17 | un correo que no existe | pide el enlace | ve el mismo aviso neutro que con un correo registrado; no se revela si la cuenta existe (DT-20). |

Más criterios: AC-E1-15 en la spec 02.

## H-E1-5 · Navegar con el pulgar en el celular

> Como estudiante en el celular, quiero cambiar entre «Mis tareas» y «Mi cuenta» con el pulgar, para no estirarme hasta la parte de arriba de la pantalla mientras camino por el campus.

**Prioridad:** Must · **Spec:** 07 · **Estado:** Hecha · **Responsable:** Milo (front)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-NAV-04 | una ventana de 390 px | se ve una pantalla principal | la navegación es una barra fija abajo, solo con íconos con nombre accesible. |
| AC-NAV-08 | una ventana de 390 px | se abre el detalle de una tarea o un formulario | no hay barra inferior; se vuelve con «‹ …». |
| AC-NAV-13 | un usuario a 390 px | abre «Mi cuenta» y toca «Salir» | se cierra la sesión. |

## H-E1-6 · Menú lateral en la computadora

> Como administrador en la computadora, quiero un menú lateral siempre visible con el nombre de cada sección, para moverme entre el tablero y la gestión de estudiantes sin buscar.

**Prioridad:** Must · **Spec:** 07 · **Estado:** Hecha · **Responsable:** Milo (front)

| Id | DADO | CUANDO | ENTONCES |
| --- | --- | --- | --- |
| AC-NAV-02 | un administrador con sesión | ve la navegación | tiene «Tablero», «Estudiantes» y «Mi cuenta», y no hay Campana. |
| AC-NAV-05 | una ventana de 1280 px | se ve cualquier pantalla con sesión | hay un sidebar de 264 px con ícono y texto y «Salir» al pie. |
