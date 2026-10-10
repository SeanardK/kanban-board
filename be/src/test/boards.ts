import type { Role } from '../features/members/member.entity.js';
import type { TestApp } from './harness.js';
import { bearer } from './identity.js';

export async function person(app: TestApp, name: string) {
  const headers = await bearer(name);
  await app.http().get('/api/me').set(headers).expect(200);
  return { id: `user-${name}`, email: `${name}@example.test`, headers };
}

export type Person = Awaited<ReturnType<typeof person>>;

export async function createBoard(app: TestApp, owner: Person, name = 'Demo board'): Promise<number> {
  const response = await app.http().post('/api/boards').set(owner.headers).send({ name }).expect(201);
  return response.body.data.id as number;
}

export async function join(app: TestApp, boardId: number, user: Person, role: Role = 'member') {
  await app.database.query('INSERT INTO board_members (board_id, user_id, role) VALUES ($1, $2, $3)', [
    boardId,
    user.id,
    role,
  ]);
}

export async function boardWithRoles(app: TestApp) {
  const owner = await person(app, 'owner');
  const admin = await person(app, 'admin');
  const member = await person(app, 'member');
  const outsider = await person(app, 'outsider');
  const boardId = await createBoard(app, owner);
  await join(app, boardId, admin, 'admin');
  await join(app, boardId, member);
  return { owner, admin, member, outsider, boardId };
}
