import type { ReactNode } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../app/authContext';
import { useServices } from '../../app/servicesContext';
import { COMMON } from '../copy/common';
import { MainNav } from './MainNav';
import { StudentNoticesProvider } from './StudentNoticesProvider';
import { TopBar } from './TopBar';
import { hidesBottomNav } from './navigation';
import './AppShell.css';

/**
 * Marco de toda pantalla con sesión (DESIGN.md §6, §7.16, spec 01 §2): enlace para saltar al
 * contenido, encabezado con marca y Campana, navegación (barra inferior hasta 1024 px, sidebar
 * desde 1025 px) y un único `<main>`. Las pantallas se pintan dentro con `<Outlet />`.
 */
export function AppShell({ children }: { children?: ReactNode }) {
  const { profile, signOut } = useAuth();
  const { notices } = useServices();
  const { pathname } = useLocation();
  // RequireAuth garantiza el perfil; sin él no hay nada que dibujar.
  if (profile === null) return null;

  const isStudent = profile.role === 'student';

  const shell = (
    // `data-bottom-nav` lo lee el CSS: en el detalle y los formularios la barra inferior se oculta
    // en celular y el `main` deja de reservarle espacio.
    <div className="shell" data-bottom-nav={hidesBottomNav(pathname) ? 'hidden' : 'shown'}>
      <a className="shell__skip" href="#contenido">
        {COMMON.skipToContent}
      </a>
      <TopBar showBell={isStudent && notices !== null} />
      <MainNav role={profile.role} onSignOut={() => void signOut()} />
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
