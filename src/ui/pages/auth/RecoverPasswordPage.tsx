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
 * `/recuperar` (spec 01 §3.2, AC-E1-16 y 17). Responde con el mismo texto exista o no el correo
 * (DT-20): así la pantalla no sirve para averiguar qué correos tienen cuenta.
 */
export function RecoverPasswordPage() {
  const { auth } = useServices();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [requestedEmail, setRequestedEmail] = useState<string | null>(null);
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
    setRequestedEmail(null);
    if (error) {
      focusField(EMAIL_ID);
      return;
    }

    setSubmitting(true);
    try {
      await auth.requestPasswordReset(trimmed, `${window.location.origin}/restablecer`);
      setRequestedEmail(trimmed);
    } catch (caught) {
      const code = isAppError(caught) ? caught.code : 'desconocido';
      setFormError(code === 'limite_solicitudes_recuperacion'
        ? RECOVER.errors.rateLimited
        : genericErrorMessage(code));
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
        {requestedEmail ? (
          <Notice tone="gray" icon="clock" title={RECOVER.successTitle}>
            {RECOVER.success(requestedEmail)}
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
