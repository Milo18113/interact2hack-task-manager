import { useId, useRef, useState, type FormEvent } from 'react';
import { useServices } from '../../../app/servicesContext';
import { isAppError } from '../../../application/errors';
import type { UserProfile } from '../../../domain';
import { RESET } from '../../copy/auth';
import { genericErrorMessage } from '../../copy/common';
import { STUDENT_FORM, STUDENT_PASSWORD_RESET as COPY } from '../../copy/students';
import { isPasswordLongEnough } from '../../validation/credentials';
import { Button, Dialog, Field, Notice } from '../index';
import { FormStack, focusField } from '../forms';

export function ResetStudentPassword({ student }: { student: UserProfile }) {
  const { users } = useServices();
  const formId = useId();
  const trigger = useRef<HTMLButtonElement | null>(null);
  const pending = useRef(false);
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [fieldError, setFieldError] = useState<'password' | 'repeat'>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const passwordId = `${formId}-password`;
  const repeatId = `${formId}-repeat`;

  function close() {
    if (pending.current) return;
    setOpen(false);
    setPassword('');
    setRepeat('');
    setFieldError(undefined);
    setError(undefined);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || !open) return;
    setError(undefined);
    const invalid = !isPasswordLongEnough(password) ? 'password' : password !== repeat ? 'repeat' : undefined;
    setFieldError(invalid);
    if (invalid) {
      focusField(invalid === 'password' ? passwordId : repeatId);
      return;
    }

    pending.current = true;
    setBusy(true);
    try {
      await users.resetStudentPassword(student.id, password);
      pending.current = false;
      close();
      setDone(true);
    } catch (caught) {
      setError(genericErrorMessage(isAppError(caught) ? caught.code : 'desconocido'));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      {done && <Notice tone="lime" icon="check" role="status">{COPY.done(student.name)}</Notice>}
      <Button variant="secondary" aria-haspopup="dialog"
        onClick={(event) => {
          trigger.current = event.currentTarget;
          setDone(false);
          setOpen(true);
        }}>{COPY.action}</Button>
      <Dialog open={open} onClose={close} onClosed={() => trigger.current?.focus()} preventEscape={busy}
        title={COPY.title(student.name)} actions={<>
          <Button variant="secondary" disabled={busy} onClick={close}>{STUDENT_FORM.cancel}</Button>
          <Button type="submit" form={formId} disabled={busy}>{busy ? RESET.submitting : COPY.action}</Button>
        </>}>
        <p>{COPY.help}</p>
        <FormStack id={formId} onSubmit={(event) => void submit(event)}>
          <Field id={passwordId} label={RESET.newPassword} type="password" autoComplete="new-password"
            value={password} readOnly={busy} error={fieldError === 'password' ? RESET.errors.tooShort : undefined}
            onChange={(event) => { setPassword(event.target.value); setFieldError(undefined); }} />
          <Field id={repeatId} label={RESET.repeatPassword} type="password" autoComplete="new-password"
            value={repeat} readOnly={busy} error={fieldError === 'repeat' ? RESET.errors.mismatch : undefined}
            onChange={(event) => { setRepeat(event.target.value); setFieldError(undefined); }} />
          {error && <Notice tone="red" icon="alert" role="alert">{error}</Notice>}
        </FormStack>
      </Dialog>
    </>
  );
}
