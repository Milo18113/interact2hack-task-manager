import { useId } from 'react';
import type { SelectHTMLAttributes } from 'react';
import { FieldFrame, describedByOf } from './FieldFrame';

interface FieldSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
  label: string;
  optional?: boolean;
  help?: string;
  error?: string;
  id?: string;
}

/** Lista desplegable con la misma etiqueta, ayuda y error que el resto de campos. */
export function FieldSelect({ label, optional, help, error, id, className, children, ...select }: FieldSelectProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  return (
    <FieldFrame id={fieldId} label={label} optional={optional} help={help} error={error}>
      <select
        {...select}
        id={fieldId}
        className={className ? `field__control ${className}` : 'field__control'}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedByOf(fieldId, help, error, select['aria-describedby'])}
      >
        {children}
      </select>
    </FieldFrame>
  );
}
