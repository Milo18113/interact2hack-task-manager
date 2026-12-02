import { createContext, useContext } from 'react';
import type { Notice } from '../../domain';

export interface StudentNoticesValue {
  /** Todos los avisos del estudiante, del más reciente al más antiguo (R26.2). */
  notices: Notice[];
  /** Los no leídos: el número de la Campana (R26.3) y la «N» de la Señal. */
  unreadCount: number;
  status: 'loading' | 'ready' | 'error';
  isOpen: boolean;
  /**
   * Abre el Panel de avisos y marca todo como leído (R26.4). `trigger` es el control que lo abrió:
   * al cerrar, el foco vuelve a él (DESIGN.md §7.10).
   */
  openPanel: (trigger: HTMLElement | null) => void;
  closePanel: () => void;
  /** Sincroniza los avisos por hora y vuelve a leer la lista. */
  refresh: () => Promise<void>;
}

export const StudentNoticesContext = createContext<StudentNoticesValue | null>(null);

export function useOptionalStudentNotices(): StudentNoticesValue | null {
  return useContext(StudentNoticesContext);
}

/** Estado compartido por la Campana, la Señal de urgencia y el Panel de avisos (R27.5). Solo estudiantes. */
export function useStudentNotices(): StudentNoticesValue {
  const value = useOptionalStudentNotices();
  if (value === null) {
    throw new Error('useStudentNotices() debe usarse dentro de <StudentNoticesProvider> (solo estudiantes).');
  }
  return value;
}
