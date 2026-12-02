import { useId } from 'react';
import type { InputHTMLAttributes } from 'react';
import { FieldFrame, describedByOf } from './FieldFrame';

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  optional?: boolean;
  help?: string;
  error?: string;
  id?: string;
}

/** Campo de una línea: texto, correo, contraseña, fecha y hora… (DESIGN.md §7.2). */
export function Field({ label, optional, help, error, id, className, ...input }: FieldProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  return (
    <FieldFrame id={fieldId} label={label} optional={optional} help={help} error={error}>
      <input
        {...input}
        id={fieldId}
        className={className ? `field__control ${className}` : 'field__control'}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedByOf(fieldId, help, error, input['aria-describedby'])}
      />
    </FieldFrame>
  );
}
