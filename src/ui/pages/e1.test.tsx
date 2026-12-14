// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../app/AuthProvider';
import { ServicesProvider } from '../../app/ServicesProvider';
import { HomeRedirect, RedirectIfSignedIn, RequireAuth, RequireRole } from '../../app/guards';
import type { Services } from '../../app/services';
import { AppError } from '../../application/errors';
import { createMemoryServices, createMemoryStorage, DEMO_PASSWORD } from '../../infrastructure/memory';
import { FlashNotice } from '../components';
import { ACCOUNT, LOGIN, RECOVER, RESET } from '../copy/auth';
import { COMMON } from '../copy/common';
import { STUDENTS, STUDENT_FORM, STUDENT_PASSWORD_RESET } from '../copy/students';
import { AccountPage } from './account/AccountPage';
import { LoginPage } from './auth/LoginPage';
import { RecoverPasswordPage } from './auth/RecoverPasswordPage';
import { ResetPasswordPage } from './auth/ResetPasswordPage';
import { StudentFormPage } from './students/StudentFormPage';
import { StudentsPage } from './students/StudentsPage';

/**
 * Flujos de E1 (docs/specs/02-acceso-y-usuarios.md) con las pantallas reales y el adapter en
 * memoria. El árbol de rutas copia los guards de src/ui/routes.tsx, pero sin AppShell: este archivo
 * prueba las pantallas de E1, no el marco (eso lo cubre src/app/app.test.tsx).
 */

const NOW = new Date('2026-12-01T09:35:00-05:00');
const TZ = 'America/Guayaquil';

const ADMIN = 'daniela.cruz@ejemplo.edu';
const ANA = 'ana.torres@ejemplo.edu';

beforeAll(() => {
  // jsdom no implementa <dialog>.showModal/close; este doble basta para comprobar nuestra lógica.
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
  // El adapter en memoria imprime el enlace de recuperación en consola; en los tests sobra.
  vi.spyOn(console, 'info').mockImplementation(() => undefined);
});

afterEach(cleanup);

/** Pantalla mínima de destino que además muestra el aviso «hecho» que llega por navegación. */
function Destination({ name }: { name: string }) {
  return (
    <div>
      <p>{`pantalla ${name}`}</p>
      <FlashNotice />
    </div>
  );
}

async function renderApp(initialPath: string, signedInAs?: string, dataSource: Services['dataSource'] = 'memory') {
  const clock = { now: () => NOW };
  const memory = createMemoryServices({ storage: createMemoryStorage(), clock, timeZone: TZ });
  const services: Services = {
    dataSource,
    clock,
    timeZone: TZ,
    auth: memory.auth,
    users: memory.users,
    tasks: memory.tasks,
    notices: memory.notices,
    places: memory.places,
  };
  // Con la sesión ya iniciada, AuthProvider la recoge al arrancar, como al recargar la página.
  if (signedInAs) await memory.auth.signIn(signedInAs, DEMO_PASSWORD);

  const router = createMemoryRouter(
    [
      { path: '/', element: <HomeRedirect /> },
      { element: <RedirectIfSignedIn />, children: [{ path: '/ingresar', element: <LoginPage /> }] },
      { path: '/recuperar', element: <RecoverPasswordPage /> },
      { path: '/restablecer', element: <ResetPasswordPage /> },
      {
        element: <RequireAuth />,
        children: [
          { path: '/cuenta', element: <AccountPage /> },
          {
            element: <RequireRole role="student" />,
            children: [{ path: '/mis-tareas', element: <Destination name="mis tareas" /> }],
          },
          {
            element: <RequireRole role="admin" />,
            children: [
              { path: '/tablero', element: <Destination name="tablero" /> },
              { path: '/estudiantes', element: <StudentsPage /> },
              { path: '/estudiantes/nuevo', element: <StudentFormPage /> },
              { path: '/estudiantes/:id/editar', element: <StudentFormPage /> },
            ],
          },
        ],
      },
    ],
    { initialEntries: [initialPath] },
  );
  render(
    <ServicesProvider services={services}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ServicesProvider>,
  );
  return { memory, router };
}

