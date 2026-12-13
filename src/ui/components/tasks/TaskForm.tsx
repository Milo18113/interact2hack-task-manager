import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { isAppError } from '../../../application/errors';
import type { AppErrorCode } from '../../../application/errors';
import type { Clock, TaskInput } from '../../../application/ports';
import type { Task, UserProfile } from '../../../domain';
import { computeStatus } from '../../../domain';
import { MAX_TASK_DESCRIPTION_LENGTH, taskDescriptionLength } from '../../../domain/task/description';
import { COMMON } from '../../copy/common';
import { IN_PROGRESS_LOCK, TASK_FORM, saveErrorMessage } from '../../copy/taskForm';
import { Button, ButtonLink } from '../Button/Button';
import { Field } from '../Field/Field';
import { FieldTextarea } from '../Field/FieldTextarea';
import { Notice } from '../Notice/Notice';
import { AssigneePicker } from './AssigneePicker';
import { StepsEditor } from './StepsEditor';
import {
  dueFieldHelp,
  emptyTaskForm,
  hasErrors,
  toTaskInput,
  validateTaskForm,
  valuesFromTask,
  willNotifyTimeOrPlaceChange,
} from './taskFormModel';
import type { TaskFormErrors, TaskFormValues } from './taskFormModel';
import { zonedLocalToDate } from './zonedDateTime';
import './TaskForm.css';

interface TaskFormProps {
  /** La tarea que se edita o se reagenda; `null` al crear. */
  original: Task | null;
  /** Estudiantes activos que ofrece el Selector (D-23). */
  students: UserProfile[];
  clock: Clock;
  timeZone: string;
  /** Guarda. Si falla, lanza el error del port y el formulario lo muestra sin perder lo escrito. */
  onSubmit: (input: TaskInput) => Promise<void>;
  /** Adónde lleva «Cancelar»: el tablero al crear, el detalle al editar. */
  cancelTo: string;
  noticesEnabled?: boolean;
}

/**
 * Formulario de crear, editar y reagendar una tarea (R6, R7, R14; spec 01 §5.3). Es de
 * presentación: valida con `taskFormModel` y entrega un `TaskInput`; guardar y navegar lo decide
 * la pantalla que lo usa.
 *
 * Los errores se calculan a partir de los valores una vez que se intentó guardar, así
 * desaparecen solos en cuanto el campo queda bien y nunca se quedan viejos.
 */
