import { useEffect, useRef } from 'react';
import type { DetailFeedback } from '../../hooks/execution/useTaskDetail';
import { TASK_DETAIL } from '../../copy/execution';
import { Button } from '../Button/Button';
import { Notice } from '../Notice/Notice';

interface FeedbackNoticeProps {
  feedback: DetailFeedback;
  onRetry: (action: 'save' | 'confirm') => void;
}

/**
 * Resultado de la última acción como Aviso (DESIGN.md §7.7): lima y con marca de verificación si salió
 * bien («Avance guardado», «Completaste la tarea»), rojo y `role="alert"` si falló, con «Reintentar».
 * Se acerca a la vista porque en celular el resultado nace arriba y el botón está abajo.
 */
export function FeedbackNotice({ feedback, onRetry }: FeedbackNoticeProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollIntoView?.({ block: 'nearest' });
  }, [feedback]);

  const failed = feedback.kind === 'error';
  const { retry } = feedback;
  return (
    <div ref={ref}>
      <Notice
        tone={failed ? 'red' : 'lime'}
        icon={failed ? 'alert' : 'check'}
        role={failed ? 'alert' : 'status'}
        title={feedback.title}
        action={
          retry ? (
            <Button variant="secondary" onClick={() => onRetry(retry)}>
              {TASK_DETAIL.buttons.retry}
            </Button>
          ) : undefined
        }
      >
        {feedback.text}
      </Notice>
    </div>
  );
}
