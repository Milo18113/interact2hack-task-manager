import type { ReactNode } from 'react';
import './Field.css';

interface FieldFrameProps {
  id: string;
  label: string;
  /** Si es opcional lo dice la etiqueta: «Observaciones · opcional» (R13.1). */
  optional?: boolean;
  help?: string;
  error?: string;
  children: ReactNode;
}

/** Id del texto de ayuda y del de error, para enlazarlos con `aria-describedby`. */
export const helpIdOf = (id: string): string => `${id}-ayuda`;
export const errorIdOf = (id: string): string => `${id}-error`;

/** Valor de `aria-describedby` del control: el error primero, luego la ayuda. */
export function describedByOf(id: string, help?: string, error?: string, extra?: string): string | undefined {
  const ids = [error ? errorIdOf(id) : '', help ? helpIdOf(id) : '', extra ?? ''].filter(Boolean);
  return ids.length > 0 ? ids.join(' ') : undefined;
}

/** Etiqueta arriba, control, ayuda y error debajo (DESIGN.md §7.2). */
export function FieldFrame({ id, label, optional, help, error, children }: FieldFrameProps) {
  return (
    <div className={error ? 'field field--error' : 'field'}>
      <label className="field__label" htmlFor={id}>
        {optional ? `${label} · opcional` : label}
      </label>
      {children}
      {help ? (
        <p className="field__help" id={helpIdOf(id)}>
          {help}
        </p>
      ) : null}
      {error ? (
        <p className="field__error" id={errorIdOf(id)}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
