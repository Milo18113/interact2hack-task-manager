import { AuthApiError, AuthSessionMissingError } from '@supabase/supabase-js';
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { getSupabase } from '../../lib/supabase';
import { supabaseAuthService, trackRecoverySession } from './SupabaseAuthService';

const { getSession, onAuthStateChange, resetPasswordForEmail, updateUser } = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
}));

vi.mock('../../lib/supabase', () => ({
  getSupabase: () => ({ auth: { getSession, onAuthStateChange, resetPasswordForEmail, updateUser } }),
}));

describe('Supabase password recovery', () => {
  it('accepts the current recovery session and rejects an ordinary session', async () => {
    const session = { access_token: 'recovery-token', user: { id: 'student', email: 'student@example.test' } };
    const callback = vi.fn<(event: AuthChangeEvent, session: Session | null) => void>();
    onAuthStateChange.mockImplementation((handler: typeof callback) => {
      callback.mockImplementation(handler);
      return { data: { subscription: { unsubscribe: vi.fn() } } };
    });
    trackRecoverySession(getSupabase());
    const current = { data: { session }, error: null };
    getSession.mockResolvedValueOnce(current);
    await expect(supabaseAuthService.updatePassword('new-password', { recovery: true }))
      .rejects.toMatchObject({ code: 'sesion_vencida' });

    callback('PASSWORD_RECOVERY', session as Session);
    getSession.mockResolvedValueOnce(current);
    updateUser.mockResolvedValueOnce({ error: null });
    await expect(supabaseAuthService.updatePassword('new-password', { recovery: true })).resolves.toBeUndefined();

    getSession.mockResolvedValueOnce(current);
    await expect(supabaseAuthService.updatePassword('another-password', { recovery: true }))
      .rejects.toMatchObject({ code: 'sesion_vencida' });
  });

  it.each([
    null,
    new AuthApiError('User not found', 404, 'user_not_found'),
    new AuthApiError('Email rate limited', 429, 'over_email_send_rate_limit'),
    new AuthApiError('Rate limited', 429, undefined),
  ])('keeps the same public response for %s', async (error) => {
    resetPasswordForEmail.mockResolvedValueOnce({ error });
    await expect(
      supabaseAuthService.requestPasswordReset('student@example.test', 'http://localhost/restablecer'),
    ).resolves.toBeUndefined();
  });

  it('reports the request rate limit separately from the email rate limit', async () => {
    resetPasswordForEmail.mockResolvedValueOnce({
      error: new AuthApiError('Request rate limited', 429, 'over_request_rate_limit'),
    });
    await expect(
      supabaseAuthService.requestPasswordReset('student@example.test', 'http://localhost/restablecer'),
    ).rejects.toMatchObject({ code: 'limite_solicitudes_recuperacion' });
  });

  it.each([
    [new AuthApiError('Same password', 422, 'same_password'), 'contrasena_repetida'],
    [new AuthSessionMissingError(), 'sesion_vencida'],
    [new AuthApiError('Expired link', 403, 'otp_expired'), 'sesion_vencida'],
  ])('maps %s to %s', async (error, code) => {
    updateUser.mockResolvedValueOnce({ error });
    await expect(supabaseAuthService.updatePassword('new-password')).rejects.toMatchObject({ code });
  });
});
