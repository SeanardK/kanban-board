import { boardWithRoles } from '../../test/boards.js';
import { addCard, columnsOf } from '../../test/cards.js';
import { startTestApp, type TestApp } from '../../test/harness.js';

describe('board list summary', () => {
  let app: TestApp;
  let people: Awaited<ReturnType<typeof boardWithRoles>>;

  beforeAll(async () => {
    app = await startTestApp();
    people = await boardWithRoles(app);
  });

  afterAll(async () => {
    await app.stop();
  });

  it('shows how cards spread over the columns and who is on the board', async () => {
    const todo = (await columnsOf(app, people.boardId, people.owner))[0]!.id;
    await addCard(app, people.boardId, people.owner, todo, 'one');
    await addCard(app, people.boardId, people.owner, todo, 'two');

    const response = await app.http().get('/api/boards').set(people.member.headers);
    const [board] = response.body.data;

    expect(board.columns.map((column: { name: string; cards: number }) => [column.name, column.cards])).toEqual(
      [
        ['To do', 2],
        ['In progress', 0],
        ['Done', 0],
      ],
    );
    expect(board.members.map((member: { name: string }) => member.name)).toEqual([
      'Demo owner',
      'Demo admin',
      'Demo member',
    ]);
    expect(Object.keys(board.members[0]).sort()).toEqual(['name', 'userId']);
  });

  it('shows nothing of the board to an outsider', async () => {
    const response = await app.http().get('/api/boards').set(people.outsider.headers);
    expect(response.body.data).toEqual([]);
  });
});
