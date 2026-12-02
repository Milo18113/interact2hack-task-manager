import { Link } from 'react-router-dom';
import './BackLink.css';

interface BackLinkProps {
  to: string;
  /** Texto con su «‹», p. ej. «‹ Tablero». */
  children: string;
}

/**
 * Enlace de regreso de las pantallas de profundidad (formularios). La barra inferior se oculta
 * ahí en celular (navigation.ts), así que este enlace es la vuelta. Misma apariencia que el del
 * detalle de tarea.
 */
export function BackLink({ to, children }: BackLinkProps) {
  return (
    <Link className="back-link" to={to}>
      {children}
    </Link>
  );
}
