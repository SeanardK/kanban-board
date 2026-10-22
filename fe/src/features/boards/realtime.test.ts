import { screen, within } from '@testing-library/vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { boardData, card, openBoard } from '@/test/board';
import { FakeSocket } from '@/test/socket';

describe('realtime', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  const connect = async () => {
    let title = 'before';
    let gone = false;
    const context = await openBoard({
      'GET /boards/1': () => {
        if (gone) return { status: 404, code: 'ERR_NOT_FOUND' };
        const data = boardData();
        data.columns[1]!.cards = [card(201, 12, title)];
        return { data };
      },
    });
    await screen.findByRole('button', { name: 'before' });
    const socket = FakeSocket.opened.at(-1)!;
    socket.open();
    await vi.waitFor(() => expect(socket.sent).toHaveLength(1));
    socket.receive('ready');
    socket.receive('joined', { boardId: 1 });
    return {
      ...context,
      socket,
      rename: (value: string) => (title = value),
      lose: () => (gone = true),
    };
  };

  it('authenticates, joins and reloads when the board changes', async () => {
    const { socket, rename, calls } = await connect();
    expect(socket.url).toBe(`ws://${location.host}/api/realtime`);
    expect(socket.sent).toEqual([
      { event: 'auth', data: { token: 'token-1' } },
      { event: 'join', data: { boardId: 1 } },
    ]);
    expect(calls['GET /boards/1']).toHaveLength(1);

    rename('after');
    socket.receive('board_changed', { boardId: 2 });
    expect(calls['GET /boards/1']).toHaveLength(1);
    socket.receive('board_changed', { boardId: 1 });
    expect(await screen.findByRole('button', { name: 'after' })).toBeInTheDocument();
  });

  it('keeps an open card in step unless it is being edited', async () => {
    const { socket, rename, user } = await connect();
    await user.click(screen.getByRole('button', { name: 'before' }));
    rename('after');
    socket.receive('board_changed', { boardId: 1 });

    const dialog = await screen.findByRole('dialog', { name: 'after' });
    expect(within(dialog).getByLabelText('Title')).toHaveValue('after');
  });

  it('says the board is gone after being removed', async () => {
    const { socket, lose } = await connect();
    lose();
    socket.receive('removed', { boardId: 1 });
    expect(await screen.findByText('That board was not found')).toBeInTheDocument();
  });

  it('reconnects, rejoins and catches up', async () => {
    const { socket, calls } = await connect();
    vi.useFakeTimers();
    socket.close();
    await vi.advanceTimersByTimeAsync(1000);
    const next = FakeSocket.opened.at(-1)!;
    expect(next).not.toBe(socket);
    next.open();
    await vi.advanceTimersByTimeAsync(0);
    next.receive('ready');
    next.receive('joined', { boardId: 1 });
    await vi.advanceTimersByTimeAsync(0);

    expect(calls['GET /boards/1']).toHaveLength(2);
  });

  it('closes the connection when leaving the board', async () => {
    const { socket, router } = await connect();
    const count = FakeSocket.opened.length;
    await router.push('/');
    expect(socket.readyState).toBe(3);
    expect(FakeSocket.opened).toHaveLength(count);
  });
});
