import { screen, within } from '@testing-library/vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { account } from '@/test/app';
import { openBoard } from '@/test/board';

const ana = { userId: 'user-ana', name: 'Demo Ana', email: 'demo-ana@example.test', role: 'owner' };
const me = (role: string) => ({ userId: account.id, name: account.name, email: account.email, role });
const budi = { userId: 'user-budi', name: 'Demo Budi', email: 'demo-budi@example.test', role: 'member' };
const invitation = { id: 5, email: 'new.person@example.test', role: 'member' };

describe('members', () => {
  afterEach(() => vi.unstubAllGlobals());

  const open = async (role: string, handlers = {}) => {
    const data =
      role === 'owner'
        ? { members: [me('owner'), budi], invitations: [invitation] }
        : { members: [ana, me(role)] };
    const context = await openBoard({ 'GET /boards/1/members': () => ({ data }), ...handlers }, { role });
    await context.user.click(await screen.findByRole('button', { name: 'Members' }));
    const dialog = screen.getByRole('dialog', { name: 'Members' });
    await within(dialog).findByText(account.email);
    return { ...context, dialog };
  };

  it('lets the owner invite, change roles and cancel invitations', async () => {
    const { calls, user, dialog } = await open('owner', {
      'POST /boards/1/invitations': () => ({ status: 201, data: {} }),
      'PATCH /boards/1/members/user-budi': () => ({ data: {} }),
      'DELETE /boards/1/invitations/5': () => ({ data: null }),
    });

    await user.type(within(dialog).getByLabelText('Email address'), 'other@example.test');
    await user.selectOptions(within(dialog).getByLabelText('Role'), 'admin');
    await user.click(within(dialog).getByRole('button', { name: 'Invite' }));
    expect(await within(dialog).findByText('Invitation sent to other@example.test.')).toBeInTheDocument();
    expect(calls['POST /boards/1/invitations']?.[0]?.body).toEqual({
      email: 'other@example.test',
      role: 'admin',
    });

    await user.selectOptions(within(dialog).getByLabelText('Role of Demo Budi'), 'admin');
    await vi.waitFor(() =>
      expect(calls['PATCH /boards/1/members/user-budi']?.[0]?.body).toEqual({ role: 'admin' }),
    );

    await user.click(within(dialog).getByRole('button', { name: `Cancel invitation to ${invitation.email}` }));
    await vi.waitFor(() => expect(calls['DELETE /boards/1/invitations/5']).toHaveLength(1));
  });

  it('shows an invitation conflict', async () => {
    const { user, dialog } = await open('owner', {
      'POST /boards/1/invitations': () => ({ status: 409, code: 'ERR_CONFLICT', message: 'Already invited.' }),
    });
    await user.type(within(dialog).getByLabelText('Email address'), invitation.email);
    await user.click(within(dialog).getByRole('button', { name: 'Invite' }));

    expect(await within(dialog).findByText('Already invited.')).toBeInTheDocument();
  });

  it('gives other roles a read only list', async () => {
    const { dialog } = await open('admin');
    expect(within(dialog).queryByLabelText('Email address')).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('combobox')).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: 'Remove Demo Ana' })).not.toBeInTheDocument();
  });

  it('lets a member leave after confirming and returns home', async () => {
    const path = `DELETE /boards/1/members/${account.id}`;
    const { calls, user, dialog, router } = await open('member', { [path]: () => ({ data: null }) });
    await user.click(within(dialog).getByRole('button', { name: 'Leave board' }));
    expect(calls[path]).toBeUndefined();
    await user.click(screen.getByRole('button', { name: 'Leave' }));

    await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/'));
    expect(calls[path]).toHaveLength(1);
  });
});
