import { screen } from '@testing-library/vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { request } from '@/shared/api/client';
import { fakeSession, mockApi, renderApp } from '@/test/app';

describe('signing in', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('shows the account with the bearer token and signs out', async () => {
    const { calls, session, user } = await renderApp('/', {});

    expect(await screen.findByText('demo-citra@example.test')).toBeInTheDocument();
    expect(calls['GET /me']?.[0]?.authorization).toBe('Bearer token-1');
    await user.click(screen.getAllByRole('button', { name: 'Sign out' })[0]!);
    expect(session.logout).toHaveBeenCalled();
  });

  it('explains when the account has no role and offers no retry', async () => {
    await renderApp('/', {
      'GET /me': () => ({
        status: 403,
        code: 'ERR_FORBIDDEN',
        message: 'Your account has no access to this application.',
      }),
    });
    expect(await screen.findByText('Your account has no access to this application.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
  });

  it('offers a retry when the server cannot be reached', async () => {
    let attempts = 0;
    const { user } = await renderApp('/', {
      'GET /me': () => {
        attempts += 1;
        if (attempts === 1) throw new Error('offline');
        return { data: { id: 'u', email: 'back@example.test', name: 'Back Again' } };
      },
    });
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('back@example.test')).toBeInTheDocument();
  });

  it('asks to sign in again after a 401', async () => {
    const session = fakeSession();
    mockApi({ 'GET /me': () => ({ status: 401, code: 'ERR_UNAUTHORIZED' }) });
    await expect(request('/me')).rejects.toMatchObject({ code: 'ERR_UNAUTHORIZED' });
    expect(session.login).toHaveBeenCalled();
  });
});
