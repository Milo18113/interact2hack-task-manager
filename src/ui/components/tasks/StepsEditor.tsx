import { useEffect, useId, useRef } from 'react';
import { STEPS_EDITOR } from '../../copy/taskForm';
import { stepNumeral } from '../../copy/tasks';
import { Button } from '../Button/Button';
import { Icon } from '../Icon/Icon';
import { createStepDraft } from './stepDraft';
import type { StepDraft } from './stepDraft';
import './StepsEditor.css';

interface StepsEditorProps {
  steps: StepDraft[];
  onChange: (steps: StepDraft[]) => void;
  /** Error de cada paso vacío, por `key` («Escribe el paso 2 o quítalo.»). */
  stepErrors?: Record<string, string>;
  /** Error de la lista entera: no hay pasos (D-22). */
  error?: string;
  /** Tarea completada: los pasos no se pueden cambiar (R14.2) y se muestran como texto de solo lectura. */
  locked?: boolean;
  lockedHelp?: string;
}

/** A qué control vuelve el foco después de una acción (el DOM se reordena o pierde el control). */
type FocusTarget = { key: string; control: 'input' | 'up' | 'down' } | { control: 'add' };

/**
 * Editor de pasos del checklist (DESIGN.md §7.12). Agregar, quitar y reordenar con botones, nunca
 * solo arrastrando. Con un solo paso «Quitar» queda deshabilitado con su motivo (R6.2, D-22) y
 * después de cada acción el foco se queda en un control útil, no se pierde con la fila.
 */
export function StepsEditor({ steps, onChange, stepErrors = {}, error, locked = false, lockedHelp = STEPS_EDITOR.locked }: StepsEditorProps) {
  const rootRef = useRef<HTMLFieldSetElement>(null);
  const pendingFocus = useRef<FocusTarget | null>(null);
  const reasonId = useId();
  const lockedId = useId();
  const errorId = useId();

  // El foco se mueve después de pintar, cuando el control ya existe en su nueva posición.
  useEffect(() => {
    const target = pendingFocus.current;
    const root = rootRef.current;
    if (!target || !root) return;
    pendingFocus.current = null;
    const find = (key: string, control: string): HTMLElement | null =>
      root.querySelector<HTMLElement>(`[data-step-key="${key}"][data-control="${control}"]`);
    if (target.control === 'add') {
      root.querySelector<HTMLElement>('[data-control="add"]')?.focus();
      return;
    }
    // Si «Subir» ya no existe (llegó al principio), se prueba con «Bajar», y al final con el campo.
    const order = target.control === 'up' ? ['up', 'down', 'input'] : target.control === 'down' ? ['down', 'up', 'input'] : ['input'];
    for (const control of order) {
      const element = find(target.key, control);
      if (element) {
        element.focus();
        return;
      }
    }
  });

  const setText = (key: string, text: string): void =>
    onChange(steps.map((step) => (step.key === key ? { ...step, text } : step)));

  const add = (): void => {
    const draft = createStepDraft();
    pendingFocus.current = { key: draft.key, control: 'input' };
    onChange([...steps, draft]);
  };

  const remove = (index: number): void => {
    if (steps.length <= 1) return;
    const neighbour = steps[index + 1] ?? steps[index - 1];
    pendingFocus.current = neighbour ? { key: neighbour.key, control: 'input' } : { control: 'add' };
    onChange(steps.filter((_, position) => position !== index));
  };

  const move = (index: number, direction: -1 | 1): void => {
    const target = index + direction;
    const step = steps[index];
    if (!step || target < 0 || target >= steps.length) return;
    const next = [...steps];
    [next[index], next[target]] = [next[target] as StepDraft, step];
    pendingFocus.current = { key: step.key, control: direction === -1 ? 'up' : 'down' };
    onChange(next);
  };

  const onlyOne = steps.length <= 1;

  return (
    <fieldset className="steps" ref={rootRef}>
      <legend className="steps__label">{STEPS_EDITOR.label}</legend>

      <ol className="steps__list">
        {steps.map((step, index) => {
          const number = index + 1;
          const rowError = stepErrors[step.key];
          const inputId = `${errorId}-${step.key}`;
          return (
            <li className={rowError ? 'steps__row steps__row--error' : 'steps__row'} key={step.key}>
              <span className="steps__number" aria-hidden="true">
                {stepNumeral(number)}
              </span>
              <div className="steps__field">
                <input
                  className="steps__input"
                  type="text"
                  value={step.text}
                  readOnly={locked}
                  placeholder={STEPS_EDITOR.placeholder(number)}
                  aria-label={STEPS_EDITOR.placeholder(number)}
                  aria-invalid={rowError ? true : undefined}
                  aria-describedby={rowError ? inputId : locked ? lockedId : undefined}
                  data-step-key={step.key}
                  data-control="input"
                  onChange={(event) => setText(step.key, event.target.value)}
                />
                {rowError ? (
                  <p className="steps__error" id={inputId}>
                    {rowError}
                  </p>
                ) : null}
              </div>
              {locked ? null : (
                <div className="steps__tools">
                  {index > 0 ? (
                    <button
                      type="button"
                      className="steps__tool steps__tool--up"
                      aria-label={STEPS_EDITOR.moveUp(number)}
                      data-step-key={step.key}
                      data-control="up"
                      onClick={() => move(index, -1)}
                    >
                      <Icon name="chevron" />
                    </button>
                  ) : (
                    <span className="steps__tool-spacer" aria-hidden="true" />
                  )}
                  {index < steps.length - 1 ? (
                    <button
                      type="button"
                      className="steps__tool steps__tool--down"
                      aria-label={STEPS_EDITOR.moveDown(number)}
                      data-step-key={step.key}
                      data-control="down"
                      onClick={() => move(index, 1)}
                    >
                      <Icon name="chevron" />
                    </button>
                  ) : (
                    <span className="steps__tool-spacer" aria-hidden="true" />
                  )}
                  {/* aria-disabled y no `disabled`: sigue enfocable y el lector lee el motivo (DESIGN.md §7.1). */}
                  <button
                    type="button"
                    className="steps__tool steps__tool--remove"
                    aria-label={STEPS_EDITOR.remove(number)}
                    aria-disabled={onlyOne ? true : undefined}
                    aria-describedby={onlyOne ? reasonId : undefined}
                    onClick={() => remove(index)}
                  >
                    <Icon name="close" />
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {locked ? (
        <p className="steps__hint" id={lockedId}>
          {lockedHelp}
        </p>
      ) : (
        <>
          {onlyOne ? (
            <p className="steps__hint" id={reasonId}>
              {STEPS_EDITOR.removeDisabledReason}
            </p>
          ) : null}
          {error ? (
            <p className="steps__error" id={errorId}>
              {error}
            </p>
          ) : null}
          <div>
            <Button
              variant="secondary"
              icon="plus"
              onClick={add}
              data-control="add"
              data-invalid={error ? 'true' : undefined}
              aria-describedby={error ? errorId : undefined}
            >
              {STEPS_EDITOR.add}
            </Button>
          </div>
        </>
      )}
    </fieldset>
  );
}
