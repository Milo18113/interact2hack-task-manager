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

## Lockup final

**Logo + «STAFF»** (`withStaffLabel`), en una sola línea: el logo, 20 px de aire y «STAFF» en `--texto-kicker` y `--color-texto-suave`.

Por qué: en celular la navegación pasa a ser solo íconos, y el texto de marca «Staff · Interact2Hack» era lo único que decía para quién es la herramienta. El logo solo sería ambiguo; con «STAFF» se conserva ese contexto sin romper la zona de protección. Si prefieren solo el logo, basta quitar `withStaffLabel`.

Cabe en los dos sitios: a 360 px el conjunto mide ≈ 190 px y la Campana queda a más de 100 px de distancia; en el sidebar de 264 px sobran ≈ 60 px.

## Cómo conectarlo en el marco (no aplicado: falta que termine la navegación nueva)

En `src/ui/layout/AppShell.tsx` (o en el componente que dibuje la marca), en lugar del texto `{COMMON.brand}`:

```tsx
import { BrandLogo } from '../components/BrandLogo/BrandLogo';

<Link className="shell__brand" to="/" aria-label={COMMON.brandLink}>
  <BrandLogo withStaffLabel />
</Link>
```

En `src/ui/copy/common.ts` agregar el nombre accesible del enlace y quitar `brand` si ya nadie lo usa:

```ts
brandLink: 'Staff Interact2Hack, ir al inicio',
```

El `aria-label` del enlace manda sobre el `alt` de la imagen y sobre el texto «Staff», así que el lector de pantalla dice una sola vez «Staff Interact2Hack, ir al inicio».

Revisar en `AppShell.css`:

- `.shell__brand` ya es `inline-flex` con `align-items: center` y `min-height: var(--alto-tactil)`, así que el logo se alinea solo. El logo mide 48 px y la barra superior y la cabecera del sidebar, 68 px: queda un margen de 10 px arriba y abajo.
- `.shell__brand` fija `font`, `letter-spacing` y `text-transform` del texto antiguo. No afectan al logo y la palabra «Staff» ya trae sus propios estilos; se pueden quitar.

## Favicon (opcional, `index.html` no es de este cambio)

```html
<link rel="icon" type="image/png" href="/brand/interact2hack-mark.png" />
```

El monograma viene con esquinas redondeadas porque es un ícono de app oficial; por eso se usa solo ahí y no dentro de la interfaz, donde rige «radio 0 en todo» (DESIGN.md principio 7).
