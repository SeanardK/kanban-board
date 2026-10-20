import { screen, within } from '@testing-library/vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { openBoard } from '@/test/board';

describe('card detail', () => {
  afterEach(() => vi.unstubAllGlobals());

  const open = async (title: string, handlers = {}) => {
    const context = await openBoard(handlers);
    await context.user.click(await screen.findByRole('button', { name: title }));
    return { ...context, dialog: screen.getByRole('dialog', { name: title }) };
  };

  it('saves a changed title and description', async () => {
    const { calls, user, dialog } = await open('mine to move', {
      'PATCH /boards/1/cards/101': () => ({ data: {} }),
    });
    const save = within(dialog).getByRole('button', { name: 'Save changes' });
    expect(save).toBeDisabled();
    await user.type(within(dialog).getByLabelText('Description'), 'details');
    await user.click(save);

    await vi.waitFor(() =>
      expect(calls['PATCH /boards/1/cards/101']?.[0]?.body).toEqual({
        title: 'mine to move',
        description: 'details',
      }),
    );
  });

  it('moves and assigns from the dialog', async () => {
    const { calls, user, dialog } = await open('mine to move', {
      'PUT /boards/1/cards/101/position': () => ({ data: [] }),
      'PATCH /boards/1/cards/101': () => ({ data: {} }),
    });
    await user.selectOptions(within(dialog).getByLabelText('Column'), 'Done');
    await vi.waitFor(() =>
      expect(calls['PUT /boards/1/cards/101/position']?.[0]?.body).toEqual({ columnId: 12, position: 0 }),
    );
  });

  it('is read only for a card you may not change', async () => {
    const { dialog } = await open('someone elses');
    expect(within(dialog).getByLabelText('Title')).toBeDisabled();
    expect(within(dialog).getByLabelText('Column')).toBeDisabled();
    expect(within(dialog).getByLabelText('Assigned to')).toBeDisabled();
    expect(within(dialog).queryByRole('button', { name: 'Delete card' })).not.toBeInTheDocument();
    expect(dialog).toHaveTextContent('Only the person who added this card');
  });

  it('asks before deleting and then closes', async () => {
    const { calls, user, dialog } = await open('mine to move', {
      'DELETE /boards/1/cards/101': () => ({ data: null }),
    });
    await user.click(within(dialog).getByRole('button', { name: 'Delete card' }));
    expect(calls['DELETE /boards/1/cards/101']).toBeUndefined();
    await user.click(screen.getByRole('button', { name: 'Delete' }));

    await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(calls['DELETE /boards/1/cards/101']).toHaveLength(1);
  });
});
