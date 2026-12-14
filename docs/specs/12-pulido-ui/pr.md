# spec/12-pulido-ui → master · Movimiento y pulido de la navegación

## Qué hace

Pulido de la entrega final ([spec 12](../12-pulido-ui.md), DESIGN.md v1.3).

- **Movimiento** según el manual de marca, con duraciones de app. Lo decidido en el laboratorio `/__movimiento` (L-01 a L-09):
  - **Detalle:** entra y sale deslizándose. El botón atrás del navegador, del mouse o de Android usa la misma transición de regreso.
  - **Esqueletos** con la forma de lo que va a llegar.
  - **Paso del checklist:** su línea se retira al marcarlo.
  - **«Avance guardado»** flota sobre la barra.
  - **Diálogo y Panel de avisos:** entran y salen animados.
  - **«Confirmar ejecución»** destella tras «Aún no» y hay una cascada lima al completar.
  - **Movimiento reducido:** nada se anima.
- **Navegación:**
  - El logo vuelve a 48 px con su zona de protección.
  - Indicador de 3 px en el destino activo, también en el detalle y en los formularios (`aria-current="true"`).
  - Nombre y perfil al pie del sidebar.
- **Acciones de arriba:** la Campana, «Crear tarea» y «Nuevo» van arriba a la derecha. En celular van en la fila del logo, solo con «+». En escritorio van a la altura del título y con texto. Ya no hay barra de encabezado vacía.
- **Caché de pantallas y scroll:** Mis tareas, el Tablero y Estudiantes vuelven al instante y en su scroll. Cualquier escritura propia vacía el caché.
- **Extra, DT-20:** `/recuperar` responde siempre con el mismo aviso neutro y ya no consulta si el correo existe. La migración `011` elimina la RPC que lo revelaba.

## También entra en este PR

Commit posterior a la revisión adversarial, que no lo cubre:

- **PRD v1.3:** los cambios del demo del 2 de diciembre como reglas (R5.3, R6.6, R6.7, R12.4, R12.5, R25.6, R28 y S-23 a S-25).
- **Deploy:** `vercel.json` y el [checklist del README](../../../README.md#deploy-en-vercel).

## Cómo probarlo

1. Corre `npm run dev` en modo memoria.
2. Entra con `ana.torres@ejemplo.edu` (staff) o `daniela.cruz@ejemplo.edu` (administradora), las dos con `demo1234`. `?reset-demo` resiembra los datos.
3. Como staff:
   - Baja por «Mis tareas», abre una tarea y vuelve con «‹ Mis tareas» y con el botón atrás. La lista queda donde estaba.
   - Marca todos los pasos, guarda, responde «Aún no» y mira el destello. Luego confirma.
   - Abre la Campana.
4. Como administradora:
   - Mira «Crear tarea» en el Tablero y «Nuevo» en Estudiantes a 1280 y a 390 px.
   - Archiva una tarea y vuelve al Tablero.
5. En `/recuperar`, usa un correo inventado y uno real: los dos dan el mismo aviso.

## Verificación

- typecheck, lint y `check:design` sin errores.
- `npm test`: 375 de 375.
- `npm run build` termina, con el aviso de tamaño del bundle que ya existía.
- Edge con Playwright a 1280, 390 y 360 px, también con movimiento reducido. [Resultados](../12-pulido-ui.md#resultados) y [capturas](capturas/).
- **Corregido el 14 dic:** con las acciones de arriba, el sidebar tapaba el logo en escritorio.

## Revisión adversarial

Hubo 14 hallazgos. Se aceptaron 11 (2 en parte) y se rechazaron 2 con su razón.

Los principales, ya corregidos:

- El caché pintaba una tarea archivada al volver al Tablero. Ahora toda escritura lo vacía. Hay un test que falla sin el arreglo.
- Los diálogos aceptaban toques y teclado mientras salían. Ahora salen con `inert` y sin `pointer-events`.
- «Avance guardado» se perdía detrás del diálogo. Ahora aparece al cerrarlo.
- El 429 de Supabase delataba cuentas en `/recuperar`. Ahora da el mismo aviso neutro.

[Informe completo](revision-adversarial.md).

## Para desplegar (Juanda)

Primero publica el frontend. **Después** aplica `supabase/migrations/011_recuperacion_sin_enumeracion.sql` en el proyecto alojado. Al revés, el bundle anterior falla en `/recuperar`.

## Revisión humana

- [ ] Revisé el diff y las capturas contra los wireframes y DESIGN.md v1.3
- [ ] Probé el recorrido en el navegador a 1280 y 390 px, también con el botón atrás
- [ ] Probé `/recuperar` con un correo real y uno inventado
- [ ] Apliqué la 011 en el proyecto alojado después de publicar el frontend
- [ ] Apruebo el merge a master

🤖 Generated with [Claude Code](https://claude.com/claude-code)
