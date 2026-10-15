import { boardWithRoles } from '../../test/boards.js';
import { addCard, columnsOf } from '../../test/cards.js';
import { startTestApp, type TestApp } from '../../test/harness.js';

type Who = 'owner' | 'admin' | 'member' | 'outsider' | 'anonymous';

interface Fixture {
  boardId: number;
  columnId: number;
  cardId: number;
  commentId: number;
  memberId: string;
}

interface Route {
  name: string;
  method: 'get' | 'post' | 'patch' | 'put' | 'delete';
  path: (fixture: Fixture) => string;
  body?: (fixture: Fixture) => object;
  allowed: Who[];
}

const everyone: Who[] = ['owner', 'admin', 'member'];
const managers: Who[] = ['owner', 'admin'];
const owner: Who[] = ['owner'];

const board = (suffix: string) => (fixture: Fixture) => `/api/boards/${fixture.boardId}${suffix}`;

const routes: Route[] = [
  { name: 'read board', method: 'get', path: board(''), allowed: everyone },
  { name: 'edit board', method: 'patch', path: board(''), body: () => ({ name: 'x' }), allowed: owner },
  { name: 'delete board', method: 'delete', path: board(''), allowed: owner },
  { name: 'list members', method: 'get', path: board('/members'), allowed: everyone },
  {
    name: 'invite',
    method: 'post',
    path: board('/invitations'),
    body: () => ({ email: 'new@example.test', role: 'member' }),
    allowed: owner,
  },
  {
    name: 'change role',
    method: 'patch',
    path: (f) => board(`/members/${f.memberId}`)(f),
    body: () => ({ role: 'admin' }),
    allowed: owner,
  },
  {
    name: 'create column',
    method: 'post',
    path: board('/columns'),
    body: () => ({ name: 'x' }),
    allowed: managers,
  },
  {
    name: 'edit column',
    method: 'patch',
    path: (f) => board(`/columns/${f.columnId}`)(f),
    body: () => ({ name: 'x' }),
    allowed: managers,
  },
  {
    name: 'delete column',
    method: 'delete',
    path: (f) => board(`/columns/${f.columnId}`)(f),
    allowed: managers,
  },
  {
    name: 'create card',
    method: 'post',
    path: board('/cards'),
    body: (f) => ({ columnId: f.columnId, title: 'x' }),
    allowed: everyone,
  },
  {
    name: "edit someone else's card",
    method: 'patch',
    path: (f) => board(`/cards/${f.cardId}`)(f),
    body: () => ({ title: 'x' }),
    allowed: managers,
  },
  {
    name: "move someone else's card",
    method: 'put',
    path: (f) => board(`/cards/${f.cardId}/position`)(f),
    body: (f) => ({ columnId: f.columnId, position: 0 }),
    allowed: managers,
  },
  {
    name: "delete someone else's card",
    method: 'delete',
    path: (f) => board(`/cards/${f.cardId}`)(f),
    allowed: managers,
  },
  {
    name: 'read comments',
    method: 'get',
    path: (f) => board(`/cards/${f.cardId}/comments`)(f),
    allowed: everyone,
  },
  {
    name: 'add comment',
    method: 'post',
    path: (f) => board(`/cards/${f.cardId}/comments`)(f),
    body: () => ({ text: 'x' }),
    allowed: everyone,
  },
  {
    name: "delete someone else's comment",
    method: 'delete',
    path: (f) => board(`/comments/${f.commentId}`)(f),
    allowed: managers,
  },
  { name: 'read activity', method: 'get', path: board('/activity'), allowed: everyone },
];

describe('role matrix', () => {
  let app: TestApp;

  beforeAll(async () => {
    app = await startTestApp();
  });

  afterAll(async () => {
    await app.stop();
  });

  async function arrange() {
    await app.database.query('TRUNCATE users CASCADE');
    const people = await boardWithRoles(app);
    const columnId = (await columnsOf(app, people.boardId, people.owner))[0]!.id;
    const cardId = await addCard(app, people.boardId, people.owner, columnId, 'owners card');
    const comment = await app
      .http()
      .post(`/api/boards/${people.boardId}/cards/${cardId}/comments`)
      .set(people.owner.headers)
      .send({ text: 'owners comment' });
    const fixture: Fixture = {
      boardId: people.boardId,
      columnId,
      cardId,
      commentId: comment.body.data.id,
      memberId: people.member.id,
    };
    return { people, fixture };
  }

  const snapshot = () =>
    app.database.query(`SELECT
      (SELECT json_agg(b ORDER BY b.id) FROM boards b) AS boards,
      (SELECT json_agg(c ORDER BY c.id) FROM board_columns c) AS columns,
      (SELECT json_agg(d ORDER BY d.id) FROM cards d) AS cards,
      (SELECT json_agg(m ORDER BY m.id) FROM comments m) AS comments,
      (SELECT json_agg(r ORDER BY r.id) FROM board_members r) AS members,
      (SELECT count(*) FROM board_invitations) AS invitations`);

  const send = (route: Route, fixture: Fixture, headers: Record<string, string>) => {
    const request = app.http()[route.method](route.path(fixture)).set(headers);
    return route.body ? request.send(route.body(fixture)) : request;
  };

  it.each(routes)('$name', async (route) => {
    const { people, fixture } = await arrange();
    const before = await snapshot();
    const refused = (['member', 'admin', 'owner', 'outsider', 'anonymous'] as const).filter(
      (who) => !route.allowed.includes(who),
    );

    for (const who of refused) {
      const headers = who === 'anonymous' ? {} : people[who].headers;
      const expected = who === 'anonymous' ? 401 : who === 'outsider' ? 404 : 403;
      const response = await send(route, fixture, headers as Record<string, string>);
      expect([who, response.status]).toEqual([who, expected]);
    }
    expect(await snapshot()).toEqual(before);

    for (const who of route.allowed) {
      const fresh = await arrange();
      const response = await send(route, fresh.fixture, fresh.people[who as 'owner'].headers);
      expect([who, response.status < 300]).toEqual([who, true]);
    }
  });
});
