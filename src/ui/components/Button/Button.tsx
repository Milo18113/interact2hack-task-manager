import type { ButtonHTMLAttributes, MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import type { LinkProps } from 'react-router-dom';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/Icon';
import './Button.css';

/** Variantes de DESIGN.md §7.1. «on-accent» es el botón «Sobre morado». */
export type ButtonVariant = 'primary' | 'secondary' | 'on-accent' | 'danger';

interface StyleProps {
  variant?: ButtonVariant;
  /** Ancho completo: la barra inferior del detalle y los botones en celular (§6). */
  fullWidth?: boolean;
  icon?: IconName;
  /** Deshabilitado: ver nota en `Button`. */
  disabled?: boolean;
}

function classNames({ variant = 'primary', fullWidth, disabled }: StyleProps): string {
  return [
    'btn',
    `btn--${variant}`,
    fullWidth ? 'btn--full' : '',
    disabled ? 'btn--disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');
}

type ButtonProps = StyleProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'disabled'>;

/**
 * Botón (DESIGN.md §7.1). Un solo primario por pantalla: cuenta como el bloque morado.
 *
 * `disabled` NO usa el atributo nativo: pone `aria-disabled="true"`, sigue siendo enfocable y
 * ignora el clic (§7.1, H-12). Así el lector de pantalla lo encuentra y puede leer el motivo,
 * que va cerca en texto y se enlaza con `aria-describedby` («La tarea necesita al menos un paso», D-22).
 */
export function Button({
  variant,
  fullWidth,
  icon,
  disabled = false,
  type = 'button',
  className,
  children,
  onClick,
  ...rest
}: ButtonProps) {
  const handleClick = (event: MouseEvent<HTMLButtonElement>): void => {
    if (disabled) {
      // También frena el envío del formulario si es type="submit".
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };
  return (
    <button
      {...rest}
      type={type}
      className={`${classNames({ variant, fullWidth, disabled })}${className ? ` ${className}` : ''}`}
      aria-disabled={disabled ? true : undefined}
      onClick={handleClick}
    >
      {icon ? <Icon name={icon} /> : null}
      {children}
    </button>
  );
}

type ButtonLinkProps = Omit<StyleProps, 'disabled'> & LinkProps;

/** Enlace con la apariencia de un botón, para navegar (p. ej. «Crear tarea» → `/tareas/nueva`). */
export function ButtonLink({ variant, fullWidth, icon, className, children, ...rest }: ButtonLinkProps) {
  return (
    <Link {...rest} className={`${classNames({ variant, fullWidth })}${className ? ` ${className}` : ''}`}>
      {icon ? <Icon name={icon} /> : null}
      {children}
    </Link>
  );
}
