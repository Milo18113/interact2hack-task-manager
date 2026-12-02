import { useRouteError } from 'react-router-dom';
import { authErrorMessage, loginCopy } from '../copy/login';
import './LoginPage.css';

export function AuthRouteError() {
  const error = useRouteError();

  return (
    <main className="login">
      <p role="alert">{authErrorMessage(error)}</p>
      <button className="login__button" type="button" onClick={() => window.location.reload()}>
        {loginCopy.retry}
      </button>
    </main>
  );
}
