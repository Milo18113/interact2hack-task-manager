import { Link } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo/BrandLogo';
import { COMMON } from '../copy/common';
import { BellSlot } from './BellSlot';

interface TopBarProps {
  /** Campana y contador: solo estudiantes con el backend de avisos habilitado (R23.5, R26). */
  showBell: boolean;
}

/**
 * Encabezado: la marca y, a la derecha, la Campana. En celular y tablet es la franja de arriba;
 * en escritorio la marca se fija en la cabecera del sidebar y aquí queda solo la Campana.
 */
export function TopBar({ showBell }: TopBarProps) {
  return (
    <header className="shell__topbar">
      <Link className="shell__brand" to="/" aria-label={COMMON.brandLink}>
        <BrandLogo />
      </Link>
      {showBell ? (
        <div className="shell__bell">
          <BellSlot />
        </div>
      ) : null}
    </header>
  );
}
