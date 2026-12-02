import type { ReactNode } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../app/authContext';
import { useServices } from '../../app/servicesContext';
import { COMMON } from '../copy/common';
import { BellSlot } from './BellSlot';
import { StudentNoticesProvider } from './StudentNoticesProvider';
import './AppShell.css';

interface NavItem {
  to: string;
  label: string;
}

/** Navegación por perfil (spec 01 §2). «Salir» no es un enlace y va aparte. */
const ADMIN_NAV: NavItem[] = [
  { to: '/tablero', label: COMMON.nav.board },
  { to: '/estudiantes', label: COMMON.nav.students },
  { to: '/cuenta', label: COMMON.nav.account },
];

const STUDENT_NAV: NavItem[] = [
  { to: '/mis-tareas', label: COMMON.nav.myTasks },
  { to: '/cuenta', label: COMMON.nav.account },
];

/**
 * Marco de toda pantalla con sesión (DESIGN.md §6, spec 01 §2): enlace para saltar al contenido,
 * encabezado con marca, navegación y, solo para estudiantes, la Campana; y un único `<main>`.
 * Las pantallas se pintan dentro con `<Outlet />`.
 */
export function AppShell({ children }: { children?: ReactNode }) {
  const { profile, signOut } = useAuth();
  const { dataSource, notices } = useServices();
  // RequireAuth garantiza el perfil; sin él no hay nada que dibujar.
  if (profile === null) return null;

  const isStudent = profile.role === 'student';
  const items = isStudent ? STUDENT_NAV : ADMIN_NAV.filter(
    (item) => dataSource === 'memory' || item.to !== '/estudiantes',
  );

  const shell = (
    <div className="shell">
      <a className="shell__skip" href="#contenido">
        {COMMON.skipToContent}
      </a>
      <header className="shell__header">
        <div className="shell__header-inner">
          <div className="shell__bar">
            <Link className="shell__brand" to="/">
              {COMMON.brand}
            </Link>
            {/* Campana y contador: solo estudiantes con el backend de avisos habilitado (R23.5, R26). */}
            {isStudent && notices ? (
              <div className="shell__bell">
                <BellSlot />
              </div>
            ) : null}
          </div>
          <nav className="shell__nav" aria-label={COMMON.nav.label}>
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => (isActive ? 'shell__link shell__link--active' : 'shell__link')}
              >
                {item.label}
              </NavLink>
            ))}
            <button className="shell__link shell__signout" type="button" onClick={() => void signOut()}>
              {COMMON.nav.signOut}
            </button>
          </nav>
        </div>
      </header>
      {/* tabIndex -1: el enlace «Saltar al contenido» puede mandar el foco aquí. */}
      <main className="shell__main" id="contenido" tabIndex={-1}>
        {children ?? <Outlet />}
      </main>
    </div>
  );

  // El Panel de avisos lo abren la Campana (encabezado) y la Señal de urgencia (página): los dos
  // comparten estado, así que el proveedor envuelve todo el marco.
  return isStudent && notices
    ? <StudentNoticesProvider repository={notices}>{shell}</StudentNoticesProvider>
    : shell;
}
