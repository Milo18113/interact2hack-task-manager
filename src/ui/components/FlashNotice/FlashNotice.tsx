import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Notice } from '../Notice/Notice';

export interface FlashMessage {
  /** Opcional: los mensajes de una sola frase no llevan título. */
  title?: string;
  text: string;
}

/**
 * Estado de navegación que lleva un aviso «hecho» a la pantalla siguiente:
 * `navigate('/tablero', { state: flashState({ text: 'Creaste «Check-in».' }) })`.
 * La pantalla de destino muestra `<FlashNotice />` y la spec 01 dice cuál es el texto.
 */
export function flashState(flash: FlashMessage): { flash: FlashMessage } {
  return { flash };
}

function readFlash(state: unknown): FlashMessage | null {
  if (typeof state !== 'object' || state === null || !('flash' in state)) return null;
  const flash = (state as { flash: unknown }).flash;
  if (typeof flash !== 'object' || flash === null || !('text' in flash)) return null;
  return flash as FlashMessage;
}

/**
 * Aviso «hecho» recibido por navegación (DESIGN.md §7.7, lima con marca de verificación).
 * Lee el mensaje al montarse y borra el estado del historial, para que recargar la página no
 * lo repita.
 */
export function FlashNotice() {
  const location = useLocation();
  const navigate = useNavigate();
  const [flash] = useState(() => readFlash(location.state));
  const { pathname, search, hash } = location;

  useEffect(() => {
    if (flash) navigate(`${pathname}${search}${hash}`, { replace: true, state: null });
  }, [flash, navigate, pathname, search, hash]);

  if (!flash) return null;
  return (
    <Notice tone="lime" icon="check" title={flash.title}>
      {flash.text}
    </Notice>
  );
}
