import { boardWithRoles } from '../../test/boards.js';
import { addCard, columnsOf } from '../../test/cards.js';
import { startTestApp, type TestApp } from '../../test/harness.js';
import { bearer } from '../../test/identity.js';

interface Row {
  action: string;
  actorName: string;
  details: Record<string, string>;
}

describe('activity', () => {
  let app: TestApp;
  let people: Awaited<ReturnType<typeof boardWithRoles>>;
  let columns: Awaited<ReturnType<typeof columnsOf>>;

  beforeAll(async () => {
    app = await startTestApp();
    people = await boardWithRoles(app);
    columns = await columnsOf(app, people.boardId, people.owner);
  });

  afterAll(async () => {
    await app.stop();
  });

  const base = () => `/api/boards/${people.boardId}`;
  const feed = async (query = '') =>
    (await app.http().get(`${base()}/activity${query}`).set(people.member.headers)).body;
  const since = async (work: () => Promise<unknown>): Promise<Row[]> => {
    const before = (await feed('?limit=100')).meta.total;
    await work();
    const after = await feed('?limit=100');
    return after.data.slice(0, after.meta.total - before).reverse();
  };

  it('records card moves, assignments, comments and deletions with readable details', async () => {
    const [todo, , done] = columns;
    const rows = await since(async () => {
      const card = await addCard(app, people.boardId, people.owner, todo!.id, 'Ship it');
      await app
        .http()
        .put(`${base()}/cards/${card}/position`)
        .set(people.owner.headers)
        .send({ columnId: done!.id, position: 0 });
      await app
        .http()
        .patch(`${base()}/cards/${card}`)
        .set(people.owner.headers)
        .send({ assigneeId: people.member.id });
      await app
        .http()
        .post(`${base()}/cards/${card}/comments`)
        .set(people.member.headers)
        .send({ text: 'done' });
      await app.http().delete(`${base()}/cards/${card}`).set(people.owner.headers);
    });

    expect(rows.map((row) => [row.action, row.actorName, row.details])).toEqual([
      ['card_created', 'Demo owner', { card: 'Ship it', column: 'To do' }],
      ['card_moved', 'Demo owner', { card: 'Ship it', from: 'To do', to: 'Done' }],
      ['card_assigned', 'Demo owner', { card: 'Ship it', assignee: 'Demo member' }],
      ['comment_added', 'Demo member', { card: 'Ship it' }],
      ['card_deleted', 'Demo owner', { card: 'Ship it' }],
    ]);
  });

  it('records board, column and member changes without exposing invited addresses', async () => {
    const rows = await since(async () => {
      await app.http().patch(base()).set(people.owner.headers).send({ name: 'Renamed' });
      await app.http().post(`${base()}/columns`).set(people.admin.headers).send({ name: 'Review' });
      await app
        .http()
        .post(`${base()}/invitations`)
        .set(people.owner.headers)
        .send({ email: 'joiner@example.test', role: 'member' });
      await app
        .http()
        .get('/api/me')
        .set(await bearer('joiner'));
    });
    expect(rows.map((row) => row.action)).toEqual([
      'board_updated',
      'column_created',
      'invitation_sent',
      'member_joined',
    ]);
    expect(JSON.stringify(rows)).not.toContain('joiner@example.test');
  });

  it('records nothing for refused or unchanged requests', async () => {
    const todo = columns[0]!.id;
    const card = await addCard(app, people.boardId, people.owner, todo, 'still');
    const rows = await since(async () => {
      await app.http().delete(`${base()}/cards/${card}`).set(people.member.headers).expect(403);
      await app
        .http()
        .put(`${base()}/cards/${card}/position`)
        .set(people.owner.headers)
        .send({ columnId: todo, position: 0 })
        .expect(200);
      await app.http().patch(`${base()}/cards/${card}`).set(people.owner.headers).send({}).expect(200);
    });
    expect(rows).toEqual([]);
  });

  it('pages newest first and is closed to outsiders', async () => {
    const page = await feed('?limit=2&page=2');
    expect(page.data).toHaveLength(2);
    expect(page.meta).toMatchObject({ page: 2, limit: 2 });
    expect(page.data[0].id).toBeGreaterThan(page.data[1].id);
    const hidden = await app.http().get(`${base()}/activity`).set(people.outsider.headers);
    expect(hidden.status).toBe(404);
    const bad = await app.http().get(`${base()}/activity?limit=101`).set(people.owner.headers);
    expect(bad.status).toBe(422);
  });
});
