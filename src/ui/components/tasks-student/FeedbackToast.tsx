import { useEffect, useState } from 'react';
import type { AnimationEvent } from 'react';
import type { DetailFeedback } from '../../hooks/execution/useTaskDetail';
import { Notice } from '../Notice/Notice';

/** Tiempo en pantalla antes de salir (aprobado en el laboratorio, L-05). */
const VISIBLE_MS = 3200;
/**
 * Respaldo por si `animationend` no llega (movimiento reducido, pestaña en segundo plano): pasado
 * este tiempo desde que empieza la salida, el aviso se quita igual.
 */
const EXIT_FALLBACK_MS = 600;

interface FeedbackToastProps {
  feedback: DetailFeedback;
}

/**
 * Aviso de éxito del detalle («Avance guardado», «Completaste la tarea») flotando sobre la barra de
 * acción, donde el estudiante tiene el pulgar y la vista (L-05). Entra y sale con el barrido de la
 * marca y se va solo. Los toques lo atraviesan para no tapar los últimos pasos. Los errores no van
 * aquí: llevan «Reintentar» y se quedan arriba, en FeedbackNotice.
 *
 * El dueño lo monta con un `key` nuevo en cada resultado, así cada guardado repite el barrido.
 */
export function FeedbackToast({ feedback }: FeedbackToastProps) {
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setLeaving(true), VISIBLE_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => setGone(true), EXIT_FALLBACK_MS);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  function onAnimationEnd(event: AnimationEvent<HTMLDivElement>) {
    if (leaving && event.target === event.currentTarget) setGone(true);
  }

  if (gone) return null;
  return (
    <div className="feedback-toast" data-leaving={leaving ? '' : undefined} onAnimationEnd={onAnimationEnd}>
      <div className="feedback-toast__inner">
        <Notice tone="lime" icon="check" role="status" title={feedback.title}>
          {feedback.text}
        </Notice>
      </div>
    </div>
  );
}
