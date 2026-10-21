import { screen, within } from '@testing-library/vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { account } from '@/test/app';
import { openBoard } from '@/test/board';

const path = '/boards/1/cards/101/comments';
const comment = (id: number, authorId: string, authorName: string, text: string) => ({
  id,
  cardId: 101,
  authorId,
  authorName,
  text,
  createdAt: '2026-10-01T09:00:00Z',
});
const thread = [comment(1, 'user-ana', 'Demo Ana', 'from ana'), comment(2, account.id, account.name, 'from me')];

describe('comments', () => {
  afterEach(() => vi.unstubAllGlobals());

  const open = async (handlers = {}, over = {}) => {
    const context = await openBoard({ [`GET ${path}`]: () => ({ data: thread }), ...handlers }, over);
    await context.user.click(await screen.findByRole('button', { name: 'mine to move' }));
    await screen.findByText('from ana');
    return { ...context, dialog: screen.getByRole('dialog', { name: 'mine to move' }) };
  };

  it('lets a member delete only their own comment', async () => {
    const { calls, user, dialog } = await open({ 'DELETE /boards/1/comments/2': () => ({ data: null }) });
    expect(within(dialog).queryByRole('button', { name: 'Delete comment by Demo Ana' })).not.toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: `Delete comment by ${account.name}` }));
    expect(calls['DELETE /boards/1/comments/2']).toBeUndefined();
    await user.click(screen.getByRole('button', { name: 'Delete' }));

    await vi.waitFor(() => expect(calls['DELETE /boards/1/comments/2']).toHaveLength(1));
  });

  it('lets an admin delete any comment', async () => {
    const { dialog } = await open({}, { role: 'admin' });
    expect(within(dialog).getByRole('button', { name: 'Delete comment by Demo Ana' })).toBeInTheDocument();
  });

  it('posts a comment and clears the field', async () => {
    const { calls, user, dialog } = await open({ [`POST ${path}`]: () => ({ status: 201, data: {} }) });
    const field = within(dialog).getByLabelText('Add a comment');
    await user.type(field, 'looks good');
    await user.click(within(dialog).getByRole('button', { name: 'Comment' }));

    await vi.waitFor(() => expect(field).toHaveValue(''));
    expect(calls[`POST ${path}`]?.[0]?.body).toEqual({ text: 'looks good' });
  });

  it('keeps the draft and shows the error when posting fails', async () => {
    const { user, dialog } = await open({
      [`POST ${path}`]: () => ({
        status: 400,
        code: 'ERR_VALIDATION',
        fields: { text: 'Use 1 to 2000 characters.' },
      }),
    });
    const field = within(dialog).getByLabelText('Add a comment');
    await user.type(field, 'rejected');
    await user.click(within(dialog).getByRole('button', { name: 'Comment' }));

    expect(await within(dialog).findByText('Use 1 to 2000 characters.')).toBeInTheDocument();
    expect(field).toHaveValue('rejected');
  });
});
