import { useId, useState } from 'react';
import type { UserProfile } from '../../../domain';
import { ASSIGNEE_PICKER } from '../../copy/taskForm';
import { Icon } from '../Icon/Icon';
import './AssigneePicker.css';

interface AssigneePickerProps {
  /** Candidatos. El selector vuelve a filtrar por si le llega algo de más (D-23). */
  students: UserProfile[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
}

/** Sin mayúsculas ni tildes: «sofia» encuentra a «Sofía Ruiz». */
function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

/**
 * Selector de responsables (DESIGN.md §7.13): búsqueda por nombre, lista con casillas y chips de
 * los elegidos. Solo ofrece estudiantes con cuenta activa, nunca administradores (R7.1, R24.1,
 * D-23); los responsables son opcionales y la ayuda dice qué pasa si no hay ninguno (R6.3).
 */
export function AssigneePicker({ students, selectedIds, onChange }: AssigneePickerProps) {
  const [query, setQuery] = useState('');
  const helpId = useId();
  const eligible = students.filter((student) => student.role === 'student' && student.active);
  const chosen = eligible.filter((student) => selectedIds.includes(student.id));

  const term = normalize(query.trim());
  const visible = term === '' ? eligible : eligible.filter((student) => normalize(student.name).includes(term));

  const toggle = (id: string, checked: boolean): void =>
    onChange(checked ? [...selectedIds, id] : selectedIds.filter((selected) => selected !== id));

  return (
    <fieldset className="picker">
      <legend className="picker__label">{ASSIGNEE_PICKER.label}</legend>
      {/* La ayuda solo tiene sentido mientras no hay responsables: con alguno elegido sería contradictoria. */}
      {chosen.length === 0 ? (
        <p className="picker__help" id={helpId}>
          {ASSIGNEE_PICKER.help}
        </p>
      ) : null}

      {chosen.length > 0 ? (
        <ul className="picker__chips" aria-label={ASSIGNEE_PICKER.chosenLabel}>
          {chosen.map((student) => (
            <li className="picker__chip" key={student.id}>
              <span className="picker__chip-name">{student.name}</span>
              <button
                type="button"
                className="picker__chip-remove"
                aria-label={ASSIGNEE_PICKER.removeChip(student.name)}
                onClick={() => toggle(student.id, false)}
              >
                <Icon name="close" size={16} />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {eligible.length === 0 ? (
        <p className="picker__empty">{ASSIGNEE_PICKER.noStudents}</p>
      ) : (
        <>
          <input
            className="picker__search"
            type="search"
            value={query}
            placeholder={ASSIGNEE_PICKER.search}
            aria-label={ASSIGNEE_PICKER.search}
            aria-describedby={chosen.length === 0 ? helpId : undefined}
            autoComplete="off"
            onChange={(event) => setQuery(event.target.value)}
          />
          {visible.length === 0 ? (
            <p className="picker__empty" role="status">
              {ASSIGNEE_PICKER.noMatches(query.trim())}
            </p>
          ) : (
            <ul className="picker__list" aria-label={ASSIGNEE_PICKER.listLabel}>
              {visible.map((student) => {
                const checked = selectedIds.includes(student.id);
                return (
                  <li key={student.id}>
                    {/* La fila entera es la etiqueta de la casilla: toda ella es tocable (§7.13). */}
                    <label className={checked ? 'picker__row picker__row--checked' : 'picker__row'}>
                      <span className="picker__who">
                        <span className="picker__name">{student.name}</span>
                        <span className="picker__email">{student.email}</span>
                      </span>
                      <input
                        className="picker__box"
                        type="checkbox"
                        checked={checked}
                        onChange={(event) => toggle(student.id, event.target.checked)}
                      />
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </fieldset>
  );
}
