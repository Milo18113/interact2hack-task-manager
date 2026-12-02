import { STATUS_ORDER } from '../../../domain';
import type { TaskStatus } from '../../../domain';
import { BOARD } from '../../copy/board';
import { GROUP_LABEL } from '../../copy/tasks';
import './BoardIndicator.css';

interface BoardIndicatorProps {
  /** Conteo por estado de `countByStatus`, con los estados en 0 incluidos (R22). */
  counts: Record<TaskStatus, number>;
}

/**
 * Indicador del tablero de cumplimiento (DESIGN.md §7.11): una celda por estado, en el orden de
 * R19.3. La celda de Vencidas se rellena con 1 o más; con 0 es una celda normal. El estado no
 * depende solo del color: cada celda lleva su nombre y su número en texto.
 */
export function BoardIndicator({ counts }: BoardIndicatorProps) {
  return (
    <ul className="board-indicator" role="list" aria-label={BOARD.summaryLabel}>
      {STATUS_ORDER.map((status) => {
        const isAlert = status === 'overdue' && counts[status] > 0;
        return (
          <li
            key={status}
            className={`board-indicator__cell${isAlert ? ' board-indicator__cell--alert' : ''}`}
          >
            <span className="board-indicator__count">{counts[status]}</span>
            <span className="board-indicator__label">{GROUP_LABEL[status]}</span>
          </li>
        );
      })}
    </ul>
  );
}
