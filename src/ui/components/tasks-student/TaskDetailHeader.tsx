import { Link } from 'react-router-dom';
import { computeStatus, formatTime, isDueSoon, minutesUntilDue, relativeDay } from '../../../domain';
import type { Task } from '../../../domain';
import { TASK_DETAIL } from '../../copy/execution';
import { NO_ASSIGNEES, assigneesLabel, relativeDayLabel } from '../../copy/tasks';
import { canUseViewTransitions, markTransition } from '../../motion/screenTransition';
import { PageHeading } from '../PageHeading/PageHeading';
import { Icon } from '../Icon/Icon';
import { TaskBadges } from '../StatusBadge/StatusBadge';

interface TaskDetailHeaderProps {
  task: Task;
  now: Date;
  timeZone: string;
  /** El estudiante vuelve a «Mis tareas»; el administrador, al «Tablero» (spec 01 §4.3 y §5.2). */
  back: { to: string; label: string };
}

/**
 * Encabezado del detalle (DESIGN.md §7.6): insignias, título y, debajo, lugar, fecha en palabras con
 * la hora («Hoy · 10:00») y responsables. El estado se calcula con la hora del Clock (R9).
 */
export function TaskDetailHeader({ task, now, timeZone, back }: TaskDetailHeaderProps) {
  const status = computeStatus(task, now);
  const dueSoonMinutes = isDueSoon(task, now) ? minutesUntilDue(task, now) : null;
  const day = relativeDayLabel(relativeDay(task.dueAt, now, timeZone, status));
  const names = task.assignees.map((assignee) => assignee.name);

  return (
    <header className="detail-header">
      {/* Volver desliza el detalle hacia la derecha y deja ver la lista (spec 12). */}
      <Link className="detail-header__back" to={back.to} viewTransition={canUseViewTransitions()} onClick={() => markTransition('atras')}>
        {back.label}
      </Link>
      <TaskBadges status={status} dueSoonMinutes={dueSoonMinutes} />
      <PageHeading title={task.title} />
      <ul className="detail-header__meta">
        <li>
          <Icon name="pin" size={16} />
          {task.place}
        </li>
        <li>
          <Icon name="clock" size={16} />
          {`${day} · ${formatTime(task.dueAt, timeZone)}`}
        </li>
        <li>
          <Icon name="people" size={16} />
          {names.length > 0 ? `${TASK_DETAIL.assignees} ${assigneesLabel(names)}` : NO_ASSIGNEES}
        </li>
      </ul>
      {task.description.trim() ? (
        <div className="detail-header__description">
          <h2 className="detail-section__title">{TASK_DETAIL.description}</h2>
          <p>{task.description}</p>
        </div>
      ) : null}
    </header>
  );
}
