import { useMemo } from 'react';
import { countByStatus, groupForBoard } from '../../../domain';
import type { Task } from '../../../domain';
import { BoardIndicator } from './BoardIndicator';
import { BoardSection } from './BoardSection';
import './BoardView.css';

interface BoardViewProps {
  tasks: Task[];
  now: Date;
  timeZone: string;
}

/**
 * El tablero con datos: Indicador y secciones. Los conteos y los grupos salen del mismo domain
 * y de la misma lista, así nunca difieren (spec E4, casos borde). No pide datos: `BoardPage`
 * se los pasa, lo que permite probarlo con cualquier lista.
 */
export function BoardView({ tasks, now, timeZone }: BoardViewProps) {
  const counts = useMemo(() => countByStatus(tasks, now), [tasks, now]);
  const groups = useMemo(() => groupForBoard(tasks, now), [tasks, now]);
  return (
    <>
      <BoardIndicator counts={counts} />
      <div className="board-view__sections">
        {groups.map((group) => (
          <BoardSection
            key={group.status}
            status={group.status}
            tasks={group.tasks}
            now={now}
            timeZone={timeZone}
          />
        ))}
      </div>
    </>
  );
}
