import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { Icon, Notice } from '../../../components';
import { NOTICES_PANEL } from '../../../copy/notices';
// Encabezado y botón de cerrar con las clases del panel real.
import '../../../components/notices/NoticesPanel.css';
import type { LabNotice } from './labData';
import { LabNoticeSkeletons } from './LabNoticeSkeletons';
import { usePresence } from './usePresence';
import { useSimulatedLoad } from './useSimulatedLoad';

/** Lo que tarda en «llegar» la lista de avisos (antes de la cámara lenta). */
const LOAD_MS = 900;

interface LabNoticesPanelProps {
  open: boolean;
  notices: readonly LabNotice[];
  slowMotion: number;
  onClose: () => void;
}

/**
 * Se monta en cada apertura del panel, así que cada vez empieza cargando: esqueletos con forma de
 * aviso y, al llegar los datos, los avisos entran subiendo en orden.
 */
function LabNoticesList({ notices, slowMotion }: { notices: readonly LabNotice[]; slowMotion: number }) {
  const loading = useSimulatedLoad(LOAD_MS * slowMotion);
  if (loading) return <LabNoticeSkeletons />;
  return (
    <ul className="lab-panel__list">
      {notices.map((notice, index) => (
        // `--i` ordena el escalonado de entrada (brandboard §10: «entrar subiendo, en orden»).
        <li key={notice.id} style={{ '--i': index } as CSSProperties}>
          <Notice tone={notice.tone} icon={notice.icon} title={notice.title} time={notice.time}>
            {notice.text}
          </Notice>
        </li>
      ))}
    </ul>
  );
}

/**
 * Réplica del Panel de avisos para probar su movimiento. El panel real es un `<dialog>` nativo que
 * se cierra en el acto; para la salida animada habrá que retrasar `close()` hasta `animationend`
 * (o usar `@starting-style` y `allow-discrete` donde el navegador lo soporte). Aquí basta un div.
 */
export function LabNoticesPanel({ open, notices, slowMotion, onClose }: LabNoticesPanelProps) {
  const presence = usePresence(open);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!open) return;
    // `preventScroll`: al abrir, el panel todavía está fuera del marco (translateX(100%)). Un
    // `focus()` normal hacía que el navegador desplazara el marco para mostrar el título: se movía
    // toda la interfaz y la entrada no se veía deslizar. El panel real también enfoca el título.
    titleRef.current?.focus({ preventScroll: true });
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open, onClose]);

  if (!presence.mounted) return null;
  return (
    <>
      <div className="lab-backdrop" data-phase={presence.phase} onClick={onClose} aria-hidden="true" />
      <div
        className="lab-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lab-panel-title"
        data-phase={presence.phase}
        onAnimationEnd={presence.onAnimationEnd}
      >
        <div className="notices-panel__header">
          <h2 className="notices-panel__title" id="lab-panel-title" tabIndex={-1} ref={titleRef}>
            {NOTICES_PANEL.title}
          </h2>
          <button className="notices-panel__close" type="button" onClick={onClose} aria-label={NOTICES_PANEL.close}>
            <Icon name="close" size={24} />
          </button>
        </div>
        <LabNoticesList notices={notices} slowMotion={slowMotion} />
      </div>
    </>
  );
}
