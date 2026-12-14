import type { CSSProperties } from 'react';
import './BrandLogo.css';

/** Mínimo en pantalla del brandboard del cliente (sección 02): 96 px de ancho. */
export const LOGO_MIN_WIDTH_PX = 96;

/**
 * Alto único del logotipo completo. El PNG mide 560 × 264, así que 96 px de ancho piden 46 px de
 * alto como mínimo; con 48 px el ancho es de ~102 px. Vive aquí (y no en el CSS) para poder probar
 * que nunca baja del mínimo; el CSS lo recibe como `--brand-alto`. AppShell.css reserva la franja de
 * la marca con este alto más la zona de protección (`--shell-logo-alto`, spec 12, DT-10).
 */
export const LOGO_HEIGHT_PX = 48;

/**
 * `full`: logotipo horizontal de tres colores (INTERACT en morado, 2 en lima, HACK en blanco).
 * `mark`: monograma «I2H» del brandboard, solo para espacios cuadrados (ícono de app, favicon).
 */
export type BrandLogoVariant = 'full' | 'mark';

interface BrandLogoProps {
  variant?: BrandLogoVariant;
  /**
   * Muestra la palabra «Staff» como texto visible a la derecha del logotipo. Solo con `full`.
   * El texto queda separado del logo por la zona de protección del brandboard (X = alto del «2»).
   */
  withStaffLabel?: boolean;
  className?: string;
}

// Medidas intrínsecas de los PNG del brandboard: se declaran para que el navegador reserve el
// espacio antes de cargar y la barra superior no salte.
const SOURCES: Record<BrandLogoVariant, { file: string; width: number; height: number }> = {
  full: { file: 'interact2hack-logo.png', width: 560, height: 264 },
  mark: { file: 'interact2hack-mark.png', width: 180, height: 180 },
};

/**
 * Logo del Interact2Hack tal como lo entrega el brandboard del cliente (docs/fuentes), sin recolorear,
 * deformar ni aplicar filtros, y solo sobre fondo oscuro. El tamaño no es una prop: el único
 * tamaño válido es `LOGO_HEIGHT_PX` (ver docs/diseno/logo.md).
 *
 * La imagen lleva `alt`; si el logo va dentro de un enlace, el nombre accesible del enlace lo pone
 * su `aria-label` («Staff Interact2Hack, ir al inicio»).
 */
export function BrandLogo({ variant = 'full', withStaffLabel = false, className }: BrandLogoProps) {
  const source = SOURCES[variant];
  const classes = ['brand-logo', `brand-logo--${variant}`, className].filter(Boolean).join(' ');
  return (
    <span className={classes} style={{ '--brand-alto': `${LOGO_HEIGHT_PX}px` } as CSSProperties}>
      <img
        className="brand-logo__image"
        src={`${import.meta.env.BASE_URL}brand/${source.file}`}
        width={source.width}
        height={source.height}
        alt="Interact2Hack"
        decoding="async"
      />
      {withStaffLabel && variant === 'full' ? <span className="brand-logo__label">Staff</span> : null}
    </span>
  );
}
