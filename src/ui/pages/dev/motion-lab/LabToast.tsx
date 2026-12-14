import { useEffect, useState } from 'react';
import { Notice } from '../../../components';
import type { NoticeTone } from '../../../components/Notice/Notice';
import { usePresence } from './usePresence';

export interface LabFeedback {
  /** Cambia en cada guardado: vuelve a montar el aviso y repite el barrido. */
  key: number;
  tone: NoticeTone;
  title: string;
  text: string;
}

/** Tiempo en pantalla antes de salir; se estira con la cámara lenta para poder ver la salida. */
const VISIBLE_MS = 3200;

interface LabToastProps {
  feedback: LabFeedback;
  placement: 'flotante' | 'arriba';
  slowMotion: number;
  onDone: () => void;
}

function LabToastInstance({ feedback, placement, slowMotion, onDone }: LabToastProps) {
  const [open, setOpen] = useState(true);
  const presence = usePresence(open);

  useEffect(() => {
    const timer = window.setTimeout(() => setOpen(false), VISIBLE_MS * slowMotion);
    return () => window.clearTimeout(timer);
  }, [slowMotion]);

  useEffect(() => {
    if (!presence.mounted) onDone();
  }, [presence.mounted, onDone]);

  if (!presence.mounted) return null;
  return (
    <div
      className={`lab-toast lab-toast--${placement}`}
      data-phase={presence.phase}
      onAnimationEnd={presence.onAnimationEnd}
    >
      <Notice tone={feedback.tone} icon="check" title={feedback.title}>
        {feedback.text}
      </Notice>
    </div>
  );
}

/**
 * Aviso «hecho» con el barrido de la marca: `clip-path` de izquierda a derecha con `--i2h-ease-wipe`.
 * Entra el borde lima primero y después el texto, como si la barra se «escribiera».
 */
export function LabToast(props: LabToastProps) {
  return <LabToastInstance key={props.feedback.key} {...props} />;
}
