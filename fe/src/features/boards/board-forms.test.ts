import { screen, within } from '@testing-library/vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { openBoard } from '@/test/board';

describe('adding and managing columns and cards', () => {
  afterEach(() => vi.unstubAllGlobals());

  const lane = (name: string) => screen.getByRole('region', { name });
  const actions = (name: string) => screen.getByRole('combobox', { name: `Actions for column ${name}` });

  it('adds a card to a column and clears the form', async () => {
    const { calls, user } = await openBoard({ 'POST /boards/1/cards': () => ({ status: 201, data: {} }) });
    await screen.findByText('mine to move');

    await user.click(within(lane('Done')).getByRole('button', { name: 'Add a card' }));
    await user.type(screen.getByLabelText('Card title'), 'Ship it{Enter}');

    await vi.waitFor(() => expect(calls['GET /boards/1']).toHaveLength(2));
    expect(calls['POST /boards/1/cards']?.[0]?.body).toEqual({ columnId: 12, title: 'Ship it' });
    expect(screen.queryByLabelText('Card title')).not.toBeInTheDocument();
  });

  it('keeps the text and shows why a card was refused', async () => {
    const { user } = await openBoard({
      'POST /boards/1/cards': () => ({
        status: 422,
        code: 'ERR_VALIDATION',
        fields: { title: 'Use 1 to 255 characters.' },
      }),
    });
    await screen.findByText('mine to move');
    await user.click(within(lane('To do')).getByRole('button', { name: 'Add a card' }));
    await user.type(screen.getByLabelText('Card title'), 'nope{Enter}');

    expect(await screen.findByText('Use 1 to 255 characters.')).toBeInTheDocument();
    expect(screen.getByLabelText('Card title')).toHaveValue('nope');
  });

  it('hides column management from members', async () => {
    await openBoard();
    await screen.findByText('mine to move');
    expect(screen.queryByRole('combobox', { name: /Actions for column/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add a column' })).not.toBeInTheDocument();
  });

  it('lets a manager add, rename, reorder and delete columns', async () => {
    const { calls, user } = await openBoard(
      {
        'POST /boards/1/columns': () => ({ status: 201, data: {} }),
        'PATCH /boards/1/columns/12': () => ({ data: [] }),
        'DELETE /boards/1/columns/11': () => ({ data: null }),
      },
      { role: 'admin' },
    );
    await screen.findByText('mine to move');

    await user.click(screen.getByRole('button', { name: 'Add a column' }));
    await user.type(screen.getByLabelText('Column name'), 'Review{Enter}');
    await vi.waitFor(() => expect(calls['POST /boards/1/columns']?.[0]?.body).toEqual({ name: 'Review' }));

    await user.selectOptions(actions('Done'), 'Move left');
    await vi.waitFor(() => expect(calls['PATCH /boards/1/columns/12']?.[0]?.body).toEqual({ position: 0 }));

    await user.selectOptions(actions('Done'), 'Rename');
    const field = within(screen.getByRole('dialog')).getByLabelText('Column name');
    await user.clear(field);
    await user.type(field, 'Shipped{Enter}');
    await vi.waitFor(() =>
      expect(calls['PATCH /boards/1/columns/12']?.[1]?.body).toEqual({ name: 'Shipped' }),
    );

    await user.selectOptions(actions('To do'), 'Delete');
    expect(screen.getByRole('dialog')).toHaveTextContent('Its 2 cards and their comments go with it');
    expect(calls['DELETE /boards/1/columns/11']).toBeUndefined();
    await user.click(screen.getByRole('button', { name: 'Delete column' }));
    await vi.waitFor(() => expect(calls['DELETE /boards/1/columns/11']).toHaveLength(1));
  });
});
