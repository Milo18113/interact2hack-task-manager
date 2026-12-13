# Revisión adversarial · Spec 08

Veredicto inicial del revisor: aprobable con cambios.

| Hallazgo | Severidad | Decisión |
| --- | --- | --- |
| Dos propiedades `icon` en la acción de la barra | Alta | Aceptado. El botón usa el ícono de la acción actual. |
| Confirmar mediante un reintento podía descartar un borrador nuevo | Alta | Aceptado. La acción comprueba el borrador y el aviso oculta el reintento obsoleto. Hay una prueba de regresión. |
| El diálogo podía devolver el foco al control enfocado mientras terminaba el guardado | Media | Aceptado. El detalle guarda el botón que abrió el diálogo y le devuelve el foco al cerrarlo. |
| El ejemplo del brand board conservaba «Guardar avance» | Baja | Aceptado. La referencia y la galería muestran «Guardar cambios». |

El revisor pasó typecheck, lint, diseño y 334 tests. La última verificación tras las correcciones pasó 335 tests. Chromium verificó Esc, retorno del foco y dimensiones a 1280, 390 y 360 px. [Capturas](capturas/).
