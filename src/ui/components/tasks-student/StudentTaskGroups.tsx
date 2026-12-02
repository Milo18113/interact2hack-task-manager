import { useId } from 'react';
import type { TaskGroup } from '../../../domain';
import { groupTitle } from '../../copy/tasks';
import { TaskStrip } from '../TaskStrip/TaskStrip';
import './StudentTaskGroups.css';

interface StudentTaskGroupsProps {
  /** Ya agrupados y ordenados por el domain (R18.2, R18.3, R19.3, R20). */
  groups: readonly TaskGroup[];
  now: Date;
  timeZone: string;
}

/** Un grupo de la lista del estudiante: título con su conteo y sus Franjas (spec 01 §4.1). */
function StudentTaskGroup({ group, now, timeZone }: { group: TaskGroup; now: Date; timeZone: string }) {
  const titleId = useId();
  return (
    <section className="task-group" aria-labelledby={titleId}>
      <h2 className="task-group__title" id={titleId}>
        {groupTitle(group.status, group.tasks.length)}
      </h2>
      <ul className="task-group__list">
        {group.tasks.map((task) => (
          <li key={task.id}>
            <TaskStrip task={task} now={now} timeZone={timeZone} variant="student" />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Grupos por estado en el orden de R19.3: vencidas primero, completadas al final. */
export function StudentTaskGroups({ groups, now, timeZone }: StudentTaskGroupsProps) {
  return (
    <div className="task-groups">
      {groups.map((group) => (
        <StudentTaskGroup key={group.status} group={group} now={now} timeZone={timeZone} />
      ))}
    </div>
  );
}
