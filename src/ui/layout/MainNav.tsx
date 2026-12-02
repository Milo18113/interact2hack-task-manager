import { NavLink } from 'react-router-dom';
import type { Role } from '../../domain/user/User';
import { Icon } from '../components';
import { COMMON } from '../copy/common';
import { navDestinations } from './navigation';

interface MainNavProps {
  role: Role;
  onSignOut: () => void;
}

/**
 * Navegación principal (DESIGN.md §7.16). Es UN solo `<nav>` en el DOM y el CSS lo convierte en
 * barra de pestañas inferior (hasta 1024 px, solo íconos) o en sidebar fijo (desde 1025 px, con
 * texto). Así no hay dos navegaciones en el árbol de accesibilidad. El texto de cada destino
 * siempre existe: en celular queda oculto a la vista pero es el nombre accesible del enlace.
 * `NavLink` pone `aria-current="page"` en el destino activo.
 */
export function MainNav({ role, onSignOut }: MainNavProps) {
  return (
    <nav className="shell__nav" aria-label={COMMON.nav.label}>
      <ul className="shell__nav-list">
        {navDestinations(role).map((destination) => (
          <li key={destination.to}>
            <NavLink to={destination.to} className="shell__link">
              <Icon name={destination.icon} size={24} />
              <span className="shell__label">{destination.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
      {/* Solo se ve en el sidebar; en celular «Salir» vive en «Mi cuenta». */}
      <button className="shell__link shell__signout" type="button" onClick={onSignOut}>
        <Icon name="sign-out" size={24} />
        <span className="shell__label">{COMMON.nav.signOut}</span>
      </button>
    </nav>
  );
}
