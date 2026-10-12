import { boardWithRoles } from '../../test/boards.js';
import { addCard, columnsOf } from '../../test/cards.js';
import { startTestApp, type TestApp } from '../../test/harness.js';

describe('cards', () => {
  let app: TestApp;
  let people: Awaited<ReturnType<typeof boardWithRoles>>;
  let todo: number;
  let done: number;

  beforeAll(async () => {
    app = await startTestApp();
    people = await boardWithRoles(app);
    const columns = await columnsOf(app, people.boardId, people.owner);
    [todo, done] = [columns[0]!.id, columns[2]!.id];
  });

  afterAll(async () => {
    await app.stop();
  });

  beforeEach(async () => {
    await app.database.query('DELETE FROM cards');
  });

  const path = (suffix = '') => `/api/boards/${people.boardId}/cards${suffix}`;
  const titles = async (columnId: number) => {
    const columns = await columnsOf(app, people.boardId, people.owner);
    const cards = columns.find((column) => column.id === columnId)!.cards;
    expect(cards.map((card) => card.position)).toEqual(cards.map((_, index) => index));
    return cards.map((card) => card.title);
  };
  const move = (who: { headers: Record<string, string> }, id: number, columnId: number, position: number) =>
    app.http().put(path(`/${id}/position`)).set(who.headers).send({ columnId, position });

  it('appends cards to the end of a column', async () => {
    await addCard(app, people.boardId, people.member, todo, 'one');
    await addCard(app, people.boardId, people.owner, todo, 'two');
    expect(await titles(todo)).toEqual(['one', 'two']);
  });

  it('moves within and across columns and keeps positions dense', async () => {
    const ids = [];
    for (const title of ['a', 'b', 'c']) ids.push(await addCard(app, people.boardId, people.owner, todo, title));

    await move(people.owner, ids[2]!, todo, 0).expect(200);
    expect(await titles(todo)).toEqual(['c', 'a', 'b']);

    await move(people.owner, ids[0]!, done, 99).expect(200);
    expect(await titles(todo)).toEqual(['c', 'b']);
    expect(await titles(done)).toEqual(['a']);
  });

  it('edits only what is sent', async () => {
    const id = await addCard(app, people.boardId, people.owner, todo, 'draft');
    await app.http().patch(path(`/${id}`)).set(people.admin.headers).send({ description: 'details' }).expect(200);
    const response = await app.http().patch(path(`/${id}`)).set(people.owner.headers).send({ title: 'final' });
    expect(response.body.data).toMatchObject({ title: 'final', description: 'details' });
  });

  it('lets a member change their own cards but not other peoples', async () => {
    const theirs = await addCard(app, people.boardId, people.owner, todo, 'theirs');
    const mine = await addCard(app, people.boardId, people.member, todo, 'mine');

    const attempts = [
      app.http().patch(path(`/${theirs}`)).set(people.member.headers).send({ title: 'x' }),
      move(people.member, theirs, done, 0),
      app.http().delete(path(`/${theirs}`)).set(people.member.headers),
    ];
    for (const attempt of attempts) expect((await attempt).status).toBe(403);
    expect(await titles(todo)).toEqual(['theirs', 'mine']);

    await move(people.member, mine, done, 0).expect(200);
    await app.http().delete(path(`/${mine}`)).set(people.member.headers).expect(200);
  });

  it('keeps outsiders out and rejects foreign columns and cards', async () => {
    const id = await addCard(app, people.boardId, people.owner, todo, 'safe');
    expect((await move(people.outsider, id, done, 0)).status).toBe(404);

    const other = await app.http().post('/api/boards').set(people.outsider.headers).send({ name: 'mine' });
    const foreign = (await columnsOf(app, other.body.data.id, people.outsider))[0]!.id;
    const intoForeign = await move(people.owner, id, foreign, 0);
    expect(intoForeign.status).toBe(422);
    expect(intoForeign.body.fields).toEqual({ columnId: 'Choose a column on this board.' });
    const throughOther = await app
      .http()
      .delete(`/api/boards/${other.body.data.id}/cards/${id}`)
      .set(people.outsider.headers);
    expect(throughOther.status).toBe(404);
    expect(await titles(todo)).toEqual(['safe']);
  });

  it.each([{ title: 'x' }, { columnId: 1.5, title: 'x' }, { columnId: 1, title: '  ' }])(
    'rejects %j',
    async (body) => {
      const response = await app.http().post(path()).set(people.owner.headers).send(body);
      expect(response.status).toBe(422);
    },
  );
});
