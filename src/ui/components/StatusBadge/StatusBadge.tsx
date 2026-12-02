import type { TaskStatus } from '../../../domain';
import { STATUS_LABEL, dueSoonParts } from '../../copy/tasks';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/Icon';
import './StatusBadge.css';

/** Icono de cada estado (DESIGN.md §5.2). */
const STATUS_ICON: Record<TaskStatus, IconName> = {
  unassigned: 'person-off',
  pending: 'clock',
  in_progress: 'play',
  completed: 'check',
  overdue: 'alert',
};

interface StatusBadgeProps {
  status: TaskStatus;
  /**
   * Sobre un bloque morado las insignias se invierten: relleno tinta con texto del color del
   * estado (DESIGN.md §7.3).
   */
  onAccent?: boolean;
}

/** Insignia de estado: icono + texto, siempre con texto visible (principio 4, D-04). */
export function StatusBadge({ status, onAccent = false }: StatusBadgeProps) {
  return (
    <span className={`badge badge--${status}${onAccent ? ' badge--on-accent' : ''}`}>
      <Icon name={STATUS_ICON[status]} size={14} />
      {STATUS_LABEL[status]}
    </span>
  );
}

interface DueSoonBadgeProps {
  /** Minutos que faltan; el domain solo la ofrece con 30 o menos (R16.1). */
  minutes: number;
  onAccent?: boolean;
}

/**
 * Marca «Próxima: 25 min». Va en dos partes que no se cortan por dentro: si no caben en una
 * línea, «25 min» baja ENTERO a la siguiente (H-05, D-07).
 */
export function DueSoonBadge({ minutes, onAccent = false }: DueSoonBadgeProps) {
  const { label, time } = dueSoonParts(minutes);
  return (
    <span className={`badge badge--due-soon${onAccent ? ' badge--on-accent' : ''}`}>
      <Icon name="hourglass" size={14} />
      <span className="badge__parts">
        <span className="badge__part">{label}</span>
        <span className="badge__part">{time}</span>
      </span>
    </span>
  );
}

interface TaskBadgesProps {
  status: TaskStatus;
  /** null = sin marca «Próxima». */
  dueSoonMinutes: number | null;
  onAccent?: boolean;
}

/** Estado + marca «Próxima» si aplica: la fila de insignias de la Franja (DESIGN.md §7.4). */
export function TaskBadges({ status, dueSoonMinutes, onAccent }: TaskBadgesProps) {
  return (
    <span className="badges">
      <StatusBadge status={status} onAccent={onAccent} />
      {dueSoonMinutes !== null ? <DueSoonBadge minutes={dueSoonMinutes} onAccent={onAccent} /> : null}
    </span>
  );
}
