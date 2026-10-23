import { screen, within } from '@testing-library/vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { openBoard } from '@/test/board';
import { FakeSocket } from '@/test/socket';

const entry = (id: number, card: string) => ({
  id,
  action: 'comment_added',
  actorId: 'user-ana',
  actorName: 'Demo Ana',
  details: { card },
  createdAt: '2026-10-01T09:00:00Z',
});

describe('activity', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('lists what happened and asks for older entries', async () => {
    const { calls, user } = await openBoard({
      'GET /boards/1/activity': () => ({ data: [entry(1, 'first card')], meta: { total: 30 } }),
    });
    const feed = await screen.findByRole('complementary', { name: 'Activity' });
    expect(await within(feed).findByText('first card')).toBeInTheDocument();

    await user.click(within(feed).getByRole('button', { name: 'Show older' }));
    await vi.waitFor(() =>
      expect(calls['GET /boards/1/activity']?.at(-1)?.query.get('limit')).toBe('40'),
    );
  });

  it('refreshes when the board changes', async () => {
    let name = 'first card';
    await openBoard({ 'GET /boards/1/activity': () => ({ data: [entry(1, name)], meta: { total: 1 } }) });
    await screen.findByText('first card');
    name = 'second card';
    const socket = FakeSocket.opened.at(-1)!;
    socket.receive('board_changed', { boardId: 1 });

    expect(await screen.findByText('second card')).toBeInTheDocument();
  });

  it('offers an activity view beside the column tabs', async () => {
    const { user } = await openBoard({ 'GET /boards/1/activity': () => ({ data: [], meta: { total: 0 } }) });
    const tab = await screen.findByRole('button', { name: 'Activity' });
    await user.click(tab);
    expect(tab).toHaveAttribute('aria-pressed', 'true');
    expect(await screen.findByText('Nothing has happened yet.')).toBeInTheDocument();
  });
});
