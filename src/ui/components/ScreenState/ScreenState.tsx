import type { ReactNode } from 'react';
import { COMMON } from '../../copy/common';
import { Button } from '../Button/Button';
import { Notice } from '../Notice/Notice';
import './ScreenState.css';

type ScreenStateProps =
  | {
      kind: 'loading';
      /** Cuántos esqueletos de franja se dibujan; 3 por defecto. */
      count?: number;
    }
  | {
      kind: 'empty';
      title?: string;
      text: string;
      /** Botón de la pantalla vacía, p. ej. «Crear tarea». */
      action?: ReactNode;
    }
  | {
      kind: 'error';
      /** Mensaje ya redactado (ver `genericErrorMessage`); nunca el mensaje crudo del adapter. */
      message: string;
      title?: string;
      /** Con esta función aparece el botón «Reintentar». */
      onRetry?: () => void;
    };

/** Estados de pantalla (DESIGN.md §7.15): cargando, vacío y error con reintento. */
export function ScreenState(props: ScreenStateProps) {
  if (props.kind === 'loading') {
    const count = props.count ?? 3;
    return (
      // Esqueletos del tamaño de las franjas y sin brillo animado (§7.15). El nombre accesible
      // es «Cargando» (spec 01 §2).
      <div className="screen-state__skeletons" role="status" aria-label={COMMON.loading}>
        {Array.from({ length: count }, (_, index) => (
          <div className="screen-state__skeleton" key={index} aria-hidden="true" />
        ))}
      </div>
    );
  }

  if (props.kind === 'empty') {
    return (
      <div className="screen-state screen-state--empty">
        {props.title ? <p className="screen-state__title">{props.title}</p> : null}
        <p className="screen-state__text">{props.text}</p>
        {props.action}
      </div>
    );
  }

  return (
    <Notice
      tone="red"
      icon="alert"
      role="alert"
      title={props.title}
      action={
        props.onRetry ? (
          <Button variant="secondary" onClick={props.onRetry}>
            {COMMON.retry}
          </Button>
        ) : undefined
      }
    >
      {props.message}
    </Notice>
  );
}
