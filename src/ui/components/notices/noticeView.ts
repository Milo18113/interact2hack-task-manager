import type { Notice } from '../../../domain';
import type { IconName } from '../Icon/Icon';
import type { NoticeTone } from '../Notice/Notice';

/** Color e icono de cada tipo de aviso (DESIGN.md §7.7). El icono toma el color del borde (D-16). */
export interface NoticeLook {
  tone: NoticeTone;
  icon: IconName;
  /** `alert` solo para la tarea vencida; el resto se anuncia con `status` (§7.7). */
  role: 'status' | 'alert';
}

export function noticeLook(notice: Notice): NoticeLook {
  switch (notice.type) {
    case 'reopened':
    case 'assigned':
      return { tone: 'lime', icon: 'play', role: 'status' };
    case 'due_soon':
      return { tone: 'amber', icon: 'hourglass', role: 'status' };
    case 'overdue':
      return { tone: 'red', icon: 'alert', role: 'alert' };
    case 'completed_by_other':
      return { tone: 'gray', icon: 'check', role: 'status' };
    case 'time_or_place_changed':
      return { tone: 'purple', icon: notice.data.changedField === 'place' ? 'pin' : 'clock', role: 'status' };
    case 'removed':
      return { tone: 'purple', icon: 'person-off', role: 'status' };
    case 'archived':
      return { tone: 'purple', icon: 'archive', role: 'status' };
  }
}
