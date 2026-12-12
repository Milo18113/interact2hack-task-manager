import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { useServices } from '../../../app/servicesContext';
import type { Notice as NoticeEntity } from '../../../domain';
import { genericErrorMessage } from '../../copy/common';
import { NOTICES_PANEL, noticeText, noticeTimeLabel, noticeTitle } from '../../copy/notices';
import { useNow } from '../../hooks/execution/useNow';
import { Icon } from '../Icon/Icon';
import { Notice } from '../Notice/Notice';
import { ScreenState } from '../ScreenState/ScreenState';
import { noticeLook } from './noticeView';
import './NoticesPanel.css';

interface NoticesPanelProps {
  open: boolean;
  notices: readonly NoticeEntity[];
  status: 'loading' | 'ready' | 'error';
  onRetry: () => void;
  onClose: () => void;
  /** Control que abrió el Panel (la Campana o la Señal): el foco vuelve a él al cerrar. */
  triggerRef: RefObject<HTMLElement | null>;
}

/**
 * Panel de avisos (DESIGN.md §7.10): todos los avisos del evento, del más reciente al más antiguo y
 * sin paginar (R26.2). Es un `<dialog>` modal: el navegador atrapa el foco, cierra con Esc y deja
 * el resto de la página inerte. En celular ocupa toda la pantalla; en escritorio, 400 px a la derecha.
 */
export function NoticesPanel({ open, notices, status, onRetry, onClose, triggerRef }: NoticesPanelProps) {
  const { timeZone } = useServices();
  const now = useNow();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const openRef = useRef(open);
  const wasOpen = useRef(false);

  useEffect(() => {
    openRef.current = open;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // Al abrir, el foco va al título (§7.10); `showModal` lo habría puesto en «cerrar».
      titleRef.current?.focus();
    }
    if (!open && dialog.open) dialog.close();

    if (!open && wasOpen.current) {
      // El navegador devuelve el foco por su cuenta, pero Safari no enfoca los botones al tocarlos
      // y la Señal puede haber desaparecido (ya leídas las nuevas): entonces vuelve a la Campana.
      const trigger = triggerRef.current;
      const target = trigger?.isConnected
        ? trigger
        : document.querySelector<HTMLElement>('[data-notices-bell]');
      target?.focus();
    }
    wasOpen.current = open;
  }, [open, triggerRef]);

  return (
    <dialog
      ref={dialogRef}
      className="notices-panel"
      aria-labelledby="notices-panel-title"
      // Esc: el navegador cierra el diálogo y dispara `close`; solo avisamos si aún lo creemos abierto.
      onClose={() => {
        if (openRef.current) onClose();
      }}
      // Un toque en el fondo atenuado (escritorio) también lo cierra.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="notices-panel__header">
        <h2 className="notices-panel__title" id="notices-panel-title" tabIndex={-1} ref={titleRef}>
          {NOTICES_PANEL.title}
        </h2>
        <button type="button" className="notices-panel__close" aria-label={NOTICES_PANEL.close} onClick={onClose}>
          <Icon name="close" size={24} />
        </button>
      </div>
      {status === 'loading' ? (
        <ScreenState kind="loading" count={1} />
      ) : status === 'error' ? (
        <ScreenState kind="error" message={genericErrorMessage('desconocido')} onRetry={onRetry} />
      ) : notices.length === 0 ? (
        <p className="notices-panel__empty">{NOTICES_PANEL.empty}</p>
      ) : (
        <ul className="notices-panel__list">
          {notices.map((notice) => {
            const look = noticeLook(notice);
            return (
              <li key={notice.id}>
                <Notice
                  tone={look.tone}
                  icon={look.icon}
                  role={look.role}
                  title={noticeTitle(notice)}
                  time={noticeTimeLabel(notice.createdAt, now, timeZone)}
                >
                  {noticeText(notice, now, timeZone)}
                </Notice>
              </li>
            );
          })}
        </ul>
      )}
    </dialog>
  );
}
