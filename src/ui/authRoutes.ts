import { redirect, type ActionFunctionArgs } from 'react-router-dom';
import { loadSessionRole } from '../application/use-cases/session';
import type { Role } from '../domain/user/User';
import { closeSession, getConfigurationError, getCurrentSession, startSession } from '../services/authService';
import { getActiveRole } from '../services/profileService';
import { authErrorMessage, loginCopy } from './copy/login';

export interface LoginErrors {
  email?: string;
  password?: string;
  form?: string;
}

const home: Record<Role, string> = { admin: '/tablero', student: '/mis-tareas' };

export function sessionLoader(page: 'home' | 'login' | Role) {
  return async () => {
    const role = getConfigurationError()
      ? null
      : await loadSessionRole({ getCurrentSession, getActiveRole, closeSession });
    if (page === 'login' && !role) return null;
    if (!role) return redirect('/ingresar');
    return page === role ? null : redirect(home[role]);
  };
}

export async function loginAction({ request }: ActionFunctionArgs): Promise<Response | LoginErrors> {
  const form = await request.formData();
  const email = String(form.get('email') ?? '').trim();
  const password = String(form.get('password') ?? '');
  if (!email || !password) {
    return {
      email: email ? undefined : loginCopy.emptyEmail,
      password: password ? undefined : loginCopy.emptyPassword,
    };
  }

  try {
    await startSession(email, password);
    return redirect('/');
  } catch (error) {
    return { form: authErrorMessage(error) };
  }
}
