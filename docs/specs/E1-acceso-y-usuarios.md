# Spec E1 · Acceso y usuarios

**Prioridad:** Must · **Versión:** 1.0 · **Fecha:** 30 de noviembre de 2026
**Sub-reglas:** R1.1, R1.2, R2.1–R2.3, R3.1–R3.3, R4.1–R4.4, R5.1, R5.2, R24.1–R24.4
**Pantallas y textos:** spec 01 §3 y §5.4–5.5 · **Datos:** spec 00 §3.1 (`perfiles`), §6 (Edge Function), §7 (Auth)

## Alcance

Inicio y cierre de sesión con correo y contraseña, sin registro. Redirección y guards por perfil. Cambio y recuperación de contraseña. Gestión de estudiantes por los administradores: crear, editar y dar de baja. Los administradores vienen creados por el seed.

**Fuera:** gestión de administradores desde la app (R2.3), restaurar estudiantes dados de baja, editar los datos propios (R4.4).

## Historias

- **H-E1-1.** Como estudiante, quiero entrar con mi correo y mi contraseña, para ver mis tareas desde el celular.
- **H-E1-2.** Como administrador, quiero crear a los estudiantes del staff con una contraseña inicial, para que puedan entrar sin registrarse.
- **H-E1-3.** Como administrador, quiero corregir los datos de un estudiante y darlo de baja, para que la lista de responsables sea la real.
- **H-E1-4.** Como usuario, quiero cambiar mi contraseña o recuperarla por correo, para no depender de un administrador si la olvido.

## Criterios de aceptación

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
| AC-E1-16 | un usuario en `/recuperar` | pide el enlace con su correo | ve «Correo de recuperación enviado» y recibe un correo con un enlace a `/restablecer`; con ese enlace guarda una contraseña nueva y entra con ella. | R5.2 |
| AC-E1-17 | `/recuperar` con un correo que no existe | pide el enlace | ve «No encontramos una cuenta activa con ese correo.» y no se solicita un enlace a Auth. | R5.2 |
| AC-E1-18 | un estudiante responsable de 3 tareas (una completada que él confirmó, una en ejecución compartida con Luis Mena, una pendiente solo suya) | el administrador lo da de baja y confirma el diálogo | su cuenta queda deshabilitada; deja de aparecer en `/estudiantes` y en el Selector de responsables; la compartida queda solo con Luis Mena; la pendiente queda **No asignada**; la completada sigue Completada y muestra «Confirmó {nombre} (cuenta deshabilitada)…». | R24.1–R24.4, R9, D-23 |
| AC-E1-19 | un estudiante dado de baja | intenta ingresar | ve «Tu cuenta está deshabilitada. Habla con un administrador del staff.» y no entra. | R24.1 |
| AC-E1-20 | un estudiante con sesión abierta en su celular | un administrador lo da de baja | en su siguiente acción contra la base (guardar, recargar) la RLS le niega los datos y la app cierra la sesión con el texto de cuenta deshabilitada. | R24.1 |
| AC-E1-21 | el diálogo «Dar de baja» de un estudiante con 3 tareas no archivadas | se abre | dice «Perderá el acceso y se retirará de sus 3 tareas. Se conserva quién confirmó cada una.» | R24.2, R24.4 |

## Casos borde

- Un estudiante dado de baja que era el único responsable de una tarea **vencida**: la tarea sigue Vencida (R9: Vencida va antes que No asignada).
- Un estudiante dado de baja retirado de una tarea **archivada**: se borra su fila en `responsables` aunque nadie vea la tarea (R24.2).
- Dar de baja no genera aviso `retirado`: el estudiante ya no puede entrar a leerlo.
- Cambiar el correo de un estudiante a uno que ya existe → `correo_repetido` (R4.3).
