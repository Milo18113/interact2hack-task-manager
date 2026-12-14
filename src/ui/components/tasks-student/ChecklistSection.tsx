import type { CSSProperties } from 'react';
import type { Progress, Step } from '../../../domain';
import { progressLabel } from '../../copy/tasks';
import { ChecklistItem } from '../ChecklistItem/ChecklistItem';

interface ChecklistSectionProps {
  steps: readonly Step[];
  /** Avance con lo marcado en pantalla: «2 de 5 pasos». */
  progress: Progress;
  /** Administrador, tarea completada o archivada: casillas deshabilitadas (R12.3, R11.3). */
  readOnly: boolean;
  onToggle: (stepId: string, checked: boolean) => void;
}

/** Checklist compartido (R10): el avance en texto arriba y un Ítem por paso (DESIGN.md §7.5). */
export function ChecklistSection({ steps, progress, readOnly, onToggle }: ChecklistSectionProps) {
  return (
    <section className="detail-section">
      <h2 className="detail-section__title">{progressLabel(progress)}</h2>
      <ol className="checklist">
        {steps.map((step, index) => (
          // `--paso`: orden de la cascada lima al completar la tarea (TaskDetail.css, spec 12).
          <li key={step.id} style={{ '--paso': index } as CSSProperties}>
            <ChecklistItem
              number={step.order}
              text={step.text}
              checked={step.checked}
              readOnly={readOnly}
              onChange={(checked) => onToggle(step.id, checked)}
            />
          </li>
        ))}
      </ol>
    </section>
  );
}
