import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useServices } from '../../app/servicesContext';
import type { NoticeRepository } from '../../application/ports';
import type { Notice } from '../../domain';
import { isUnread } from '../../domain';
import { NoticesPanel } from '../components/notices/NoticesPanel';
import { TICK_MS } from '../hooks/execution/useNow';
import { StudentNoticesContext } from './studentNoticesContext';
import type { StudentNoticesValue } from './studentNoticesContext';

/** Sincroniza los avisos por hora (R23.2, R23.3) y lee la lista del estudiante, del más reciente al más antiguo. */
async function readNotices(repository: NoticeRepository): Promise<Notice[]> {
  await repository.syncTimeNotices();
  return repository.listMine();
}

/**
 * Estado de los avisos del estudiante. La Campana (encabezado) y la Señal de urgencia («Mis
 * tareas») abren el MISMO Panel de avisos (R27.5), así que comparten lista, contador y apertura.
 * AppShell lo monta solo para estudiantes: un administrador no tiene avisos (R23.5).
 *
 * Sincroniza los avisos que dependen de la hora (próxima a vencer y vencida, R23.2 y R23.3) al
 * abrir y cada 30 s mientras la herramienta está abierta; la base los crea una sola vez.
 */
export function StudentNoticesProvider({ children }: { children: ReactNode }) {
  const { notices: repository } = useServices();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [status, setStatus] = useState<StudentNoticesValue['status']>('loading');
  const [isOpen, setOpen] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);
  // Si dos lecturas se cruzan (el reloj y «marcar leídos»), solo la última escribe el estado.
  const latest = useRef(0);

  const refresh = useCallback(async (): Promise<void> => {
    const ticket = ++latest.current;
    try {
      const list = await readNotices(repository);
      if (ticket !== latest.current) return;
      setNotices(list);
      setStatus('ready');
    } catch {
      // Un fallo de red no borra los avisos que ya se ven; solo marca error si nunca cargaron.
      if (ticket === latest.current) setStatus((previous) => (previous === 'ready' ? previous : 'error'));
    }
  }, [repository]);

  // El mismo trabajo que `refresh`, escrito dentro del efecto: así `setState` ocurre después de
  // esperar al port y no de forma síncrona en el efecto (react-hooks/set-state-in-effect).
  useEffect(() => {
    let active = true;
    const sync = async (): Promise<void> => {
      const ticket = ++latest.current;
      try {
        const list = await readNotices(repository);
        if (!active || ticket !== latest.current) return;
        setNotices(list);
        setStatus('ready');
      } catch {
        if (active && ticket === latest.current) setStatus((previous) => (previous === 'ready' ? previous : 'error'));
      }
    };
    void sync();
    const id = setInterval(() => void sync(), TICK_MS);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [repository]);

  const openPanel = useCallback(
    (trigger: HTMLElement | null): void => {
      triggerRef.current = trigger;
      setOpen(true);
      // R26.4: al consultar los avisos quedan leídos. Si falla, el contador sigue y se reintenta al reabrir.
      void repository
        .markAllRead()
        .then(refresh)
        .catch(() => undefined);
    },
    [repository, refresh],
  );

  const closePanel = useCallback((): void => setOpen(false), []);

  const value = useMemo<StudentNoticesValue>(
    () => ({
      notices,
      unreadCount: notices.filter(isUnread).length,
      status,
      isOpen,
      openPanel,
      closePanel,
      refresh,
    }),
    [notices, status, isOpen, openPanel, closePanel, refresh],
  );

  return (
    <StudentNoticesContext.Provider value={value}>
      {children}
      <NoticesPanel open={isOpen} notices={notices} onClose={closePanel} triggerRef={triggerRef} />
    </StudentNoticesContext.Provider>
  );
}
