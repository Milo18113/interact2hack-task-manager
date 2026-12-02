import { Fragment } from 'react';
import type { UrgencySignal as UrgencySignalData } from '../../../domain';
import { urgencySignalAccessibleName } from '../../copy/notices';
import { describeUrgencySignal } from '../../copy/urgencySignal';
import { Icon } from '../Icon/Icon';
import './UrgencySignal.css';

interface UrgencySignalProps {
  signal: UrgencySignalData;
  /** Recibe el botón para que el Panel de avisos le devuelva el foco al cerrarse (R27.5). */
  onOpen: (trigger: HTMLElement) => void;
}

/**
 * Señal de urgencia (DESIGN.md §7.8): el único bloque morado de «Mis tareas». Cuenta lo urgente
 * (vencidas, próximas a vencer y nuevas sin leer) sin coronar ninguna tarea, y toda la tarjeta es
 * un botón que abre el Panel de avisos, igual que la Campana. Solo para estudiantes (R27.1).
 */
export function UrgencySignal({ signal, onOpen }: UrgencySignalProps) {
  const { phrase, detail } = describeUrgencySignal(signal);
  // Cada segmento del detalle no se corta por dentro: si no caben en una línea, el salto va entre
  // segmentos y «1 en 25 min» baja entero (H-05, D-07).
  const segments = detail.split(' · ');

  return (
    <button
      type="button"
      className="signal"
      aria-haspopup="dialog"
      aria-label={urgencySignalAccessibleName(signal)}
      onClick={(event) => onOpen(event.currentTarget)}
    >
      <span className="signal__text">
        <span className="signal__phrase">{phrase}</span>
        <span className="signal__detail">
          {segments.map((segment, index) => (
            <Fragment key={segment}>
              {index > 0 ? ' ' : null}
              <span className="signal__segment">{index < segments.length - 1 ? `${segment} ·` : segment}</span>
            </Fragment>
          ))}
        </span>
      </span>
      <Icon name="chevron" size={28} className="signal__chevron" />
    </button>
  );
}
