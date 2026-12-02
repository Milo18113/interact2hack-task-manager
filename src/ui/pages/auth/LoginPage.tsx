import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../app/authContext';
import { homePathFor } from '../../../app/homePath';
import { isAppError } from '../../../application/errors';
import { Button, Field, FlashNotice, Notice, PageHeading } from '../../components';
import { FormStack, focusField } from '../../components/forms';
import { LOGIN, loginErrorMessage } from '../../copy/auth';

const EMAIL_ID = 'login-correo';
const PASSWORD_ID = 'login-contrasena';

interface FieldErrors {
  email?: string;
  password?: string;
}

/**
 * `/ingresar` (spec 01 §3.1, AC-E1-01 a 04). No hay registro: ni enlace ni botón (R3.1).
 * La redirección por perfil la hace `RedirectIfSignedIn` en cuanto cambia la sesión; el
 * `navigate` de aquí solo adelanta ese salto.
 */
export function LoginPage() {
  const { signIn, reason } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(() => reason ? loginErrorMessage(reason) : null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (submitting) return;

    const errors: FieldErrors = {};
    if (email.trim() === '') errors.email = LOGIN.errors.emailRequired;
    if (password === '') errors.password = LOGIN.errors.passwordRequired;
    setFieldErrors(errors);
    setFormError(null);
    if (errors.email || errors.password) {
      focusField(errors.email ? EMAIL_ID : PASSWORD_ID);
      return;
    }

    setSubmitting(true);
    try {
      const profile = await signIn(email.trim(), password);
      navigate(homePathFor(profile.role), { replace: true });
    } catch (error) {
      // Solo se apaga «enviando» al fallar: al entrar, esta pantalla ya se está desmontando.
      setFormError(loginErrorMessage(isAppError(error) ? error.code : 'desconocido'));
      setSubmitting(false);
    }
  };

  return (
    <section>
      <PageHeading title={LOGIN.title} />
      <p className="form-lead">{LOGIN.subtitle}</p>
      {/* Llega aquí tras restablecer la contraseña si la sesión no se inició sola (ResetPasswordPage). */}
      <div className="form-flash">
        <FlashNotice />
      </div>
      <FormStack onSubmit={(event) => void handleSubmit(event)}>
        <Field
          id={EMAIL_ID}
          label={LOGIN.email}
          type="email"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={fieldErrors.email}
        />
        <Field
          id={PASSWORD_ID}
          label={LOGIN.password}
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={fieldErrors.password}
        />
        {formError ? (
          <Notice tone="red" icon="alert" role="alert">
            {formError}
          </Notice>
        ) : null}
        <Button type="submit" fullWidth disabled={submitting}>
          {submitting ? LOGIN.submitting : LOGIN.submit}
        </Button>
        <Link className="form-link" to="/recuperar">
          {LOGIN.forgot}
        </Link>
        <p className="form-note">{LOGIN.note}</p>
      </FormStack>
    </section>
  );
}
