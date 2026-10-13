import { boardWithRoles, type Person } from '../../test/boards.js';
import { addCard, columnsOf } from '../../test/cards.js';
import { startTestApp, type TestApp } from '../../test/harness.js';

describe('comments', () => {
  let app: TestApp;
  let people: Awaited<ReturnType<typeof boardWithRoles>>;
  let card: number;

  beforeAll(async () => {
    app = await startTestApp();
    people = await boardWithRoles(app);
    const todo = (await columnsOf(app, people.boardId, people.owner))[0]!.id;
    card = await addCard(app, people.boardId, people.owner, todo, 'task');
  });

  afterAll(async () => {
    await app.stop();
  });

  const base = () => `/api/boards/${people.boardId}`;
  const add = (who: Person, text: string) =>
    app.http().post(`${base()}/cards/${card}/comments`).set(who.headers).send({ text });
  const texts = async () =>
    (await app.http().get(`${base()}/cards/${card}/comments`).set(people.owner.headers)).body.data.map(
      (comment: { text: string }) => comment.text,
    );
  const remove = (who: Person, id: number) => app.http().delete(`${base()}/comments/${id}`).set(who.headers);

  it('adds trimmed comments with the author, oldest first', async () => {
    const first = await add(people.member, '  first ');
    expect(first.status).toBe(201);
    expect(first.body.data).toMatchObject({
      text: 'first',
      authorId: people.member.id,
      authorName: 'Demo member',
    });
    await add(people.owner, 'second');
    expect(await texts()).toEqual(['first', 'second']);
  });

  it('lets a member delete only their own, and owner or admin any', async () => {
    const mine = (await add(people.member, 'mine')).body.data.id;
    const owners = (await add(people.owner, 'owners')).body.data.id;
    expect((await remove(people.member, owners)).status).toBe(403);
    expect((await remove(people.member, mine)).status).toBe(200);
    expect((await remove(people.admin, owners)).status).toBe(200);
    expect(await texts()).toEqual(['first', 'second']);
  });

  it('hides comments from outsiders and from other boards', async () => {
    const id = (await add(people.owner, 'private')).body.data.id;
    expect((await add(people.outsider, 'x')).status).toBe(404);
    const other = await app.http().post('/api/boards').set(people.outsider.headers).send({ name: 'mine' });
    const outside = `/api/boards/${other.body.data.id}`;
    const peek = await app.http().get(`${outside}/cards/${card}/comments`).set(people.outsider.headers);
    const reach = await app.http().delete(`${outside}/comments/${id}`).set(people.outsider.headers);
    expect([peek.status, reach.status]).toEqual([404, 404]);
    expect(await texts()).toContain('private');
  });

  it.each(['', '   ', 'x'.repeat(2001)])('rejects an unusable text', async (text) => {
    const response = await add(people.owner, text);
    expect(response.status).toBe(422);
    expect(response.body.fields).toHaveProperty('text');
  });
});
