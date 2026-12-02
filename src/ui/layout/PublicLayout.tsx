import type { ReactNode } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo/BrandLogo';
import { COMMON } from '../copy/common';
import './PublicLayout.css';

/**
 * Marco de las pantallas sin sesión (ingresar, recuperar, restablecer) y de los estados que
 * ocurren antes de saber quién es el usuario. Una columna centrada y un único `<main>`.
 * Se usa como ruta de diseño (`<Outlet />`) o envolviendo contenido (`children`).
 */
export function PublicLayout({ children }: { children?: ReactNode }) {
  return (
    <div className="public">
      <a className="public__skip" href="#contenido">
        {COMMON.skipToContent}
      </a>
      <header className="public__header">
        <Link className="public__brand" to="/" aria-label={COMMON.brandLink}>
          <BrandLogo />
        </Link>
      </header>
      <main className="public__main" id="contenido" tabIndex={-1}>
        {children ?? <Outlet />}
      </main>
    </div>
  );
}
