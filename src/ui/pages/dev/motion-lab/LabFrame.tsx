import { useCallback, useEffect, useState } from 'react';
import { formatTime } from '../../../../domain';
import { labNotices, labTasks } from './labData';
import { LabNoticesPanel } from './LabNoticesPanel';
import { LabTaskDetail } from './LabTaskDetail';
import { LabTaskList } from './LabTaskList';
import { LabTopBar } from './LabTopBar';
import { usePresence } from './usePresence';

/** Lo que tarda la carga simulada (antes de la cámara lenta). */
const LOAD_MS = 1400;

interface LabFrameProps {
  now: Date;
  timeZone: string;
  toastPlacement: 'flotante' | 'arriba';
  slowMotion: number;
}

/**
 * Mini app del estudiante dentro de un marco: encabezado con la Campana, «Mis tareas», el detalle
 * que entra desde la derecha y el Panel de avisos. El marco tiene `transform`, así que las barras
 * `position: fixed` de los componentes reales quedan contenidas en él y no en la ventana.
 */
export function LabFrame({ now, timeZone, toastPlacement, slowMotion }: LabFrameProps) {
  const [tasks, setTasks] = useState(() => labTasks(now));
  const [openId, setOpenId] = useState<string | null>(null);
  // El detalle se sigue dibujando durante su salida: guardamos cuál era.
  const [shownId, setShownId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadCount, setLoadCount] = useState(0);
  const [panelOpen, setPanelOpen] = useState(false);
  const [unread, setUnread] = useState(3);
  const detail = usePresence(openId !== null);

  useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => {
      setLoading(false);
      setLoadCount((count) => count + 1);
    }, LOAD_MS * slowMotion);
    return () => window.clearTimeout(timer);
  }, [loading, slowMotion]);

  const closePanel = useCallback(() => setPanelOpen(false), []);
  const shownTask = tasks.find((task) => task.id === shownId) ?? null;
  // Como en el panel real: «Hoy · 09:42» (todos los avisos de ejemplo son de hoy).
  const timeOf = (minutesAgo: number) => `Hoy · ${formatTime(new Date(now.getTime() - minutesAgo * 60_000), timeZone)}`;

  return (
    <div className="lab-frame">
      <LabTopBar
        unread={unread}
        onOpenNotices={() => {
          setPanelOpen(true);
          setUnread(0);
        }}
      />
      <div className="lab-frame__viewport">
        <section className="lab-screen lab-screen--list" data-covered={openId !== null} aria-hidden={openId !== null}>
          <LabTaskList
            tasks={tasks}
            now={now}
            timeZone={timeZone}
            loading={loading}
            loadCount={loadCount}
            onReload={() => setLoading(true)}
            onOpen={(id) => {
              setShownId(id);
              setOpenId(id);
            }}
          />
        </section>
        {detail.mounted && shownTask ? (
          <section className="lab-screen lab-screen--detail" data-phase={detail.phase} onAnimationEnd={detail.onAnimationEnd}>
            <LabTaskDetail
              key={shownTask.id}
              task={shownTask}
              now={now}
              timeZone={timeZone}
              toastPlacement={toastPlacement}
              slowMotion={slowMotion}
              onBack={() => setOpenId(null)}
              onTaskChange={(changed) => setTasks((all) => all.map((task) => (task.id === changed.id ? changed : task)))}
            />
          </section>
        ) : null}
      </div>
      {/* Fuera del viewport: el panel tapa también el encabezado, como el real. */}
      <LabNoticesPanel open={panelOpen} notices={labNotices(timeOf)} slowMotion={slowMotion} onClose={closePanel} />
    </div>
  );
}
