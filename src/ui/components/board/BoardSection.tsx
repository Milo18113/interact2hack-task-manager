import { useId } from 'react';
import type { Task, TaskStatus } from '../../../domain';
import { groupTitle } from '../../copy/tasks';
import { TaskStrip } from '../TaskStrip/TaskStrip';
import './BoardSection.css';

interface BoardSectionProps {
  status: TaskStatus;
  /** Ya ordenadas según R20 por `groupForBoard`. */
  tasks: Task[];
  now: Date;
  timeZone: string;
}

/**
 * Un grupo del tablero (DESIGN.md §6): título «Vencidas · 1» en `--texto-kicker` y
 * `--color-accion`, y sus franjas en una cuadrícula de 1, 2 o 3 columnas según el ancho.
 * El grupo vacío no se dibuja: `groupForBoard` ya no lo devuelve (DESIGN.md §7.15).
 */
export function BoardSection({ status, tasks, now, timeZone }: BoardSectionProps) {
  const titleId = useId();
  return (
    <section className="board-section" aria-labelledby={titleId}>
      <h2 className="board-section__title" id={titleId}>
        {groupTitle(status, tasks.length)}
      </h2>
      <ul className="board-section__grid" role="list">
        {tasks.map((task) => (
          <li className="board-section__item" key={task.id}>
            <TaskStrip task={task} now={now} timeZone={timeZone} variant="board" />
          </li>
        ))}
      </ul>
    </section>
  );
}
