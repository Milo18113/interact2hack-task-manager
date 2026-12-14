import { BrandLogo } from '../../../components/BrandLogo/BrandLogo';
import { Icon } from '../../../components';
import { bellAccessibleName, unreadCounterText } from '../../../copy/notices';
import '../../../layout/BellSlot.css';

interface LabTopBarProps {
  unread: number;
  onOpenNotices: () => void;
}

/** Encabezado del marco: la marca y la Campana real (sus mismas clases y textos). */
export function LabTopBar({ unread, onOpenNotices }: LabTopBarProps) {
  return (
    <header className="lab-frame__topbar">
      <BrandLogo />
      <button className="bell" type="button" aria-label={bellAccessibleName(unread)} onClick={onOpenNotices}>
        <Icon name="bell" size={24} />
        {unread > 0 ? (
          <span className="bell__count" aria-hidden="true">
            {unreadCounterText(unread)}
          </span>
        ) : null}
      </button>
    </header>
  );
}
