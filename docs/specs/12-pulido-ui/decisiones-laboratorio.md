# Decisiones del laboratorio de movimiento · spec 12

Lo que Milo aprobó o pidió mientras revisaba el laboratorio (`/__movimiento`, solo en desarrollo, código en `src/ui/pages/dev/motion-lab/`). Cada punto se aplica a la app real en la spec 12, junto con el DESIGN.md v1.3, y se borra de aquí cuando pase a la spec.

## Aprobado

| Id | Decisión | Fecha |
| --- | --- | --- |
| L-01 | **La ayuda de la barra de acción del detalle no cambia mientras la tarea está abierta.** Siempre dice «Con los {total} pasos marcados podrás confirmar la ejecución.», con o sin pasos marcados y con o sin cambios guardados. Cuando la tarea ya está completada, sigue diciendo quién confirmó (R11.4). Razón: al marcar pasos la frase cambiaba, distraía y confundía. | 13 dic |
| L-02 | Duraciones de **app**, no las del brandboard: ~360 ms para pantallas, ~280 ms para salidas y ~450 ms para barridos. Curvas de la marca: `--i2h-ease` para entradas y `--i2h-ease-wipe` para barridos y salidas. | 13 dic |
| L-03 | Con **reducir movimiento** todo aparece sin animación. Se queda como en el laboratorio. | 13 dic |
| L-04 | Esqueletos con forma de Franja y **barrido** en ola (variante A). | 13 dic |
| L-05 | Aviso «Avance guardado» **flotando sobre la barra de acción** (variante A), con el barrido de la marca de entrada y de salida. | 13 dic |
| L-06 | **«Confirmar ejecución» destella dos veces** un segundo después de que el estudiante responde «Aún no» (o cierra con Esc) en el diálogo, y queda esperando a que lo toque. El destello va a blanco (no a lima) y con escala de 1,03, sin rebote. | 13 dic |
| L-07 | **Se mantiene el diálogo «¿Confirmar la ejecución?»** que pidió el cliente el 2 dic (cambio 1, spec 08). Flujo: marcar todo → «Guardar cambios» → aviso «Avance guardado» y diálogo → «Aún no» o Esc → el primario pasa a «Confirmar ejecución» → 1 s → destello (L-06). Ese botón vuelve a abrir el diálogo. El diálogo entra subiendo y el velo aparece de a poco. Se descartó que el destello reemplazara al diálogo porque contradecía al cliente. | 13 dic |
| L-09 | **Esqueletos con la forma de lo que va a aparecer, también en el Panel de avisos y en el detalle de tarea.** Los avisos cargan con esqueletos de aviso (borde izquierdo, hora, título y texto) mientras el panel entra; el detalle, con un esqueleto de encabezado y pasos mientras se desliza. Todos con el barrido de L-04. Al llegar los datos, los avisos entran subiendo en orden y el detalle aparece con un fundido. | 13 dic |
| L-08 | **La ayuda de una tarea Vencida sigue diciendo «Venció a las {hh:mm}. Todavía puedes completarla.»** (R15.2). Tampoco cambia al marcar pasos, así que cumple L-01. | 13 dic |

## Al aplicar en la app real

- **L-01** cambia textos: en la spec 01 §4.3 hay que quitar las filas «Todos los pasos marcados, con cambios sin guardar» y «Todos los pasos guardados y sin cambios» de la tabla de la barra (líneas 186–188). En la spec 08, la tabla de pantallas (línea 38) dice «Todos los pasos están marcados.». En `src/ui/copy/execution.ts` sobran `bar.allMarked` y `bar.readyToConfirm`, y hay que ajustar los tests que los esperan.
- **L-08:** la fila Vencida de la spec 01 §4.3 (línea 190), la spec 08 (línea 58) y AC-E3-29 se quedan como están. `TaskDetailView.tsx` ya pone la ayuda de vencida antes que las de «todo marcado», así que basta con quitar esas dos.
- **L-09:** hoy el panel real usa `ScreenState kind="loading" count={1}` y el detalle `count={2}`, los dos con forma de Franja. Hay que agregar a `ScreenState` las formas de aviso y de detalle, o crear componentes de esqueleto, y quitar «sin brillo animado» de DESIGN.md §7.15.
- **Panel de avisos (bug encontrado en el laboratorio):** al abrir, el título recibe el foco mientras el panel sigue fuera de la pantalla, y el navegador desplaza la página para mostrarlo: se mueve toda la interfaz y la entrada no se ve deslizar. El panel real hace lo mismo en `NoticesPanel.tsx`; al animarlo hay que usar `focus({ preventScroll: true })`.
- **Fundido del detalle:** que sea solo de opacidad. Un `transform` volvería a capturar la barra de acción fija.
- **L-07:** la salida del diálogo no se anima en el laboratorio, porque el `<dialog>` nativo se cierra en el acto. Para animarla hay que retrasar `close()`, igual que con el Panel de avisos.
- **L-05:** el aviso flotante tapa los últimos pasos mientras se ve. En el laboratorio, los toques lo atraviesan. Los avisos de error con «Reintentar» no pueden ser así: esos van arriba.
- **L-06:** valores elegidos por Milo: **espera de 1000 ms** desde «Guardar cambios», **250 ms por destello** y **150 ms de pausa** entre los dos. En el laboratorio son `--lab-pum-espera`, `--lab-pum-destello` y `--lab-pum-pausa` (sección 7 de `motionLabAnimations.css`); pasan a tokens con esos valores.
- **Checklist:** en el laboratorio, al abrir una tarea, las casillas que ya estaban marcadas también hacen la animación del check. En la app real, la marca solo debe animarse cuando cambia.
- La animación de entrada del detalle no puede dejar un `transform` aplicado al terminar: convierte la pantalla en el bloque contenedor de la barra fija y la barra se desplaza junto con el contenido. En el laboratorio se resolvió con la fase `idle` de `usePresence`.
- El Panel de avisos real es un `<dialog>` que se cierra en el acto. Para animar la salida hay que retrasar `close()` hasta `animationend`.
