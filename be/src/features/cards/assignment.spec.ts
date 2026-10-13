import { boardWithRoles, person, type Person } from '../../test/boards.js';
import { addCard, columnsOf } from '../../test/cards.js';
import { startTestApp, type TestApp } from '../../test/harness.js';

describe('card assignment', () => {
  let app: TestApp;
  let people: Awaited<ReturnType<typeof boardWithRoles>>;
  let todo: number;

  beforeAll(async () => {
    app = await startTestApp();
    people = await boardWithRoles(app);
    todo = (await columnsOf(app, people.boardId, people.owner))[0]!.id;
  });

  afterAll(async () => {
    await app.stop();
  });

  const create = (who: Person) => addCard(app, people.boardId, who, todo, 'task');
  const assign = (who: Person, card: number, assigneeId: string | null) =>
    app.http().patch(`/api/boards/${people.boardId}/cards/${card}`).set(who.headers).send({ assigneeId });

  it('lets owner and admin assign any member and clear it', async () => {
    const card = await create(people.owner);
    expect((await assign(people.owner, card, people.member.id)).body.data.assigneeId).toBe(people.member.id);
    expect((await assign(people.admin, card, people.admin.id)).body.data.assigneeId).toBe(people.admin.id);
    expect((await assign(people.admin, card, null)).body.data.assigneeId).toBeNull();
  });

  it('gives an assigned member the right to change the card', async () => {
    const card = await create(people.owner);
    const edit = () =>
      app
        .http()
        .patch(`/api/boards/${people.boardId}/cards/${card}`)
        .set(people.member.headers)
        .send({ title: 'x' });
    expect((await edit()).status).toBe(403);
    await assign(people.owner, card, people.member.id).expect(200);
    expect((await edit()).status).toBe(200);
  });

  it('does not let a member claim someone elses card', async () => {
    const card = await create(people.owner);
    expect((await assign(people.member, card, people.member.id)).status).toBe(403);
  });

  it('limits a member to assigning themselves on their own cards', async () => {
    const card = await create(people.member);
    expect((await assign(people.member, card, people.admin.id)).status).toBe(403);
    expect((await assign(people.member, card, people.member.id)).status).toBe(200);
    expect((await assign(people.member, card, null)).status).toBe(200);
    await assign(people.owner, card, people.admin.id).expect(200);
    expect((await assign(people.member, card, null)).status).toBe(403);
  });

  it('only accepts members of the board', async () => {
    const card = await create(people.owner);
    const response = await assign(people.owner, card, people.outsider.id);
    expect(response.status).toBe(422);
    expect(response.body.fields).toEqual({ assigneeId: 'Choose a member of this board.' });
  });

  it('unassigns cards when the member is removed', async () => {
    const leaver = await person(app, 'leaver');
    await app.database.query("INSERT INTO board_members (board_id, user_id, role) VALUES ($1, $2, 'member')", [
      people.boardId,
      leaver.id,
    ]);
    const card = await create(people.owner);
    await assign(people.owner, card, leaver.id).expect(200);
    await app
      .http()
      .delete(`/api/boards/${people.boardId}/members/${leaver.id}`)
      .set(people.owner.headers)
      .expect(200);
    const [row] = await app.database.query('SELECT assigned_to FROM cards WHERE id = $1', [card]);
    expect(row.assigned_to).toBeNull();
  });
});