const type = (label: string, value: string): void => {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
};

/** `/ingresar` solo pinta cuando AuthProvider terminó de resolver la sesión. */
async function renderLogin() {
  const app = await renderApp('/ingresar');
  await screen.findByLabelText(LOGIN.email);
  return app;
}

const pathOf = (router: { state: { location: { pathname: string } } }): string => router.state.location.pathname;

describe('Ingresar (AC-E1-01 a 04, 19)', () => {
  it('un estudiante activo entra y llega a /mis-tareas (AC-E1-01)', async () => {
    const { router } = await renderLogin();
    type(LOGIN.email, ANA);
    type(LOGIN.password, DEMO_PASSWORD);
    fireEvent.click(screen.getByRole('button', { name: LOGIN.submit }));
    await waitFor(() => expect(pathOf(router)).toBe('/mis-tareas'));
  });

  it('un administrador entra y llega a /tablero (AC-E1-02)', async () => {
    const { router } = await renderLogin();
    type(LOGIN.email, ADMIN);
    type(LOGIN.password, DEMO_PASSWORD);
    fireEvent.click(screen.getByRole('button', { name: LOGIN.submit }));
    await waitFor(() => expect(pathOf(router)).toBe('/tablero'));
  });

  it('con contraseña incorrecta o con un correo que no existe, el mismo mensaje y sigue en /ingresar (AC-E1-03)', async () => {
    const { router } = await renderLogin();
    type(LOGIN.email, ANA);
    type(LOGIN.password, 'incorrecta');
    fireEvent.click(screen.getByRole('button', { name: LOGIN.submit }));
    const wrongPassword = await screen.findByRole('alert');
    expect(wrongPassword.textContent).toContain(LOGIN.errors.invalidCredentials);

    type(LOGIN.email, 'nadie@ejemplo.edu');
    fireEvent.click(screen.getByRole('button', { name: LOGIN.submit }));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain(LOGIN.errors.invalidCredentials));
    expect(pathOf(router)).toBe('/ingresar');
  });

  it('con los campos vacíos pide el correo y la contraseña y no intenta ingresar', async () => {
    await renderLogin();
    fireEvent.click(screen.getByRole('button', { name: LOGIN.submit }));
    expect(await screen.findByText(LOGIN.errors.emailRequired)).toBeTruthy();
    expect(screen.getByText(LOGIN.errors.passwordRequired)).toBeTruthy();
    expect(screen.getByLabelText(LOGIN.email).getAttribute('aria-invalid')).toBe('true');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('una cuenta dada de baja ve el mensaje de cuenta deshabilitada y no entra (AC-E1-19)', async () => {
    const { router } = await renderLogin();
    type(LOGIN.email, 'diego.salazar@ejemplo.edu');
    type(LOGIN.password, DEMO_PASSWORD);
    fireEvent.click(screen.getByRole('button', { name: LOGIN.submit }));
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain(LOGIN.errors.accountDisabled);
    expect(pathOf(router)).toBe('/ingresar');
  });

  it('no ofrece registro: ni enlace ni botón (AC-E1-04)', async () => {
    await renderLogin();
    expect(screen.queryByRole('link', { name: /regist|crear cuenta/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /regist|crear cuenta/i })).toBeNull();
    expect(screen.getByRole('link', { name: LOGIN.forgot }).getAttribute('href')).toBe('/recuperar');
  });
});

describe('Crear y editar estudiantes (AC-E1-07 a 10)', () => {
  it('crea un estudiante, aparece en la lista y puede ingresar con su contraseña inicial (AC-E1-07)', async () => {
    const { memory, router } = await renderApp('/estudiantes/nuevo', ADMIN);
    await screen.findByLabelText(STUDENT_FORM.name);
    type(STUDENT_FORM.name, 'Camila Paredes');
    type(STUDENT_FORM.email, 'camila.paredes@ejemplo.edu');
    type(STUDENT_FORM.phone, '0991234567');
    type(STUDENT_FORM.initialPassword, 'camila2026');
    fireEvent.click(screen.getByRole('button', { name: STUDENT_FORM.createSubmit }));

    await waitFor(() => expect(pathOf(router)).toBe('/estudiantes'));
    expect(await screen.findByText(STUDENT_FORM.created('Camila Paredes'))).toBeTruthy();
    expect(await screen.findByText('Camila Paredes')).toBeTruthy();
    await expect(memory.auth.signIn('camila.paredes@ejemplo.edu', 'camila2026')).resolves.toBeTruthy();
  });

  it('un correo repetido, sin importar mayúsculas, muestra el error bajo el campo y no crea nada (AC-E1-09)', async () => {
    const { router } = await renderApp('/estudiantes/nuevo', ADMIN);
    await screen.findByLabelText(STUDENT_FORM.name);
    type(STUDENT_FORM.name, 'Otra Ana');
    type(STUDENT_FORM.email, 'ANA.TORRES@ejemplo.edu');
    type(STUDENT_FORM.phone, '0990000000');
    type(STUDENT_FORM.initialPassword, 'clave-larga-1');
    fireEvent.click(screen.getByRole('button', { name: STUDENT_FORM.createSubmit }));

    expect(await screen.findByText(STUDENT_FORM.errors.emailTaken)).toBeTruthy();
    expect(screen.getByLabelText(STUDENT_FORM.email).getAttribute('aria-invalid')).toBe('true');
    expect(pathOf(router)).toBe('/estudiantes/nuevo');
  });

  it('con campos vacíos muestra un error bajo cada uno y no guarda (AC-E1-08)', async () => {
    const { router } = await renderApp('/estudiantes/nuevo', ADMIN);
    await screen.findByLabelText(STUDENT_FORM.name);
    fireEvent.click(screen.getByRole('button', { name: STUDENT_FORM.createSubmit }));
    const errors = STUDENT_FORM.errors;
    for (const text of [errors.nameRequired, errors.emailRequired, errors.phoneRequired, errors.passwordRequired]) {
      expect(await screen.findByText(text)).toBeTruthy();
    }
    expect(pathOf(router)).toBe('/estudiantes/nuevo');
  });

  it('rechaza un correo mal escrito y una contraseña inicial de menos de 8 caracteres', async () => {
    await renderApp('/estudiantes/nuevo', ADMIN);
    await screen.findByLabelText(STUDENT_FORM.name);
    type(STUDENT_FORM.name, 'Camila Paredes');
    type(STUDENT_FORM.email, 'camila@');
    type(STUDENT_FORM.phone, '0991234567');
    type(STUDENT_FORM.initialPassword, 'corta');
    fireEvent.click(screen.getByRole('button', { name: STUDENT_FORM.createSubmit }));
    expect(await screen.findByText(STUDENT_FORM.errors.emailInvalid)).toBeTruthy();
    expect(screen.getByText(STUDENT_FORM.errors.passwordTooShort)).toBeTruthy();
  });

  it('edita nombre, correo y teléfono; el estudiante entra con el correo nuevo y no hay contraseña inicial (AC-E1-10)', async () => {
    const { memory, router } = await renderApp('/estudiantes', ADMIN);
    const ana = (await memory.users.listStudents({ activeOnly: true })).find((student) => student.name === 'Ana Torres');
    expect(ana).toBeTruthy();
    // Se navega desde la lista, como lo haría el administrador.
    fireEvent.click(await screen.findByRole('link', { name: STUDENTS.editLabel('Ana Torres') }));
    await waitFor(() => expect(pathOf(router)).toBe(`/estudiantes/${ana?.id}/editar`));

    const name = (await screen.findByLabelText(STUDENT_FORM.name)) as HTMLInputElement;
    expect(name.value).toBe('Ana Torres');
    expect(screen.queryByLabelText(STUDENT_FORM.initialPassword)).toBeNull();
    type(STUDENT_FORM.name, 'Ana Torres Vega');
    type(STUDENT_FORM.email, 'ana.vega@ejemplo.edu');
    fireEvent.click(screen.getByRole('button', { name: STUDENT_FORM.editSubmit }));

    await waitFor(() => expect(pathOf(router)).toBe('/estudiantes'));
    expect(await screen.findByText(STUDENT_FORM.edited('Ana Torres Vega'))).toBeTruthy();
    await expect(memory.auth.signIn('ana.vega@ejemplo.edu', DEMO_PASSWORD)).resolves.toBeTruthy();
  });

  it('muestra por separado a los inactivos y no muestra administradores (AC-E1-12)', async () => {
    const { memory, router } = await renderApp('/estudiantes', ADMIN);
    expect(await screen.findByText('Ana Torres')).toBeTruthy();
    expect(screen.queryByText('Daniela Cruz')).toBeNull();
    expect(screen.queryByText('Marco Vega')).toBeNull();
    const inactive = screen.getByRole('list', { name: STUDENTS.inactive });
    expect(within(inactive).getByText('Diego Salazar')).toBeTruthy();
    expect(within(inactive).queryByRole('button')).toBeNull();
    expect(within(inactive).queryByRole('link')).toBeNull();
    expect(router.state.location.pathname).toBe('/estudiantes');

    // Una URL de edición con el id de un administrador cae en «no encontrada»: nunca se edita (R2.3).
    const adminId = (await memory.users.getCurrentProfile())?.id;
    await router.navigate(`/estudiantes/${adminId}/editar`);
    expect(await screen.findByText(COMMON.notFound.title)).toBeTruthy();
  });
});

describe('Dar de baja (AC-E1-18, 21)', () => {
  it('explica las consecuencias, da de baja y la cuenta ya no entra', async () => {
    const { memory } = await renderApp('/estudiantes', ADMIN);
    const ana = (await memory.users.listStudents({ activeOnly: true })).find((student) => student.name === 'Ana Torres');
    const board = await memory.tasks.listForBoard();
    const anaTaskCount = board.filter((task) => task.assignees.some((assignee) => assignee.id === ana?.id)).length;

    fireEvent.click(await screen.findByRole('button', { name: STUDENTS.disableLabel('Ana Torres') }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(STUDENTS.disableDialog.title('Ana Torres'))).toBeTruthy();
    expect(within(dialog).getByText(STUDENTS.disableDialog.text(anaTaskCount))).toBeTruthy();

    fireEvent.click(within(dialog).getByRole('button', { name: STUDENTS.disableDialog.confirm }));
    expect(await screen.findByText(STUDENTS.disabledDone('Ana Torres'))).toBeTruthy();
    const inactive = screen.getByRole('list', { name: STUDENTS.inactive });
    expect(within(inactive).getByText('Ana Torres')).toBeTruthy();
    expect(within(screen.getByRole('list', { name: STUDENTS.list })).queryByText('Ana Torres')).toBeNull();
    await expect(memory.auth.signIn(ANA, DEMO_PASSWORD)).rejects.toMatchObject({ code: 'cuenta_deshabilitada' });
    // R24.2: ya no figura como responsable de ninguna tarea.
    const after = await memory.tasks.listForBoard();
    expect(after.some((task) => task.assignees.some((assignee) => assignee.id === ana?.id))).toBe(false);
  });

  it('«Cancelar» cierra el diálogo y no da de baja a nadie', async () => {
    const { memory } = await renderApp('/estudiantes', ADMIN);
    fireEvent.click(await screen.findByRole('button', { name: STUDENTS.disableLabel('Luis Mena') }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: STUDENTS.disableDialog.cancel }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.getByText('Luis Mena')).toBeTruthy();
    expect((await memory.users.listStudents({ activeOnly: true })).some((student) => student.name === 'Luis Mena')).toBe(true);
  });
});

describe('Restablecimiento administrativo (spec 13)', () => {
  it('valida las dos contraseñas y permite entrar al estudiante con la nueva', async () => {
    const { memory, router } = await renderApp('/estudiantes', ADMIN);
    const student = (await memory.users.listStudents({ activeOnly: true })).find((candidate) => candidate.email === ANA)!;
    await router.navigate(`/estudiantes/${student.id}/editar`);
    const copy = STUDENT_PASSWORD_RESET;
    fireEvent.click(await screen.findByRole('button', { name: copy.action }));
    const dialog = within(await screen.findByRole('dialog', { name: copy.title(student.name) }));
    fireEvent.click(dialog.getByRole('button', { name: copy.action }));
    expect(dialog.getByText(RESET.errors.tooShort)).toBeTruthy();
    fireEvent.change(dialog.getByLabelText(RESET.newPassword), { target: { value: 'nueva-clave-123' } });
    fireEvent.change(dialog.getByLabelText(RESET.repeatPassword), { target: { value: 'clave-distinta' } });
    fireEvent.click(dialog.getByRole('button', { name: copy.action }));
    expect(dialog.getByText(RESET.errors.mismatch)).toBeTruthy();
    expect(await memory.auth.verifyPassword(ANA, DEMO_PASSWORD)).toBe(true);
    fireEvent.click(dialog.getByRole('button', { name: STUDENT_FORM.cancel }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    fireEvent.click(screen.getByRole('button', { name: copy.action }));
    expect(dialog.getByLabelText<HTMLInputElement>(RESET.newPassword).value).toBe('');
    expect(dialog.getByLabelText<HTMLInputElement>(RESET.repeatPassword).value).toBe('');
    fireEvent.change(dialog.getByLabelText(RESET.newPassword), { target: { value: 'nueva-clave-123' } });
    fireEvent.change(dialog.getByLabelText(RESET.repeatPassword), { target: { value: 'nueva-clave-123' } });
    fireEvent.click(dialog.getByRole('button', { name: copy.action }));
    expect(await screen.findByText(copy.done(student.name))).toBeTruthy();
    await expect(memory.auth.signIn(ANA, DEMO_PASSWORD)).rejects.toMatchObject({ code: 'credenciales_invalidas' });
    await expect(memory.auth.signIn(ANA, 'nueva-clave-123')).resolves.toMatchObject({ userId: student.id });
  });
});

describe('Mi cuenta (AC-E1-11, 14, 15)', () => {
  it('el estudiante ve sus datos solo como texto, con la nota para pedir cambios a un administrador (AC-E1-11)', async () => {
    await renderApp('/cuenta', ANA);
    expect(await screen.findByText(ACCOUNT.readOnlyNote)).toBeTruthy();
    expect(screen.getByText('Ana Torres')).toBeTruthy();
    expect(screen.getByText(ANA)).toBeTruthy();
    // Nada de nombre, correo ni teléfono como campo: solo las tres contraseñas.
    expect(screen.queryByRole('textbox')).toBeNull();
    // El formulario también se nombra «Cambiar contraseña» (aria-labelledby): se cuentan solo los campos.
    const passwordFields = screen.getAllByLabelText(/contraseña|repite/i).filter((element) => element.tagName === 'INPUT');
    expect(passwordFields).toHaveLength(3);
  });

  it('el administrador ve sus datos sin la nota del estudiante', async () => {
    await renderApp('/cuenta', ADMIN);
    expect(await screen.findByText('Daniela Cruz')).toBeTruthy();
    expect(screen.queryByText(ACCOUNT.readOnlyNote)).toBeNull();
  });

  it('con la contraseña actual correcta cambia la contraseña y la próxima vez entra con la nueva (AC-E1-14)', async () => {
    const { memory } = await renderApp('/cuenta', ANA);
    await screen.findByLabelText(ACCOUNT.currentPassword);
    type(ACCOUNT.currentPassword, DEMO_PASSWORD);
    type(ACCOUNT.newPassword, 'una-clave-nueva');
    type(ACCOUNT.repeatPassword, 'una-clave-nueva');
    fireEvent.click(screen.getByRole('button', { name: ACCOUNT.submit }));
    expect(await screen.findByText(ACCOUNT.success)).toBeTruthy();
    expect(await memory.auth.verifyPassword(ANA, 'una-clave-nueva')).toBe(true);
    expect(await memory.auth.verifyPassword(ANA, DEMO_PASSWORD)).toBe(false);
  });

  it('con la contraseña actual incorrecta avisa y no cambia nada (AC-E1-15)', async () => {
    const { memory } = await renderApp('/cuenta', ANA);
    await screen.findByLabelText(ACCOUNT.currentPassword);
    type(ACCOUNT.currentPassword, 'no-es-esta');
    type(ACCOUNT.newPassword, 'una-clave-nueva');
    type(ACCOUNT.repeatPassword, 'una-clave-nueva');
    fireEvent.click(screen.getByRole('button', { name: ACCOUNT.submit }));
    expect(await screen.findByText(ACCOUNT.errors.currentWrong)).toBeTruthy();
    expect(screen.queryByText(ACCOUNT.success)).toBeNull();
    expect(await memory.auth.verifyPassword(ANA, DEMO_PASSWORD)).toBe(true);
  });

  it('avisa si la nueva es corta o si no coincide con la repetición', async () => {
    await renderApp('/cuenta', ANA);
    await screen.findByLabelText(ACCOUNT.currentPassword);
    type(ACCOUNT.currentPassword, DEMO_PASSWORD);
    type(ACCOUNT.newPassword, 'corta');
    type(ACCOUNT.repeatPassword, 'corta');
    fireEvent.click(screen.getByRole('button', { name: ACCOUNT.submit }));
    expect(await screen.findByText(ACCOUNT.errors.tooShort)).toBeTruthy();

    type(ACCOUNT.newPassword, 'una-clave-nueva');
    type(ACCOUNT.repeatPassword, 'otra-distinta');
    fireEvent.click(screen.getByRole('button', { name: ACCOUNT.submit }));
    expect(await screen.findByText(ACCOUNT.errors.mismatch)).toBeTruthy();
  });
});

describe('Recuperar y restablecer contraseña (AC-E1-16, 17)', () => {
  it('muestra un error de reintento cuando se supera el límite por IP', async () => {
    const { memory } = await renderApp('/recuperar');
    vi.spyOn(memory.auth, 'requestPasswordReset')
      .mockRejectedValueOnce(new AppError('limite_solicitudes_recuperacion'));
    type(RECOVER.email, ANA);
    fireEvent.click(screen.getByRole('button', { name: RECOVER.submit }));
    expect((await screen.findByRole('alert')).textContent).toContain(RECOVER.errors.rateLimited);
    expect(screen.queryByText(RECOVER.successTitle)).toBeNull();
  });

  it('responde con el mismo texto neutro a un correo registrado y a uno desconocido (AC-E1-16 y 17, DT-20)', async () => {
    await renderApp('/recuperar');
    type(RECOVER.email, ANA);
    fireEvent.click(screen.getByRole('button', { name: RECOVER.submit }));
    const existing = await screen.findByText(RECOVER.success(ANA));
    expect(existing).toBeTruthy();
    expect(screen.getByText(RECOVER.successTitle)).toBeTruthy();

    type(RECOVER.email, 'nadie@ejemplo.edu');
    fireEvent.click(screen.getByRole('button', { name: RECOVER.submit }));
    expect(await screen.findByText(RECOVER.success('nadie@ejemplo.edu'))).toBeTruthy();
    expect(screen.getByText(RECOVER.successTitle)).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('pide un correo con forma válida', async () => {
    await renderApp('/recuperar');
    fireEvent.click(screen.getByRole('button', { name: RECOVER.submit }));
    expect(await screen.findByText(RECOVER.errors.emailRequired)).toBeTruthy();
    type(RECOVER.email, 'sin-arroba');
    fireEvent.click(screen.getByRole('button', { name: RECOVER.submit }));
    expect(await screen.findByText(RECOVER.errors.emailInvalid)).toBeTruthy();
  });

  it('sin el enlace del correo, /restablecer vuelve a /ingresar (spec 01 §1)', async () => {
    const { router } = await renderApp('/restablecer');
    await waitFor(() => expect(pathOf(router)).toBe('/ingresar'));
  });

  it.each(['?', '#'])('muestra un enlace vencido al abrir el callback con %s', async (separator) => {
    const { router } = await renderApp(`/restablecer${separator}error=access_denied&error_code=otp_expired`);
    expect((await screen.findByRole('alert')).textContent).toContain(RESET.linkExpired);
    expect(screen.queryByLabelText(RESET.newPassword)).toBeNull();
    fireEvent.click(screen.getByRole('link', { name: RESET.requestAnother }));
    await waitFor(() => expect(pathOf(router)).toBe('/recuperar'));
  });

  it('una sesión normal de Supabase no habilita un callback de recuperación inválido', async () => {
    await renderApp('/restablecer?code=invalid', ANA, 'supabase');
    expect((await screen.findByRole('alert')).textContent).toContain(RESET.linkExpired);
    expect(screen.queryByLabelText(RESET.newPassword)).toBeNull();
  });

  it('rechaza la contraseña actual y permite volver a intentar con el mismo enlace', async () => {
    const { memory, router } = await renderApp('/restablecer?token=demo');
    await memory.auth.requestPasswordReset(ANA, 'http://localhost/restablecer');
    type(RESET.newPassword, DEMO_PASSWORD);
    type(RESET.repeatPassword, DEMO_PASSWORD);
    fireEvent.click(screen.getByRole('button', { name: RESET.submit }));
    expect(await screen.findByText(RESET.errors.samePassword)).toBeTruthy();
    expect(await memory.auth.currentSession()).toBeNull();
    type(RESET.newPassword, 'clave-restablecida');
    type(RESET.repeatPassword, 'clave-restablecida');
    fireEvent.click(screen.getByRole('button', { name: RESET.submit }));
    await waitFor(() => expect(pathOf(router)).toBe('/mis-tareas'));
  });

  it('con el enlace guarda la contraseña nueva, entra y ve el aviso «hecho» (AC-E1-16)', async () => {
    const { memory, router } = await renderApp('/restablecer?token=demo');
    await memory.auth.requestPasswordReset(ANA, 'http://localhost/restablecer');
    type(RESET.newPassword, 'clave-restablecida');
    type(RESET.repeatPassword, 'clave-restablecida');
    fireEvent.click(screen.getByRole('button', { name: RESET.submit }));

    await waitFor(() => expect(pathOf(router)).toBe('/mis-tareas'));
    expect(await screen.findByText(RESET.success)).toBeTruthy();
    expect(await memory.auth.verifyPassword(ANA, 'clave-restablecida')).toBe(true);
  });

  it('valida el largo y la repetición antes de guardar', async () => {
    await renderApp('/restablecer?token=demo');
    type(RESET.newPassword, 'corta');
    type(RESET.repeatPassword, 'corta');
    fireEvent.click(screen.getByRole('button', { name: RESET.submit }));
    expect(await screen.findByText(RESET.errors.tooShort)).toBeTruthy();
    type(RESET.newPassword, 'clave-restablecida');
    type(RESET.repeatPassword, 'no-coincide');
    fireEvent.click(screen.getByRole('button', { name: RESET.submit }));
    expect(await screen.findByText(RESET.errors.mismatch)).toBeTruthy();
  });

  it('con un enlace vencido avisa y ofrece pedir otro', async () => {
    // Sin pedir antes la recuperación, el adapter no tiene un enlace vigente: es un enlace vencido.
    await renderApp('/restablecer?token=demo');
    type(RESET.newPassword, 'clave-restablecida');
    type(RESET.repeatPassword, 'clave-restablecida');
    fireEvent.click(screen.getByRole('button', { name: RESET.submit }));
    expect(await screen.findByText(RESET.linkExpired)).toBeTruthy();
    expect(screen.getByRole('link', { name: RESET.requestAnother }).getAttribute('href')).toBe('/recuperar');
  });
});
