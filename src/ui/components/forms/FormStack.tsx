import type { FormEventHandler, ReactNode } from 'react';
import './FormStack.css';

interface FormStackProps {
  id?: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
  /** Nombre accesible del formulario cuando la pantalla tiene más de uno (p. ej. «Cambiar contraseña»). */
  'aria-labelledby'?: string;
}

/**
 * Formulario en una columna con los campos separados (DESIGN.md §7.2). `noValidate` apaga las
 * burbujas nativas del navegador: los errores los pinta la propia pantalla, bajo cada campo y con
 * los textos de la spec 01, para que se lean igual en todos los navegadores.
 */
export function FormStack({ onSubmit, children, ...rest }: FormStackProps) {
  return (
    <form className="form-stack" noValidate onSubmit={onSubmit} {...rest}>
      {children}
    </form>
  );
}
