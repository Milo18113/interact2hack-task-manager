# Logo del Interact2Hack en la herramienta

El logo sale del brandboard oficial del cliente (`docs/fuentes/Interact2Hack-Brandboard.html`, sección 02). Está incrustado ahí como PNG en base64, sin versión vectorial; se extrajo tal cual, sin recolorear ni redibujar.

## Archivos

| Archivo | Qué es | Medidas | Uso |
| --- | --- | --- | --- |
| `public/brand/interact2hack-logo.png` | Logotipo de tres colores: «INTERACT» en morado, «2» en lima, «HACK» en blanco. Fondo transparente | 560 × 264 px | Esquina superior izquierda de la app |
| `public/brand/interact2hack-mark.png` | Monograma «I2H»: fondo negro, borde morado, «2» en lima. Ya trae sus esquinas redondeadas | 180 × 180 px | Solo ícono de app y favicon, no el marco de la herramienta |

El componente es `src/ui/components/BrandLogo/BrandLogo.tsx` (`variant="full"` o `"mark"`, y `withStaffLabel` para el texto «Staff»).

## Reglas de uso (del brandboard)

| Regla | Valor |
| --- | --- |
| Fondo | Solo oscuro. Sobre claro «HACK» desaparece |
| Mínimo en pantalla | 96 px de ancho |
| Zona de protección | X = alto del «2» (≈ 40 % del alto del logo). Ningún texto ni borde entra en ese margen |
| Prohibido | Deformarlo, rotarlo, cambiar sus colores, aplicarle filtros, ponerlo sobre fotos sin grado |

**Decisión de tamaño:** con la proporción 560 × 264, 96 px de ancho piden 46 px de alto como mínimo. El único tamaño es de **48 px de alto (≈ 102 px de ancho)**, constante `LOGO_HEIGHT_PX`. No es una prop a propósito: un tamaño menor rompería el mínimo, y un test lo vigila. Con X ≈ 19 px, el hueco entre el logo y la palabra «Staff» es de 20 px.

La imagen es un PNG: a 102 px de ancho tiene más de 5 veces la resolución necesaria, así que se ve nítida en pantallas densas.

## Cómo quedó en el marco (spec 12, 13 dic)

**Logo solo, sin la palabra «STAFF».** `TopBar` y `PublicLayout` dibujan `<BrandLogo />` sin `withStaffLabel`. El lockup «Logo + STAFF» que se propuso aquí no se aplicó: el pie del sidebar ya dice quién tiene la sesión y con qué perfil («Ana Torres · Staff»), y en celular la marca comparte fila con las acciones de arriba. `withStaffLabel` sigue en el componente por si se quiere volver a él.

```tsx
<Link className="shell__brand" to="/" aria-label={COMMON.brandLink}>
  <BrandLogo />
</Link>
```

`COMMON.brandLink` es «Staff Interact2Hack, ir al inicio»: el `aria-label` del enlace manda sobre el `alt` de la imagen, así que el lector de pantalla lo dice una sola vez y sigue diciendo para quién es la herramienta.

**Zona de protección** (DESIGN.md §7.16, D-29; DT-10 pagada):

- Escritorio (desde 1025 px): la marca ocupa una franja de 96 px arriba del sidebar (48 px de logo y 24 px arriba y abajo) y cierra con una línea `--color-borde`. No hay barra de encabezado: las acciones de arriba quedan a la altura del título.
- Celular y tablet (hasta 1024 px): encabezado de 80 px sin línea (48 px de logo y 16 px arriba y abajo), con las acciones de arriba en la misma fila, a la derecha.

## Favicon (opcional, `index.html` no es de este cambio)

```html
<link rel="icon" type="image/png" href="/brand/interact2hack-mark.png" />
```

El monograma viene con esquinas redondeadas porque es un ícono de app oficial; por eso se usa solo ahí y no dentro de la interfaz, donde rige «radio 0 en todo» (DESIGN.md principio 7).
