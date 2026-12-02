import { useId } from 'react';
import type { TextareaHTMLAttributes } from 'react';
import { FieldFrame, describedByOf } from './FieldFrame';

interface FieldTextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  label: string;
  optional?: boolean;
  help?: string;
  error?: string;
  id?: string;
}

/** Área de texto, p. ej. las observaciones; mide al menos 96 px (DESIGN.md §7.2). */
export function FieldTextarea({ label, optional, help, error, id, className, ...textarea }: FieldTextareaProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  return (
    <FieldFrame id={fieldId} label={label} optional={optional} help={help} error={error}>
      <textarea
        {...textarea}
        id={fieldId}
        className={className ? `field__control field__control--area ${className}` : 'field__control field__control--area'}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedByOf(fieldId, help, error, textarea['aria-describedby'])}
      />
    </FieldFrame>
  );
}
