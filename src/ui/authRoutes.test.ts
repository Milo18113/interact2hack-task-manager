import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getCurrentSession, startSession } from '../services/authService';
import { getActiveRole } from '../services/profileService';
import { loginAction, sessionLoader } from './authRoutes';

vi.mock('../services/authService', () => ({
  getConfigurationError: () => null,
  getCurrentSession: vi.fn(),
  startSession: vi.fn(),
  closeSession: vi.fn(),
}));

vi.mock('../services/profileService', () => ({ getActiveRole: vi.fn() }));

describe('rutas de ingreso', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('envía al formulario a quien abre una ruta protegida sin sesión', async () => {
    vi.mocked(getCurrentSession).mockResolvedValue(null);
    expect((await sessionLoader('admin')())?.headers.get('Location')).toBe('/ingresar');
  });

  it.each([
    ['admin', 'student', '/tablero'],
    ['student', 'admin', '/mis-tareas'],
  ] as const)('envía al inicio del perfil %s', async (role, otherRole, path) => {
    vi.mocked(getCurrentSession).mockResolvedValue({
      user: { id: 'demo', app_metadata: {}, user_metadata: {}, aud: '', created_at: '' },
      access_token: '', refresh_token: '', expires_in: 0, token_type: 'bearer',
    });
    vi.mocked(getActiveRole).mockResolvedValue(role);
    expect((await sessionLoader('home')())?.headers.get('Location')).toBe(path);
    expect((await sessionLoader(otherRole)())?.headers.get('Location')).toBe(path);
    expect(await sessionLoader(role)()).toBeNull();
  });

  it('valida campos vacíos antes de llamar a Auth', async () => {
    const request = new Request('http://localhost/ingresar', {
      method: 'POST',
      body: new URLSearchParams(),
    });
    expect(await loginAction({ request, params: {}, context: undefined })).toEqual({
      email: 'Escribe tu correo.',
      password: 'Escribe tu contraseña.',
    });
    expect(startSession).not.toHaveBeenCalled();
  });
});
