import { matchPath } from 'react-router-dom';
import type { Role } from '../../domain/user/User';
import type { IconName } from '../components';
import { COMMON } from '../copy/common';

export interface NavDestination {
  to: string;
  label: string;
  icon: IconName;
}

/**
 * Destinos de la navegación por perfil (spec 01 §2). «Salir» no es un destino: es una acción y
 * va aparte (pie del sidebar en escritorio, dentro de «Mi cuenta» en celular).
 */
const DESTINATIONS: Record<Role, readonly NavDestination[]> = {
  admin: [
    { to: '/tablero', label: COMMON.nav.board, icon: 'board' },
    { to: '/estudiantes', label: COMMON.nav.students, icon: 'people' },
    { to: '/cuenta', label: COMMON.nav.account, icon: 'person' },
  ],
  student: [
    { to: '/mis-tareas', label: COMMON.nav.myTasks, icon: 'list' },
    { to: '/cuenta', label: COMMON.nav.account, icon: 'person' },
  ],
};

export function navDestinations(role: Role): readonly NavDestination[] {
  return DESTINATIONS[role];
}

/**
 * Pantallas de profundidad (el detalle de una tarea y los formularios): en ellas la barra
 * inferior se oculta en celular y tablet. Ahí manda la acción de la pantalla (la barra fija de
 * «Guardar avance», H-19) y se vuelve con su enlace «‹ …». Un solo lugar para esta lista.
 */
const BOTTOM_NAV_HIDDEN_ROUTES = [
  '/tareas/:id',
  '/tareas/nueva',
  '/tareas/:id/editar',
  '/estudiantes/nuevo',
  '/estudiantes/:id/editar',
] as const;

export function hidesBottomNav(pathname: string): boolean {
  return BOTTOM_NAV_HIDDEN_ROUTES.some((pattern) => matchPath({ path: pattern, end: true }, pathname) !== null);
}
