import { account, renderApp, type Routes } from './app';

export const card = (id: number, columnId: number, title: string, over: Record<string, unknown> = {}) => ({
  id,
  columnId,
  title,
  description: null,
  position: 0,
  assigneeId: null,
  createdBy: 'user-ana',
  createdAt: '2026-10-01T00:00:00Z',
  updatedAt: '2026-10-01T00:00:00Z',
  commentCount: 0,
  ...over,
});

export const boardData = (over: Record<string, unknown> = {}) => ({
  id: 1,
  name: 'Demo launch board',
  description: 'Demo description',
  role: 'member',
  columns: [
    {
      id: 11,
      name: 'To do',
      position: 0,
      cards: [
        card(101, 11, 'mine to move', { assigneeId: account.id, commentCount: 2 }),
        card(102, 11, 'someone elses'),
      ],
    },
    { id: 12, name: 'Done', position: 1, cards: [] },
  ],
  members: [
    { userId: 'user-ana', name: 'Demo Ana', email: 'demo-ana@example.test', role: 'owner' },
    { userId: account.id, name: account.name, email: account.email, role: 'member' },
  ],
  ...over,
});

export const openBoard = (handlers: Routes = {}, over: Record<string, unknown> = {}) =>
  renderApp('/boards/1', {
    'GET /boards/1': () => ({ data: boardData(over) }),
    'GET /boards/1/activity': () => ({ data: [], meta: { total: 0 } }),
    ...handlers,
  });
