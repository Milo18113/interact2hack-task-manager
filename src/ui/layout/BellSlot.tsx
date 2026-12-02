import { Icon } from '../components';
import { bellAccessibleName, unreadCounterText } from '../copy/notices';
import { useStudentNotices } from './studentNoticesContext';
import './BellSlot.css';

/**
 * Campana con contador de no leídos (DESIGN.md §7.9). AppShell la dibuja solo para estudiantes,
 * dentro de `.shell__bell`. Abre el Panel de avisos, igual que la Señal de urgencia.
 */
export function BellSlot() {
  const { unreadCount, openPanel } = useStudentNotices();
  return (
    <button
      type="button"
      className="bell"
      // Marca para devolver el foco aquí cuando quien abrió el Panel (la Señal) ya no existe.
      data-notices-bell=""
      aria-haspopup="dialog"
      aria-label={bellAccessibleName(unreadCount)}
      onClick={(event) => openPanel(event.currentTarget)}
    >
      <Icon name="bell" size={24} />
      {unreadCount > 0 ? (
        // El número ya va en el nombre accesible del botón: aquí es solo visual.
        <span className="bell__count" aria-hidden="true">
          {unreadCounterText(unreadCount)}
        </span>
      ) : null}
    </button>
  );
}
