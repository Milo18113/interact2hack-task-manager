# Verificación · índice

Desde el 2 de diciembre la verificación de cada funcionalidad vive en la sección **Resultados** de su spec, junto con los tests, los criterios D-xx comprobados, la tabla de capturas comparadas con los wireframes y lo que falta probar contra Supabase.

| Spec | Resultados |
| --- | --- |
| 02 · Acceso y usuarios | [02-acceso-y-usuarios.md#resultados](02-acceso-y-usuarios.md#resultados) |
| 03 · Gestión de tareas | [03-gestion-de-tareas.md#resultados](03-gestion-de-tareas.md#resultados) |
| 04 · Ejecución de tareas | [04-ejecucion-de-tareas.md#resultados](04-ejecucion-de-tareas.md#resultados) |
| 05 · Tablero | [05-tablero.md#resultados](05-tablero.md#resultados) |
| 06 · Avisos y Señal | [06-avisos-y-senal.md#resultados](06-avisos-y-senal.md#resultados) |
| 07 · Navegación | [07-navegacion.md#resultados](07-navegacion.md#resultados) |
| 08 a 11 | Pendientes para la presentación final; todavía sin resultados. |

## Comandos comunes

```sh
npm test               # 331 tests en verde al 2 dic
npm run lint
npm run typecheck
npm run check:design   # D-01, D-02 y D-03
npm run build
```

## Diseño (resumen)

- D-01 a D-03 pasan con `npm run check:design`.
- D-05, D-06, D-13 a D-18, D-22 y D-23 tienen cobertura automatizada.
- D-09 y D-24 a D-26 se midieron con Chrome headless el 1 y 2 de diciembre a 360, 390, 800 y 1280 px.
- Quedan por recorrer a mano D-07, D-10, D-11, D-12 y D-19 a D-21.

## Supabase

Las migraciones `000` a `007` se aplican en orden desde el SQL Editor (`supabase/README.md`). La verificación remota necesita una base de pruebas con las migraciones aplicadas, un administrador y dos estudiantes activos con una tarea compartida. La spec 06 incluye evidencia local de PostgreSQL y deja pendiente la prueba en Supabase alojado.