export function TaskForm({ original, students, clock, timeZone, onSubmit, cancelTo, noticesEnabled = true }: TaskFormProps) {
  const [values, setValues] = useState<TaskFormValues>(() => {
    if (original === null) return emptyTaskForm();
    const fromTask = valuesFromTask(original, timeZone);
    // Si un responsable ya no está entre los activos no se puede conservar (R24.1): se descarta.
    const activeIds = new Set(students.map((student) => student.id));
    return { ...fromTask, assigneeIds: fromTask.assigneeIds.filter((id) => activeIds.has(id)) };
  });
  const [submitted, setSubmitted] = useState(false);
  const [focusRequest, setFocusRequest] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveErrorCode, setSaveErrorCode] = useState<AppErrorCode | null>(null);
  const [serverStepsError, setServerStepsError] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const writePending = useRef(false);

  const now = clock.now();
  const originalStatus = original === null ? null : computeStatus(original, now);
  // Una tarea completada no cambia sus pasos, solo se reagenda (R14.2).
  const inProgress = originalStatus === 'in_progress';
  const stepsLocked = inProgress || originalStatus === 'completed';

  const errors: TaskFormErrors = submitted
    ? validateTaskForm(values, timeZone, stepsLocked)
    : { stepTexts: {} };
  // La base rechazó la tarea por no tener pasos (AC-E2-04); el error se va en cuanto se tocan los pasos.
  if (serverStepsError) errors.steps = TASK_FORM.errors.noSteps;
  const descriptionLength = taskDescriptionLength(values.description);
  const descriptionError = descriptionLength > MAX_TASK_DESCRIPTION_LENGTH || saveErrorCode === 'descripcion_larga'
    ? TASK_FORM.description.tooLong : undefined;

  const [dueDate, dueTime = ''] = values.dueLocal.split('T');
  const dueAt = zonedLocalToDate(values.dueLocal, timeZone);
  const dueHelp = dueFieldHelp({ dueAt, now, originalStatus });
  const notifiesChange = noticesEnabled && original !== null && willNotifyTimeOrPlaceChange(original, values, timeZone);

  // Al fallar la validación el foco va al primer campo con error, para que quien usa teclado o
  // lector de pantalla no tenga que buscarlo.
  useEffect(() => {
    if (focusRequest === 0) return;
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]')?.focus();
  }, [focusRequest]);

  const save = async (): Promise<void> => {
    if (writePending.current) return;
    writePending.current = true;
    setSaving(true);
    setSaveErrorCode(null);
    try {
      const input = toTaskInput(values, timeZone, original);
      if (original && inProgress) input.title = original.title;
      if (original && stepsLocked) input.steps = original.steps.map(({ id, text }) => ({ id, text }));
      await onSubmit(input);
    } catch (error) {
      const code = isAppError(error) ? error.code : 'desconocido';
      // La base también rechaza una tarea sin pasos (AC-E2-04): se muestra como el error de la lista.
      if (code === 'sin_pasos') {
        setServerStepsError(true);
        setSubmitted(true);
        setFocusRequest((current) => current + 1);
      } else {
        setSaveErrorCode(code);
        if (code === 'descripcion_larga') setFocusRequest((current) => current + 1);
      }
    } finally {
      writePending.current = false;
      setSaving(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (writePending.current) return;
    setSubmitted(true);
    if (hasErrors(validateTaskForm(values, timeZone, stepsLocked))) {
      setFocusRequest((current) => current + 1);
      return;
    }
    void save();
  };

  const patch = (change: Partial<TaskFormValues>): void => {
    if (writePending.current) return;
    if (change.steps !== undefined) setServerStepsError(false);
    if (change.description !== undefined && saveErrorCode === 'descripcion_larga') setSaveErrorCode(null);
    setValues((current) => ({ ...current, ...change }));
  };

  return (
    <form className="task-form" ref={formRef} noValidate onSubmit={handleSubmit}>
      <div className="task-form__grid">
        <div className="task-form__column">
          <Field
            label={TASK_FORM.title.label}
            placeholder={TASK_FORM.title.placeholder}
            value={inProgress && original ? original.title : values.title}
            readOnly={inProgress}
            help={inProgress ? IN_PROGRESS_LOCK : undefined}
            error={errors.title}
            autoComplete="off"
            onChange={(event) => patch({ title: event.target.value })}
          />
          <Field
            label={TASK_FORM.due.dateLabel}
            type="date"
            value={dueDate}
            error={dueDate === '' ? errors.due : undefined}
            onChange={(event) => patch({ dueLocal: `${event.target.value}T${dueTime}` })}
          />
          <Field
            label={TASK_FORM.due.timeLabel}
            type="time"
            value={dueTime}
            help={dueHelp}
            error={dueDate !== '' ? errors.due : undefined}
            onChange={(event) => patch({ dueLocal: `${dueDate}T${event.target.value}` })}
          />
          <Field
            label={TASK_FORM.place.label}
            help={TASK_FORM.place.help}
            value={values.place}
            error={errors.place}
            autoComplete="off"
            onChange={(event) => patch({ place: event.target.value })}
          />
          <div className="task-form__description">
            <FieldTextarea
              label={TASK_FORM.description.label}
              value={values.description}
              help={TASK_FORM.description.count(descriptionLength)}
              error={descriptionError}
              onChange={(event) => patch({ description: event.target.value })}
            />
          </div>
          <AssigneePicker
            students={students}
            selectedIds={values.assigneeIds}
            onChange={(assigneeIds) => patch({ assigneeIds })}
          />
        </div>

        <div className="task-form__column">
          <StepsEditor
            steps={values.steps}
            onChange={(steps) => patch({ steps })}
            stepErrors={errors.stepTexts}
            error={errors.steps}
            locked={stepsLocked}
            lockedHelp={inProgress ? IN_PROGRESS_LOCK : undefined}
          />
        </div>
      </div>

      {notifiesChange ? (
        <Notice tone="purple" icon="clock">
          {TASK_FORM.timeOrPlaceChanged}
        </Notice>
      ) : null}

      {saveErrorCode !== null && saveErrorCode !== 'descripcion_larga' ? (
        <Notice
          tone="red"
          icon="alert"
          role="alert"
          title={TASK_FORM.saveError.title}
          action={saveErrorCode !== 'tarea_editada' && saveErrorCode !== 'tarea_en_ejecucion' ? (
            <Button variant="secondary" onClick={() => void save()} disabled={saving}>
              {COMMON.retry}
            </Button>
          ) : undefined}
        >
          <p>{saveErrorMessage(saveErrorCode)}</p>
          <p>{TASK_FORM.saveError.text}</p>
        </Notice>
      ) : null}

      {/* Un solo primario por pantalla: es el bloque morado de este formulario (principio 2). */}
      <div className="task-form__actions">
        <Button type="submit" disabled={saving} aria-busy={saving || undefined}>
          {original === null ? TASK_FORM.submitCreate : TASK_FORM.submitEdit}
        </Button>
        <ButtonLink variant="secondary" to={cancelTo}>
          {TASK_FORM.cancel}
        </ButtonLink>
      </div>
    </form>
  );
}
