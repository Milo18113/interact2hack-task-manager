import type { ReactNode } from 'react';
import { COMMON } from '../../copy/common';
import { Button } from '../Button/Button';
import { Notice } from '../Notice/Notice';
import { Skeletons } from './Skeletons';
import type { SkeletonShape } from './Skeletons';
import './ScreenState.css';

type ScreenStateProps =
  | {
      kind: 'loading';
      /** Cuántos esqueletos se dibujan (en el detalle, cuántos pasos); 3 por defecto. */
      count?: number;
      /** Forma de lo que va a aparecer (L-09); Franja por defecto. */
      shape?: SkeletonShape;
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
    // Esqueletos con la forma de lo que va a aparecer y un barrido en ola (§7.15 v1.3, L-04 y L-09).
    // El nombre accesible es «Cargando» (spec 01 §2).
    return <Skeletons shape={props.shape ?? 'strip'} count={props.count ?? 3} />;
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
