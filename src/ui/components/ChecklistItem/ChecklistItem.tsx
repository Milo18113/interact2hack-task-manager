import { stepAccessibleName, stepNumeral } from '../../copy/tasks';
import './ChecklistItem.css';

interface ChecklistItemProps {
  /** 1, 2, 3…; se muestra como «01», «02». */
  number: number;
  text: string;
  checked: boolean;
  /**
   * Solo lectura: la vista del administrador y las tareas completadas (R12.3, spec 00 §4).
   * La casilla queda deshabilitada y sin motivo, porque no es una acción que el usuario pueda hacer.
   */
  readOnly?: boolean;
  onChange?: (checked: boolean) => void;
}

/**
 * Ítem de checklist (DESIGN.md §7.5). Lo pendiente destaca (borde y numeral morados) y lo hecho
 * se apaga (gris y tachado), como pide H-07. Toda la fila es tocable porque la etiqueta envuelve
 * la casilla.
 */
export function ChecklistItem({ number, text, checked, readOnly = false, onChange }: ChecklistItemProps) {
  return (
    <label className={`step ${checked ? 'step--done' : 'step--pending'}${readOnly ? ' step--readonly' : ''}`}>
      <span className="step__number" aria-hidden="true">
        {stepNumeral(number)}
      </span>
      <span className="step__text">{text}</span>
      <input
        className="step__box"
        type="checkbox"
        checked={checked}
        disabled={readOnly}
        aria-label={stepAccessibleName(number, text)}
        onChange={(event) => onChange?.(event.target.checked)}
      />
    </label>
  );
}
