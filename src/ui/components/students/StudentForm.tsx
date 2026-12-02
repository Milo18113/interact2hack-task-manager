import { useState } from 'react';
import type { FormEvent } from 'react';
import { isAppError } from '../../../application/errors';
import { Button, ButtonLink, Field, Notice } from '../index';
import { FormStack, focusField } from '../forms';
import { genericErrorMessage } from '../../copy/common';
import { STUDENT_FORM } from '../../copy/students';
import { isPasswordLongEnough, isValidEmail } from '../../validation/credentials';

export interface StudentFormValues {
  name: string;
  email: string;
  phone: string;
  /** Solo al crear (R3.3); vacío al editar. */
  initialPassword: string;
}

interface StudentFormProps {
  mode: 'create' | 'edit';
  initial?: Omit<StudentFormValues, 'initialPassword'>;
  /**
   * Guarda y, si sale bien, navega. Lanza AppError si falla: `correo_repetido` se muestra bajo el
   * campo del correo y cualquier otro código como error general del formulario.
   */
  onSubmit: (values: StudentFormValues) => Promise<void>;
}

type FieldKey = keyof StudentFormValues;
type FieldErrors = Partial<Record<FieldKey, string>>;

/** Id de cada campo, también usados para llevar el foco al primero con error. */
const FIELD_IDS: Record<FieldKey, string> = {
  name: 'estudiante-nombre',
  email: 'estudiante-correo',
  phone: 'estudiante-telefono',
  initialPassword: 'estudiante-contrasena',
};

/** Orden en que se revisan y se enfocan los errores: el de arriba primero. */
const FIELD_ORDER: FieldKey[] = ['name', 'email', 'phone', 'initialPassword'];

/**
 * Formulario de estudiante (spec 01 §5.5, AC-E1-07 a 10): sirve para crear y para editar. La
 * contraseña inicial solo existe al crear (R3.3); un administrador no cambia la de un estudiante
 * desde aquí, el estudiante la cambia en «Mi cuenta» (R5.1).
 */
export function StudentForm({ mode, initial, onSubmit }: StudentFormProps) {
  const isCreate = mode === 'create';
  const [values, setValues] = useState<StudentFormValues>({
    name: initial?.name ?? '',
    email: initial?.email ?? '',
    phone: initial?.phone ?? '',
    initialPassword: '',
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const setField = (key: FieldKey) => (event: { target: { value: string } }) =>
    setValues((previous) => ({ ...previous, [key]: event.target.value }));

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    const texts = STUDENT_FORM.errors;
    if (values.name.trim() === '') next.name = texts.nameRequired;
    if (values.email.trim() === '') next.email = texts.emailRequired;
    else if (!isValidEmail(values.email)) next.email = texts.emailInvalid;
    if (values.phone.trim() === '') next.phone = texts.phoneRequired;
    if (isCreate) {
      if (values.initialPassword === '') next.initialPassword = texts.passwordRequired;
      else if (!isPasswordLongEnough(values.initialPassword)) next.initialPassword = texts.passwordTooShort;
    }
    return next;
  };

  const focusFirst = (found: FieldErrors): void => {
    const first = FIELD_ORDER.find((key) => found[key]);
    if (first) focusField(FIELD_IDS[first]);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (submitting) return;

    const found = validate();
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length > 0) {
      focusFirst(found);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        initialPassword: values.initialPassword,
      });
    } catch (error) {
      if (isAppError(error) && error.code === 'correo_repetido') {
        const taken: FieldErrors = { email: STUDENT_FORM.errors.emailTaken };
        setErrors(taken);
        focusFirst(taken);
      } else {
        const code = isAppError(error) ? error.code : 'desconocido';
        setFormError(code === 'red' ? STUDENT_FORM.errors.serviceUnavailable : genericErrorMessage(code));
      }
      // Solo al fallar: si salió bien, la pantalla ya navegó a la lista.
      setSubmitting(false);
    }
  };

  return (
    <FormStack onSubmit={(event) => void handleSubmit(event)}>
      <Field
        id={FIELD_IDS.name}
        label={STUDENT_FORM.name}
        autoComplete="off"
        value={values.name}
        onChange={setField('name')}
        error={errors.name}
      />
      <Field
        id={FIELD_IDS.email}
        label={STUDENT_FORM.email}
        type="email"
        inputMode="email"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        value={values.email}
        onChange={setField('email')}
        error={errors.email}
      />
      <Field
        id={FIELD_IDS.phone}
        label={STUDENT_FORM.phone}
        type="tel"
        inputMode="tel"
        autoComplete="off"
        value={values.phone}
        onChange={setField('phone')}
        error={errors.phone}
      />
      {isCreate ? (
        <Field
          id={FIELD_IDS.initialPassword}
          label={STUDENT_FORM.initialPassword}
          // Visible a propósito: el administrador la inventa y se la dicta al estudiante, así que
          // necesita poder leerla. Es una contraseña inicial que el estudiante cambia en «Mi cuenta».
          type="text"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          help={STUDENT_FORM.initialPasswordHelp}
          value={values.initialPassword}
          onChange={setField('initialPassword')}
          error={errors.initialPassword}
        />
      ) : null}
      {formError ? (
        <Notice tone="red" icon="alert" role="alert">
          {formError}
        </Notice>
      ) : null}
      <div className="form-actions">
        <Button type="submit" disabled={submitting}>
          {submitting ? STUDENT_FORM.submitting : isCreate ? STUDENT_FORM.createSubmit : STUDENT_FORM.editSubmit}
        </Button>
        <ButtonLink variant="secondary" to="/estudiantes">
          {STUDENT_FORM.cancel}
        </ButtonLink>
      </div>
    </FormStack>
  );
}
