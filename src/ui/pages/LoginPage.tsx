import { Form, useActionData, useNavigation } from 'react-router-dom';
import type { LoginErrors } from '../authRoutes';
import { loginCopy as copy } from '../copy/login';
import './LoginPage.css';

export function LoginPage() {
  const errors = useActionData() as LoginErrors | undefined;
  const busy = useNavigation().state !== 'idle';

  return (
    <main className="login">
      <h1>{copy.title}</h1>
      <p className="login__subtitle">{copy.subtitle}</p>
      <Form method="post" className="login__form" onSubmit={(event) => {
        if (busy) event.preventDefault();
      }}>
        <div className="login__field">
          <label htmlFor="login-email">{copy.email}</label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="username"
            aria-required="true"
            aria-invalid={Boolean(errors?.email)}
            aria-describedby={errors?.email ? 'login-email-error' : undefined}
          />
          {errors?.email && <p id="login-email-error" role="alert">{errors.email}</p>}
        </div>
        <div className="login__field">
          <label htmlFor="login-password">{copy.password}</label>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            aria-required="true"
            aria-invalid={Boolean(errors?.password)}
            aria-describedby={errors?.password ? 'login-password-error' : undefined}
          />
          {errors?.password && <p id="login-password-error" role="alert">{errors.password}</p>}
        </div>
        {errors?.form && !busy && <p className="login__error" role="alert">{errors.form}</p>}
        <button
          className="login__button"
          type="submit"
          aria-disabled={busy}
          aria-describedby={busy ? 'login-progress' : undefined}
        >
          {copy.title}
        </button>
        {busy && <p id="login-progress" role="status">{copy.loading}</p>}
        <p className="login__note">{copy.note}</p>
      </Form>
    </main>
  );
}
