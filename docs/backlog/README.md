# Tablero del proyecto

Este archivo es el **tablero** del flujo de trabajo: cada historia, su épica, la spec que la implementa, su estado y quién la hace. Se actualiza cada vez que una historia cambia de estado (al abrir o cerrar el PR de su spec). No usamos Trello: el tablero vive en el repositorio, junto con las specs.

**Estados:** Hecha · En curso · Pendiente · Bloqueada (por back o por preguntas al cliente).
**«Hecha (memoria)»:** cuenta con evidencia en modo memoria. Las pruebas del proyecto alojado se registran por criterio en cada spec.
**Responsables:** Milo = front (React, domain, UI) · Juanda = back (Supabase: migraciones, RLS, RPC, Edge Function y adapters de `src/infrastructure/supabase/`) · los documentos son de los dos.

Actualizado el 13 de diciembre de 2026, después de integrar las specs de la presentación final.

## Avance 3 (demo del 2 de diciembre)

| Historia | Épica | Spec | Prioridad | Estado | Responsable |
| --- | --- | --- | --- | --- | --- |
| [H-E1-1 · Entrar con correo y contraseña](E1-acceso-y-usuarios.md#h-e1-1--entrar-con-correo-y-contraseña) | E1 | [02](../specs/02-acceso-y-usuarios.md) | Must | Hecha (memoria) · Supabase por verificar | Milo · Juanda |
| [H-E1-2 · Crear estudiantes](E1-acceso-y-usuarios.md#h-e1-2--crear-estudiantes-con-contraseña-inicial) | E1 | [02](../specs/02-acceso-y-usuarios.md) | Must | Hecha (memoria) · Edge Function desplegada · operaciones autenticadas por verificar | Milo · Juanda |
| [H-E1-3 · Corregir y dar de baja](E1-acceso-y-usuarios.md#h-e1-3--corregir-y-dar-de-baja-estudiantes) | E1 | [02](../specs/02-acceso-y-usuarios.md) | Must | Hecha (memoria) · Supabase por verificar | Milo · Juanda |
| [H-E1-4 · Cambiar y recuperar contraseña](E1-acceso-y-usuarios.md#h-e1-4--cambiar-y-recuperar-la-contraseña) | E1 | [02](../specs/02-acceso-y-usuarios.md) | Must | Hecha (memoria) · correo depende de Supabase | Milo · Juanda |
| [H-E1-5 · Navegar con el pulgar](E1-acceso-y-usuarios.md#h-e1-5--navegar-con-el-pulgar-en-el-celular) | E1 | [07](../specs/07-navegacion.md) | Must | Hecha | Milo |
| [H-E1-6 · Menú lateral en la computadora](E1-acceso-y-usuarios.md#h-e1-6--menú-lateral-en-la-computadora) | E1 | [07](../specs/07-navegacion.md) | Must | Hecha | Milo |
| [H-E2-1 · Crear una tarea con checklist](E2-gestion-de-tareas.md#h-e2-1--crear-una-tarea-con-checklist) | E2 | [03](../specs/03-gestion-de-tareas.md) | Must | Hecha (memoria) · Supabase por verificar | Milo · Juanda |
| [H-E2-2 · Asignar responsables](E2-gestion-de-tareas.md#h-e2-2--asignar-a-uno-o-varios-estudiantes) | E2 | [03](../specs/03-gestion-de-tareas.md) | Must | Hecha (memoria) · Supabase por verificar | Milo · Juanda |
| [H-E2-3 · Reagendar](E2-gestion-de-tareas.md#h-e2-3--reagendar-una-tarea-vencida-o-completada) | E2 | [03](../specs/03-gestion-de-tareas.md) | Must | Hecha (memoria) | Milo |
| [H-E2-4 · Archivar](E2-gestion-de-tareas.md#h-e2-4--archivar-una-tarea) | E2 | [03](../specs/03-gestion-de-tareas.md) | Must | Hecha (memoria) · Supabase por verificar | Milo · Juanda |
| [H-E3-1 · Ver mis tareas](E3-ejecucion-de-tareas.md#h-e3-1--ver-mis-tareas-ordenadas-por-urgencia) | E3 | [04](../specs/04-ejecucion-de-tareas.md) | Must | Hecha (memoria) · RLS por verificar | Milo · Juanda |
| [H-E3-2 · Marcar pasos y guardar](E3-ejecucion-de-tareas.md#h-e3-2--marcar-pasos-y-guardar-el-avance) | E3 | [04](../specs/04-ejecucion-de-tareas.md) | Must | Hecha (memoria) · concurrencia por verificar | Milo · Juanda |
| [H-E3-3 · Confirmar la ejecución](E3-ejecucion-de-tareas.md#h-e3-3--confirmar-la-ejecución) | E3 | [04](../specs/04-ejecucion-de-tareas.md) | Must | Hecha (memoria) · actualizado por la spec 08 | Milo · Juanda |
| [H-E4-1 · Lo vencido primero](E4-tablero.md#h-e4-1--ver-primero-lo-vencido-y-lo-que-está-en-ejecución) | E4 | [05](../specs/05-tablero.md) | Must | Hecha (memoria) · Supabase por verificar | Milo · Juanda |
| [H-E4-2 · Conteo por estado](E4-tablero.md#h-e4-2--ver-cuántas-tareas-hay-en-cada-estado) | E4 | [05](../specs/05-tablero.md) | Must | Hecha | Milo |
| [H-E5-1 · Tareas nuevas y por vencer](E5-avisos.md#h-e5-1--enterarme-de-tareas-nuevas-y-por-vencer) | E5 | [06](../specs/06-avisos-y-senal.md) | Should | Integrada en `master` · verificación alojada pendiente | Milo · Juanda |
| [H-E5-2 · Cambios en mis tareas](E5-avisos.md#h-e5-2--enterarme-de-cambios-en-mis-tareas) | E5 | [06](../specs/06-avisos-y-senal.md) | Should | Integrada en `master` · verificación alojada pendiente | Milo · Juanda |
| [H-E5-3 · Señal de urgencia](E5-avisos.md#h-e5-3--ver-de-un-vistazo-qué-exige-atención) | E5 | [06](../specs/06-avisos-y-senal.md) | Should | Integrada en `master` · verificación alojada pendiente | Milo |
| [H-E5-4 · Releer avisos](E5-avisos.md#h-e5-4--releer-avisos-anteriores) | E5 | [06](../specs/06-avisos-y-senal.md) | Should | Integrada en `master` · verificación alojada pendiente | Milo · Juanda |

## Presentación final (14 de diciembre)

| Historia | Épica | Spec | Prioridad | Estado | Responsable |
| --- | --- | --- | --- | --- | --- |
| [H-CD-1 · Un solo botón en el detalle](E-cambios-demo-2-dic.md#h-cd-1--un-solo-botón-en-el-detalle) | E3 | [08](../specs/08-guardar-y-confirmar.md) | Must | Integrada en `master` · verificación alojada pendiente | Milo |
| [H-CD-2 · Confirmar tras «Aún no»](E-cambios-demo-2-dic.md#h-cd-2--confirmar-después-de-responder-aún-no) | E3 | [08](../specs/08-guardar-y-confirmar.md) | Must | Integrada en `master` · verificación alojada pendiente | Milo |
| [H-CD-3 · Lugar de una lista](E-cambios-demo-2-dic.md#h-cd-3--elegir-el-lugar-de-una-lista) | E2 | [09](../specs/09-lugares.md) | Should | Integrada en `master` · verificación alojada pendiente | Milo · Juanda |
| [H-CD-4 · Administrar lugares](E-cambios-demo-2-dic.md#h-cd-4--administrar-la-lista-de-lugares) | E2 | [09](../specs/09-lugares.md) | Should | Integrada en `master` · verificación alojada pendiente | Milo · Juanda |
| [H-CD-5 · Descripción de la tarea](E-cambios-demo-2-dic.md#h-cd-5--agregar-una-descripción-a-la-tarea) | E2 | [10](../specs/10-descripcion-de-tarea.md) | Should | Integrada en `master` · verificación alojada pendiente | Milo · Juanda |
| [H-CD-6 · Leer la descripción](E-cambios-demo-2-dic.md#h-cd-6--leer-la-descripción-en-el-detalle) | E3 | [10](../specs/10-descripcion-de-tarea.md) | Should | Integrada en `master` · verificación alojada pendiente | Milo |
| [H-CD-7 · No editar en ejecución](E-cambios-demo-2-dic.md#h-cd-7--no-editar-una-tarea-en-ejecución) | E2 | [11](../specs/11-edicion-en-ejecucion-y-reabrir.md) | Should | Integrada en `master` · verificación alojada pendiente | Milo · Juanda |
| [H-CD-8 · Reabrir completadas](E-cambios-demo-2-dic.md#h-cd-8--reabrir-una-tarea-completada) | E2 | [11](../specs/11-edicion-en-ejecucion-y-reabrir.md) | Should | Integrada en `master` · verificación alojada pendiente | Milo · Juanda |
| Avisos en Supabase (tabla `avisos`, RPC y adapter) | E5 | [06](../specs/06-avisos-y-senal.md) | Should | Integrada en `master` · verificación alojada pendiente | Juanda |
| DT-20 · Recuperación sin revelar qué correos tienen cuenta | E1 | [12](../specs/12-pulido-ui.md) (extra), [02](../specs/02-acceso-y-usuarios.md) | Must | Frontend en `spec/12-pulido-ui` · falta aplicar la migración 011 en el proyecto alojado, después de publicar | Milo · Juanda |
| Verificar el recorrido en Supabase alojado | E1–E5 | 02–06, 08–11 | Must | Pendiente | Juanda |
| [H-PU-1 · Movimiento](E-pulido-entrega-final.md#h-pu-1--ver-con-movimiento-qué-pasó) | E3 · E5 | [12](../specs/12-pulido-ui.md) | Should | Implementada en `spec/12-pulido-ui` · revisión adversarial hecha · PR en revisión humana | Milo |
| [H-PU-2 · Ayuda que no salta](E-pulido-entrega-final.md#h-pu-2--una-ayuda-que-no-salta) | E3 | [12](../specs/12-pulido-ui.md) | Should | Implementada en `spec/12-pulido-ui` · revisión adversarial hecha · PR en revisión humana | Milo |
| [H-PU-3 · No olvidar confirmar](E-pulido-entrega-final.md#h-pu-3--no-olvidar-confirmar) | E3 | [12](../specs/12-pulido-ui.md) | Should | Implementada en `spec/12-pulido-ui` · revisión adversarial hecha · PR en revisión humana | Milo |
| [H-PU-4 · Dónde estoy y con qué cuenta](E-pulido-entrega-final.md#h-pu-4--saber-dónde-estoy-y-con-qué-cuenta) | Marco | [12](../specs/12-pulido-ui.md) | Should | Implementada en `spec/12-pulido-ui` · revisión adversarial hecha · PR en revisión humana | Milo |

**Siguiente paso:** [recorrido de aceptación en Supabase](../specs/verificacion.md#recorrido-en-supabase-alojado).

## Cambios de pruebas

| Historia | Épica | Spec | Estado |
| --- | --- | --- | --- |
| Restablecer la contraseña de un estudiante desde administración | E1 | [13](../specs/13-restablecimiento-admin.md) | En PR · verificación alojada pendiente |

## Fuera de alcance (Could y Won't del PRD)

E6 · Historial de cambios y evidencias (Could). Categorías, aprobación del admin para cerrar, un checklist por responsable, notificaciones fuera de la app, usuarios con más de un perfil y usuario master (Won't).

## Historial

- [`historial/plan-avance-3.md`](historial/plan-avance-3.md): plan por fases con el que se construyó el Avance 3 (30 nov – 2 dic).
