import { useState } from 'react';
import type { ReactNode } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import type { Location } from 'react-router-dom';
import { useAuth } from '../../app/authContext';
import { ScreenCacheContext, createScreenCache } from '../../app/screenCache';
import { useServices } from '../../app/servicesContext';
import { useHistoryDirection } from '../motion/useHistoryDirection';
import { COMMON } from '../copy/common';
import { MainNav } from './MainNav';
import { StudentNoticesProvider } from './StudentNoticesProvider';
import { TopActionsSlotContext } from './TopActions';
import { TopBar } from './TopBar';
import { hidesBottomNav } from './navigation';
import './AppShell.css';

/**
 * Las listas recuerdan su scroll por ruta: al volver con «‹ Mis tareas» (una navegación nueva, no
 * «atrás») la lista queda donde estaba. El resto, por entrada del historial: un detalle o un
 * formulario nuevo empieza arriba.
 */
function scrollKey(location: Location): string {
  return LIST_ROUTES.has(location.pathname) ? location.pathname : location.key;
}

const LIST_ROUTES: ReadonlySet<string> = new Set(['/mis-tareas', '/tablero', '/estudiantes']);

/**
 * Marco de toda pantalla con sesión (DESIGN.md §6, §7.16, spec 01 §2): enlace para saltar al
 * contenido, encabezado con marca y Campana, navegación (barra inferior hasta 1024 px, sidebar
 * desde 1025 px) y un único `<main>`. Las pantallas se pintan dentro con `<Outlet />`.
 */
export function AppShell({ children }: { children?: ReactNode }) {
  const { profile, signOut } = useAuth();
  const { notices } = useServices();
  const { pathname } = useLocation();
  // Caché de pantallas de esta sesión (spec 12): se pierde al salir, porque el marco se desmonta.
  const [screenCache] = useState(createScreenCache);
  // Hueco de las acciones de arriba; las pantallas mandan ahí sus botones (TopActions).
  const [actionsSlot, setActionsSlot] = useState<HTMLElement | null>(null);
  // Atrás y adelante del navegador o de Android animan en el mismo sentido que los enlaces.
  useHistoryDirection();
  // RequireAuth garantiza el perfil; sin él no hay nada que dibujar.
  if (profile === null) return null;

  const isStudent = profile.role === 'student';

  const shell = (
    // `data-bottom-nav` lo lee el CSS: en el detalle y los formularios la barra inferior se oculta
    // en celular y el `main` deja de reservarle espacio.
    <div className="shell" data-bottom-nav={hidesBottomNav(pathname) ? 'hidden' : 'shown'}>
      {/* Cada pantalla nueva empieza arriba y al volver se recupera el scroll: sin esto, abrir una
          tarea del final de la lista mostraba el detalle a media página (spec 12). */}
      <ScrollRestoration getKey={scrollKey} />
      <a className="shell__skip" href="#contenido">
        {COMMON.skipToContent}
      </a>
      <TopBar showBell={isStudent && notices !== null} actionsRef={setActionsSlot} />
      <MainNav profile={profile} onSignOut={() => void signOut()} />
      {/* tabIndex -1: el enlace «Saltar al contenido» puede mandar el foco aquí. */}
      <main className="shell__main" id="contenido" tabIndex={-1}>
        <ScreenCacheContext.Provider value={screenCache}>
          <TopActionsSlotContext.Provider value={actionsSlot}>{children ?? <Outlet />}</TopActionsSlotContext.Provider>
        </ScreenCacheContext.Provider>
      </main>
    </div>
  );

  // El Panel de avisos lo abren la Campana (encabezado) y la Señal de urgencia (página): los dos
  // comparten estado, así que el proveedor envuelve todo el marco.
  return isStudent && notices
    ? <StudentNoticesProvider repository={notices}>{shell}</StudentNoticesProvider>
    : shell;
}
