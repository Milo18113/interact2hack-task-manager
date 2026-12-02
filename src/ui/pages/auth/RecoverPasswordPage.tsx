import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useServices } from '../../../app/servicesContext';
import { isAppError } from '../../../application/errors';
import { Button, Field, Notice, PageHeading } from '../../components';
import { FormStack, focusField } from '../../components/forms';
import { RECOVER } from '../../copy/auth';
import { genericErrorMessage } from '../../copy/common';
import { isValidEmail } from '../../validation/credentials';

const EMAIL_ID = 'recuperar-correo';

/**
 * `/recuperar` (spec 01 §3.2, AC-E1-16 y 17). El aviso de éxito es el mismo exista o no la
 * cuenta (R5.2): la pantalla no puede saber cuál de los dos casos fue, y aunque pudiera, no debe
 * decirlo.
 */
export function RecoverPasswordPage() {
  const { auth } = useServices();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  // Guarda el correo con el que se pidió, para el texto de éxito aunque el campo cambie después.
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (submitting) return;

    const trimmed = email.trim();
    const error =
      trimmed === ''
        ? RECOVER.errors.emailRequired
        : isValidEmail(trimmed)
          ? undefined
          : RECOVER.errors.emailInvalid;
    setEmailError(error);
    setFormError(null);
    setSentTo(null);
    if (error) {
      focusField(EMAIL_ID);
      return;
    }

    setSubmitting(true);
    try {
      await auth.requestPasswordReset(trimmed, `${window.location.origin}/restablecer`);
      setSentTo(trimmed);
    } catch (caught) {
      setFormError(genericErrorMessage(isAppError(caught) ? caught.code : 'desconocido'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <PageHeading title={RECOVER.title} />
      <p className="form-lead">{RECOVER.text}</p>
      <FormStack onSubmit={(event) => void handleSubmit(event)}>
        <Field
          id={EMAIL_ID}
          label={RECOVER.email}
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={emailError}
        />
        {sentTo ? (
          <Notice tone="lime" icon="check" title={RECOVER.successTitle}>
            {RECOVER.success(sentTo)}
          </Notice>
        ) : null}
        {formError ? (
          <Notice tone="red" icon="alert" role="alert">
            {formError}
          </Notice>
        ) : null}
        <Button type="submit" fullWidth disabled={submitting}>
          {submitting ? RECOVER.submitting : RECOVER.submit}
        </Button>
        <Link className="form-link" to="/ingresar">
          {RECOVER.back}
        </Link>
      </FormStack>
    </section>
  );
}
