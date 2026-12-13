import type { ReactNode } from 'react';
import './Icon.css';

export type IconName =
  | 'play'
  | 'check'
  | 'clock'
  | 'hourglass'
  | 'alert'
  | 'pin'
  | 'people'
  | 'person-off'
  | 'bell'
  | 'archive'
  | 'chevron'
  | 'close'
  | 'plus'
  | 'pencil'
  | 'board'
  | 'list'
  | 'person'
  | 'sign-out'
  | 'save';

/**
 * Trazos de 24 × 24. Todos usan `currentColor`: el icono toma el color del texto o del borde
 * que lo rodea (por eso el icono de un Aviso sale del color de su borde, D-16) y no escribe
 * ningún color propio (D-01).
 */
const PATHS: Record<IconName, ReactNode> = {
  play: <path d="M7 4v16l13-8z" fill="currentColor" stroke="none" />,
  check: <path d="M4 12.5l5 5L20 6.5" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  hourglass: <path d="M6 3h12M6 21h12M7 3v4l5 5-5 5v4M17 3v4l-5 5 5 5v4" />,
  alert: <path d="M12 3L2 20h20L12 3zM12 10v5M12 17.5v.5" />,
  pin: (
    <>
      <path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  people: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M16 14.2c2.9.3 5 2.6 5 5.8" />
    </>
  ),
  'person-off': (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7" />
      <path d="M3 3l18 18" />
    </>
  ),
  bell: <path d="M6 17v-6a6 6 0 0112 0v6l2 2H4l2-2zM10 21h4" />,
  archive: <path d="M3 4h18v5H3zM5 9v11h14V9M10 13h4" />,
  chevron: <path d="M9 5l7 7-7 7" />,
  close: <path d="M5 5l14 14M19 5L5 19" />,
  plus: <path d="M12 5v14M5 12h14" />,
  pencil: <path d="M4 20l1-5L16 4l4 4L9 19l-5 1zM14 6l4 4" />,
  // Navegación (DESIGN.md §7.16) y «Guardar avance». Mismo trazo: rectas, esquinas vivas, sin redondeo.
  // Tablero: las cuatro celdas evocan el Indicador y la cuadrícula de franjas.
  board: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />,
  // Mis tareas: renglones con checks, la metáfora del pizarrón con lista de pendientes (brief).
  list: <path d="M3 6.5l2 2 3.5-3.5M3 16.5l2 2 3.5-3.5M12 6h9M12 12h9M12 18h9" />,
  // Mi cuenta: la misma figura de `person-off` sin la barra, para que se lean como familia.
  person: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7" />
    </>
  ),
  // Salir: marco de puerta abierto a la derecha y flecha que sale.
  'sign-out': <path d="M10 4H4v16h6M9 12h9.5M16 8l4 4-4 4" />,
  // Guardar: disquete con etiqueta arriba y placa abajo; la esquina cortada lo distingue de `archive`.
  save: <path d="M4 4h13l3 3v13H4zM8 4v5h7V4M7 20v-6h10v6" />,
};

interface IconProps {
  name: IconName;
  /** Lado en px; 20 por defecto (el icono de un Aviso mide 20, DESIGN.md §7.7). */
  size?: number;
  className?: string;
}

/** Icono decorativo: siempre `aria-hidden`. El significado va en el texto, nunca solo en el icono (principio 4). */
export function Icon({ name, size = 20, className }: IconProps) {
  return (
    <svg
      className={className ? `icon ${className}` : 'icon'}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}
