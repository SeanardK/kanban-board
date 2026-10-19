import { screen, within } from '@testing-library/vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { boardData, openBoard } from '@/test/board';

describe('moving cards', () => {
  afterEach(() => vi.unstubAllGlobals());

  const select = (title: string) => screen.getByRole('combobox', { name: `Move ${title}` });

  it('offers a keyboard move only on cards you may change', async () => {
    await openBoard();
    await screen.findByText('someone elses');
    expect(select('mine to move')).toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: 'Move someone elses' })).not.toBeInTheDocument();
  });

  it('sends the chosen place and reloads the board', async () => {
    const { calls, user } = await openBoard({ 'PUT /boards/1/cards/101/position': () => ({ data: [] }) });
    await screen.findByText('mine to move');

    await user.selectOptions(select('mine to move'), 'To Done');

    await vi.waitFor(() => expect(calls['GET /boards/1']).toHaveLength(2));
    expect(calls['PUT /boards/1/cards/101/position']?.[0]?.body).toEqual({ columnId: 12, position: 0 });
  });

  it('puts the card back and explains when the server refuses', async () => {
    const { user } = await openBoard({
      'PUT /boards/1/cards/101/position': () => ({
        status: 403,
        code: 'ERR_FORBIDDEN',
        message: 'You can only change cards you created or were assigned.',
      }),
      'GET /boards/1': () => ({ data: boardData() }),
    });
    await screen.findByText('mine to move');

    await user.selectOptions(select('mine to move'), 'To Done');

    expect(await screen.findByRole('alert')).toHaveTextContent('You can only change cards you created');
    const todo = screen.getByRole('region', { name: 'To do' });
    expect(within(todo).getByText('mine to move')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
