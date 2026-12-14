import { Link } from 'react-router-dom';
import type { Ref } from 'react';
import { BrandLogo } from '../components/BrandLogo/BrandLogo';
import { COMMON } from '../copy/common';
import { BellSlot } from './BellSlot';

interface TopBarProps {
  /** Campana y contador: solo estudiantes con el backend de avisos habilitado (R23.5, R26). */
  showBell: boolean;
  /** Hueco donde la pantalla pone sus acciones de arriba («Crear tarea», «Nuevo»; TopActions). */
  actionsRef: Ref<HTMLDivElement>;
}

/**
 * Encabezado: la marca y, a la derecha, la Campana. En celular y tablet es la franja de arriba;
 * en escritorio la marca se fija en la cabecera del sidebar y aquí queda solo la Campana.
 * Desde la spec 12 también lleva las acciones de arriba de la pantalla, y en escritorio no ocupa
 * alto: se superpone a la fila del título (AppShell.css).
 */
export function TopBar({ showBell, actionsRef }: TopBarProps) {
  return (
    <header className="shell__topbar">
      <Link className="shell__brand" to="/" aria-label={COMMON.brandLink}>
        <BrandLogo />
      </Link>
      {/* Acciones de arriba (spec 12): en celular, en la fila del logo; en escritorio, a la altura
          del título de la pantalla. El hueco de la pantalla va aparte de la Campana porque React no
          debe mezclar sus propios hijos con los de un portal. */}
      <div className="shell__actions">
        <div className="shell__page-actions" ref={actionsRef} />
        {showBell ? (
          <div className="shell__bell">
            <BellSlot />
          </div>
        ) : null}
      </div>
    </header>
  );
}
