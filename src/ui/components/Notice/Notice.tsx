import type { ReactNode } from 'react';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/Icon';
import './Notice.css';

/**
 * Color del borde izquierdo Y del icono (D-16): lima (`--color-ejecucion`), ámbar, rojo,
 * gris (`--color-borde-control`) o morado (`--color-accion`). DESIGN.md §7.7.
 */
export type NoticeTone = 'lime' | 'amber' | 'red' | 'gray' | 'purple';

interface NoticeProps {
  tone: NoticeTone;
  icon: IconName;
  /** Sin título el aviso es una sola línea de texto (los mensajes de «hecho» que son una frase). */
  title?: string;
  /** Hora arriba del aviso en el Panel de avisos: «Hoy · 09:42». */
  time?: string;
  /** `alert` para vencida y errores; `status` para el resto (§7.7). */
  role?: 'status' | 'alert';
  /** Botón de acción, p. ej. «Reintentar» en el error al guardar. */
  action?: ReactNode;
  children?: ReactNode;
}

/** Aviso (DESIGN.md §7.7): borde izquierdo de 6 px, icono del mismo color, título y texto. */
export function Notice({ tone, icon, title, time, role = 'status', action, children }: NoticeProps) {
  return (
    <div className={`notice notice--${tone}${title ? '' : ' notice--plain'}`} role={role}>
      <Icon name={icon} className="notice__icon" />
      <div className="notice__body">
        {time ? <p className="notice__time">{time}</p> : null}
        {title ? <p className="notice__title">{title}</p> : null}
        {children ? <div className="notice__text">{children}</div> : null}
        {action ? <div className="notice__action">{action}</div> : null}
      </div>
    </div>
  );
}
