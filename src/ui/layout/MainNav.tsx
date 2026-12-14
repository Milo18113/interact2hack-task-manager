import { Link, useLocation } from 'react-router-dom';
import type { UserProfile } from '../../domain/user/User';
import { Icon } from '../components';
import { COMMON } from '../copy/common';
import { navCurrent, navDestinations } from './navigation';

interface MainNavProps {
  profile: UserProfile;
  onSignOut: () => void;
}

/**
 * Navegación principal (DESIGN.md §7.16). Es UN solo `<nav>` en el DOM y el CSS lo convierte en
 * barra de pestañas inferior (hasta 1024 px, solo íconos) o en sidebar fijo (desde 1025 px, con
 * texto). Así no hay dos navegaciones en el árbol de accesibilidad. El texto de cada destino
 * siempre existe: en celular queda oculto a la vista pero es el nombre accesible del enlace.
 * `aria-current` marca el destino activo: «page» en su pantalla y «true» en las pantallas de su
 * sección (navCurrent), con la misma apariencia.
 */
export function MainNav({ profile, onSignOut }: MainNavProps) {
  const { pathname } = useLocation();
  return (
    <nav className="shell__nav" aria-label={COMMON.nav.label}>
      <ul className="shell__nav-list">
        {navDestinations(profile.role).map((destination) => (
          <li key={destination.to}>
            <Link to={destination.to} className="shell__link" aria-current={navCurrent(destination, pathname)}>
              <Icon name={destination.icon} size={24} />
              <span className="shell__label">{destination.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      {/* Solo se ve en el sidebar: quién tiene la sesión abierta, encima de «Salir» (spec 12). En
          celular el nombre ya está en «Mi cuenta» y «Salir» vive ahí. */}
      <div className="shell__account">
        <p className="shell__user">
          <span className="shell__user-name">{profile.name}</span>
          <span className="shell__user-role">{COMMON.nav.roles[profile.role]}</span>
        </p>
        <button className="shell__link shell__signout" type="button" onClick={onSignOut}>
          <Icon name="sign-out" size={24} />
          <span className="shell__label">{COMMON.nav.signOut}</span>
        </button>
      </div>
    </nav>
  );
}
