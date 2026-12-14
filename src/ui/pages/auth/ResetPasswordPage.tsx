import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../app/authContext';
import { homePathFor } from '../../../app/homePath';
import { useServices } from '../../../app/servicesContext';
import { isAppError } from '../../../application/errors';
import { Button, Field, Notice, PageHeading, ScreenState, flashState } from '../../components';
import { FormStack, focusField } from '../../components/forms';
import { RESET } from '../../copy/auth';
import { genericErrorMessage } from '../../copy/common';
import { useRecoveryLink } from '../../hooks/auth/useRecoveryLink';
import { isPasswordLongEnough } from '../../validation/credentials';

const NEW_ID = 'restablecer-nueva';
const REPEAT_ID = 'restablecer-repetir';

/** Cuánto se espera a que la sesión quede iniciada tras guardar antes de mandar a `/ingresar`. */
const SIGN_IN_WAIT_MS = 1500;

interface FieldErrors {
  newPassword?: string;
  repeat?: string;
}

/**
 * `/restablecer` (spec 01 §3.3, AC-E1-16). Solo se llega desde el enlace del correo: sin él, de
 * vuelta a `/ingresar`. No usa `RedirectIfSignedIn` porque el enlace deja una sesión de
 * recuperación iniciada y la pantalla tiene que verse igual (ver routes.tsx).
 */
export function ResetPasswordPage() {
  const link = useRecoveryLink();
  const { dataSource } = useServices();
  const { status, isRecovery } = useAuth();
  if (link === 'missing') return <Navigate to="/ingresar" replace />;
  if (link === 'invalid') return <ExpiredRecoveryLink />;
  if (dataSource === 'supabase' && status === 'loading') return <ScreenState kind="loading" />;
  if (dataSource === 'supabase' && !isRecovery) return <ExpiredRecoveryLink />;
  return <ResetPasswordForm />;
}

export function ExpiredRecoveryLink() {
  return (
    <section>
      <PageHeading title={RESET.title} />
      <Notice
        tone="red"
        icon="alert"
        role="alert"
        action={<Link className="form-link" to="/recuperar">{RESET.requestAnother}</Link>}
      >
        {RESET.linkExpired}
      </Notice>
    </section>
  );
}

function ResetPasswordForm() {
  const { auth } = useServices();
  const { status, profile } = useAuth();
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [linkExpired, setLinkExpired] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);

  // Tras guardar, quien restablece con el enlace queda con sesión iniciada. Se espera a que el
  // perfil llegue para ir directo a su pantalla de inicio con el aviso «hecho»; si la sesión no
  // se inicia (el adapter no lo hace), se manda a `/ingresar` con el mismo aviso.
  useEffect(() => {
    if (!saved) return;
    const state = flashState({ text: RESET.success });
    if (status === 'signedIn' && profile !== null) {
      navigate(homePathFor(profile.role), { replace: true, state });
      return;
    }
    const timer = window.setTimeout(() => navigate('/ingresar', { replace: true, state }), SIGN_IN_WAIT_MS);
    return () => window.clearTimeout(timer);
  }, [saved, status, profile, navigate]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (submitting || saved) return;

    const errors: FieldErrors = {};
    if (!isPasswordLongEnough(newPassword)) errors.newPassword = RESET.errors.tooShort;
    else if (repeat !== newPassword) errors.repeat = RESET.errors.mismatch;
    setFieldErrors(errors);
    setFormError(null);
    setLinkExpired(false);
    if (errors.newPassword || errors.repeat) {
      focusField(errors.newPassword ? NEW_ID : REPEAT_ID);
      return;
    }

    setSubmitting(true);
    try {
      await auth.updatePassword(newPassword, { recovery: true });
      setSaved(true);
    } catch (error) {
      const code = isAppError(error) ? error.code : 'desconocido';
      if (code === 'sesion_vencida') setLinkExpired(true);
      else if (code === 'contrasena_repetida') {
        setFieldErrors({ newPassword: RESET.errors.samePassword });
        focusField(NEW_ID);
      } else setFormError(genericErrorMessage(code));
      setSubmitting(false);
    }
  };

  if (linkExpired) return <ExpiredRecoveryLink />;

  return (
    <section>
      <PageHeading title={RESET.title} />
      <FormStack onSubmit={(event) => void handleSubmit(event)}>
        <Field
          id={NEW_ID}
          label={RESET.newPassword}
          type="password"
          autoComplete="new-password"
          help={RESET.help}
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          error={fieldErrors.newPassword}
        />
        <Field
          id={REPEAT_ID}
          label={RESET.repeatPassword}
          type="password"
          autoComplete="new-password"
          value={repeat}
          onChange={(event) => setRepeat(event.target.value)}
          error={fieldErrors.repeat}
        />
        {formError ? (
          <Notice tone="red" icon="alert" role="alert">
            {formError}
          </Notice>
        ) : null}
        <Button type="submit" fullWidth disabled={submitting || saved}>
          {submitting ? RESET.submitting : RESET.submit}
        </Button>
      </FormStack>
    </section>
  );
}
