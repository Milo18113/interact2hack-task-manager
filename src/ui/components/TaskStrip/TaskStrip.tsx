import { useId } from 'react';
import { Link } from 'react-router-dom';
import {
  computeProgress,
  computeStatus,
  formatTime,
  isDueSoon,
  minutesUntilDue,
  relativeDay,
} from '../../../domain';
import type { Task } from '../../../domain';
import {
  NO_ASSIGNEES,
  STATUS_LABEL,
  assigneesLabel,
  boardDueLabel,
  confirmedByLabel,
  dueSoonParts,
  progressLabel,
  relativeDayLabel,
} from '../../copy/tasks';
import { canUseViewTransitions, markTransition } from '../../motion/screenTransition';
import { Icon } from '../Icon/Icon';
import { TaskBadges } from '../StatusBadge/StatusBadge';
import './TaskStrip.css';

interface TaskStripProps {
  task: Task;
  /** La hora con la que se calcula todo (viene del Clock, no de `new Date()`). */
  now: Date;
  timeZone: string;
  /** `board`: administrador, con el avance en la fecha («Mañana (2 de 5)»). `student`: lista del estudiante. */
  variant: 'student' | 'board';
  /** Por defecto `/tareas/:id`, el detalle (spec 01 §1). */
  to?: string;
}

/**
 * Franja de tarea (DESIGN.md §7.4): el renglón de una lista, para el estudiante y para el tablero.
 * Es un `<a href>` real (D-13) y su nombre accesible es el título (H-11); el resto de datos se
 * lee como descripción.
 */
export function TaskStrip({ task, now, timeZone, variant, to }: TaskStripProps) {
  const titleId = useId();
  const descriptionId = useId();

  const status = computeStatus(task, now);
  const dueSoonMinutes = isDueSoon(task, now) ? minutesUntilDue(task, now) : null;
  const progress = computeProgress(task);
  const day = relativeDay(task.dueAt, now, timeZone, status);
  const dueLabel = variant === 'board' ? boardDueLabel(day, progress) : relativeDayLabel(day);
  const time = formatTime(task.dueAt, timeZone);
  const percent = progress.total === 0 ? 0 : Math.round((progress.checked / progress.total) * 100);

  const names = task.assignees.map((assignee) => assignee.name);
  let people: string;
  if (variant === 'student' && task.confirmation) {
    // La Completada del estudiante dice quién confirmó, no quiénes eran los responsables (spec 01 §4.1).
    people = confirmedByLabel(task.confirmation.by.name, formatTime(task.confirmation.at, timeZone));
  } else {
    people = names.length > 0 ? assigneesLabel(names) : NO_ASSIGNEES;
  }

  const spoken = [
    STATUS_LABEL[status],
    dueSoonMinutes !== null ? dueSoonParts(dueSoonMinutes).label + ' ' + dueSoonParts(dueSoonMinutes).time : '',
    task.place,
    people,
    `${dueLabel}, ${time}`,
    progressLabel(progress),
  ]
    .filter(Boolean)
    .join('. ');

  return (
    <Link
      to={to ?? `/tareas/${task.id}`}
      // Abrir la tarea desliza el detalle desde la derecha (spec 12); sin soporte del navegador,
      // la navegación es instantánea.
      viewTransition={canUseViewTransitions()}
      onClick={() => markTransition('adelante')}
      className={`strip strip--${status}`}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      <TaskBadges status={status} dueSoonMinutes={dueSoonMinutes} />
      <span className="strip__title" id={titleId}>
        {task.title}
      </span>
      <span className="strip__meta">
        <span className="strip__meta-line">
          <Icon name="pin" size={16} />
          {task.place}
        </span>
        <span className="strip__meta-line">
          <Icon name="people" size={16} />
          {people}
        </span>
      </span>
      <span className="strip__bar" aria-hidden="true">
        <span className="strip__bar-fill" style={{ width: `${percent}%` }} />
      </span>
      <span className="strip__due">
        <span className="strip__day">{dueLabel}</span>
        <span className="strip__time">{time}</span>
      </span>
      <Icon name="chevron" size={28} className="strip__chevron" />
      <span className="visually-hidden" id={descriptionId}>
        {spoken}
      </span>
    </Link>
  );
}
