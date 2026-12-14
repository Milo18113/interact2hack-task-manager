import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../../../app/authContext';
import { useServices } from '../../../app/servicesContext';
import { isAppError } from '../../../application/errors';
import { Button, Field, Notice, PageHeading } from '../../components';
import { FormStack, focusField } from '../../components/forms';
import { ACCOUNT, RESET } from '../../copy/auth';
import { COMMON, genericErrorMessage } from '../../copy/common';
import { isPasswordLongEnough } from '../../validation/credentials';
import './AccountPage.css';

const CURRENT_ID = 'cuenta-actual';
const NEW_ID = 'cuenta-nueva';
const REPEAT_ID = 'cuenta-repetir';

interface FieldErrors {
  current?: string;
  newPassword?: string;
  repeat?: string;
}

/**
 * `/cuenta` (spec 01 §3.4, AC-E1-11, 14 y 15). Los datos son de solo lectura para todos: los
 * edita un administrador (R4.4), y al estudiante se le dice a quién pedírselo. Lo único que cada
 * usuario cambia es su contraseña (R5.1), y primero se verifica la actual.
 */
export function AccountPage() {
  const { profile, signOut } = useAuth();
  const { auth } = useServices();
  const sectionTitleId = useId();
  const [current, setCurrent] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // AppShell ya exige sesión; sin perfil no hay nada que mostrar.
  if (profile === null) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (submitting) return;

    const errors: FieldErrors = {};
    if (current === '') errors.current = ACCOUNT.errors.currentRequired;
    if (!isPasswordLongEnough(newPassword)) errors.newPassword = ACCOUNT.errors.tooShort;
    else if (repeat !== newPassword) errors.repeat = ACCOUNT.errors.mismatch;
    setFieldErrors(errors);
    setFormError(null);
    setDone(false);
    const firstInvalid = errors.current ? CURRENT_ID : errors.newPassword ? NEW_ID : errors.repeat ? REPEAT_ID : null;
    if (firstInvalid) {
      focusField(firstInvalid);
      return;
    }

    setSubmitting(true);
    try {
      // Primero la contraseña actual: sin esto, quien encuentre una sesión abierta la cambiaría (R5.1).
      const isCurrentCorrect = await auth.verifyPassword(profile.email, current);
      if (!isCurrentCorrect) {
        setFieldErrors({ current: ACCOUNT.errors.currentWrong });
        focusField(CURRENT_ID);
        return;
      }
      await auth.updatePassword(newPassword);
      setCurrent('');
      setNewPassword('');
      setRepeat('');
      setDone(true);
    } catch (error) {
      const code = isAppError(error) ? error.code : 'desconocido';
      if (code === 'contrasena_repetida') {
        setFieldErrors({ newPassword: RESET.errors.samePassword });
        focusField(NEW_ID);
      } else setFormError(genericErrorMessage(code));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="account">
      <PageHeading title={ACCOUNT.title} />

      <dl className="account__data">
        <div className="account__datum">
          <dt>{ACCOUNT.name}</dt>
          <dd>{profile.name}</dd>
        </div>
        <div className="account__datum">
          <dt>{ACCOUNT.email}</dt>
          <dd>{profile.email}</dd>
        </div>
        <div className="account__datum">
          <dt>{ACCOUNT.phone}</dt>
          <dd>{profile.phone}</dd>
        </div>
      </dl>
      {profile.role === 'student' ? <p className="form-note">{ACCOUNT.readOnlyNote}</p> : null}

      <h2 className="account__section" id={sectionTitleId}>
        {ACCOUNT.sectionTitle}
      </h2>
      <FormStack aria-labelledby={sectionTitleId} onSubmit={(event) => void handleSubmit(event)}>
        <Field
          id={CURRENT_ID}
          label={ACCOUNT.currentPassword}
          type="password"
          autoComplete="current-password"
          value={current}
          onChange={(event) => setCurrent(event.target.value)}
          error={fieldErrors.current}
        />
        <Field
          id={NEW_ID}
          label={ACCOUNT.newPassword}
          type="password"
          autoComplete="new-password"
          help={ACCOUNT.help}
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          error={fieldErrors.newPassword}
        />
        <Field
          id={REPEAT_ID}
          label={ACCOUNT.repeatPassword}
          type="password"
          autoComplete="new-password"
          value={repeat}
          onChange={(event) => setRepeat(event.target.value)}
          error={fieldErrors.repeat}
        />
        {done ? (
          <Notice tone="lime" icon="check">
            {ACCOUNT.success}
          </Notice>
        ) : null}
        {formError ? (
          <Notice tone="red" icon="alert" role="alert">
            {formError}
          </Notice>
        ) : null}
        <Button type="submit" fullWidth disabled={submitting}>
          {submitting ? ACCOUNT.submitting : ACCOUNT.submit}
        </Button>
      </FormStack>

      {/* En celular y tablet la barra inferior no tiene «Salir»: vive aquí. En escritorio está en el sidebar. */}
      <div className="account__signout">
        <Button variant="secondary" fullWidth icon="sign-out" onClick={() => void signOut()}>
          {COMMON.nav.signOut}
        </Button>
      </div>
    </section>
  );
}
