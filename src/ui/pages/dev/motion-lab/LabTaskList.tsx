import type { MouseEvent } from 'react';
import { groupForBoard } from '../../../../domain';
import type { Task } from '../../../../domain';
import { Button, PageHeading } from '../../../components';
import { StudentTaskGroups } from '../../../components/tasks-student/StudentTaskGroups';
import { MY_TASKS } from '../../../copy/execution';
import { LabSkeletonList } from './LabSkeletonList';

interface LabTaskListProps {
  tasks: readonly Task[];
  now: Date;
  timeZone: string;
  loading: boolean;
  /** Cambia en cada carga para volver a montar la lista y repetir la entrada escalonada. */
  loadCount: number;
  onReload: () => void;
  onOpen: (taskId: string) => void;
}

/**
 * «Mis tareas» con las Franjas reales. Las Franjas son `<Link>` a `/tareas/:id`, que en el
 * laboratorio no existe: el clic se intercepta en captura (antes que el `onClick` del Link, que
 * respeta `defaultPrevented`) y abre el detalle dentro del marco.
 */
export function LabTaskList({ tasks, now, timeZone, loading, loadCount, onReload, onOpen }: LabTaskListProps) {
  function interceptStripClick(event: MouseEvent<HTMLDivElement>) {
    const link = (event.target as HTMLElement).closest('a');
    const match = link?.getAttribute('href')?.match(/^\/tareas\/(.+)$/);
    const taskId = match?.[1];
    if (!taskId) return;
    event.preventDefault();
    onOpen(taskId);
  }

  return (
    <div className="lab-list" onClickCapture={interceptStripClick}>
      <PageHeading title={MY_TASKS.title} />
      <div className="lab-list__tools">
        <Button variant="secondary" onClick={onReload} disabled={loading}>
          Simular carga
        </Button>
      </div>
      {loading ? (
        <LabSkeletonList />
      ) : (
        <div className="lab-list__groups" key={loadCount}>
          <StudentTaskGroups groups={groupForBoard(tasks, now)} now={now} timeZone={timeZone} />
        </div>
      )}
    </div>
  );
}
