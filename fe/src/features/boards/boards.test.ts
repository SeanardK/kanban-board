import { screen, within } from '@testing-library/vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '@/test/app';

const board = (id: number, name: string) => ({
  id,
  name,
  description: 'Demo description',
  role: 'owner',
  createdAt: '2026-10-01T00:00:00Z',
  updatedAt: '2026-10-01T00:00:00Z',
  columns: [
    { id: 1, name: 'To do', cards: 2 },
    { id: 2, name: 'Done', cards: 1 },
  ],
  members: [{ userId: 'user-citra', name: 'Demo Citra' }],
});

describe('board list', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('shows each board with its spread, members and role', async () => {
    await renderApp('/', { 'GET /boards': () => ({ data: [board(1, 'Demo launch')] }) });

    const tile = await screen.findByRole('link', { name: /Demo launch.*owner/s });
    expect(within(tile).getByRole('img', { name: '2 in To do, 1 in Done' })).toBeInTheDocument();
    expect(within(tile).getByRole('img', { name: 'Demo Citra' })).toBeInTheDocument();
    expect(screen.getByText('1 board')).toBeInTheDocument();
  });

  it('creates a board and opens it', async () => {
    const { calls, user, router } = await renderApp('/', {
      'POST /boards': () => ({ status: 201, data: board(9, 'Roadmap') }),
      'GET /boards/9': () => ({ status: 404, code: 'ERR_NOT_FOUND', message: 'That board was not found.' }),
    });

    await user.click(await screen.findByRole('button', { name: 'Create your first board' }));
    const dialog = screen.getByRole('dialog', { name: 'New board' });
    const submit = within(dialog).getByRole('button', { name: 'Create board' });
    expect(submit).toBeDisabled();
    await user.type(within(dialog).getByLabelText('Board name'), 'Roadmap');
    await user.click(submit);

    await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/boards/9'));
    expect(calls['POST /boards']?.[0]?.body).toEqual({ name: 'Roadmap', description: '' });
  });

  it('keeps the dialog open with the server message', async () => {
    const { user } = await renderApp('/', {
      'POST /boards': () => ({ status: 422, code: 'ERR_VALIDATION', fields: { name: 'Use 1 to 255 characters.' } }),
    });
    await user.click(await screen.findByRole('button', { name: 'New board' }));
    await user.type(screen.getByLabelText('Board name'), 'x');
    await user.click(screen.getByRole('button', { name: 'Create board' }));

    expect(await screen.findByText('Use 1 to 255 characters.')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('can retry a failed load', async () => {
    let attempts = 0;
    const { user } = await renderApp('/', {
      'GET /boards': () =>
        attempts++ ? { data: [board(1, 'Back again')] } : { status: 500, code: 'ERR_INTERNAL', message: 'Broken.' },
    });
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    expect((await screen.findAllByText('Back again')).length).toBeGreaterThan(0);
  });
});
