import { boardWithRoles } from '../../test/boards.js';
import { addCard, columnsOf } from '../../test/cards.js';
import { startTestApp, type TestApp } from '../../test/harness.js';

describe('concurrent card moves', () => {
  let app: TestApp;
  let people: Awaited<ReturnType<typeof boardWithRoles>>;

  beforeAll(async () => {
    app = await startTestApp();
    people = await boardWithRoles(app);
  });

  afterAll(async () => {
    await app.stop();
  });

  it('keeps every card exactly once with dense positions', async () => {
    const columns = await columnsOf(app, people.boardId, people.owner);
    const ids: number[] = [];
    for (let index = 0; index < 8; index += 1) {
      ids.push(await addCard(app, people.boardId, people.owner, columns[0]!.id, `card ${index}`));
    }
    await app.app.listen(0, '127.0.0.1');

    for (let round = 0; round < 4; round += 1) {
      const responses = await Promise.all(
        ids.map((id, index) =>
          app
            .http()
            .put(`/api/boards/${people.boardId}/cards/${id}/position`)
            .set(people.owner.headers)
            .send({ columnId: columns[(index + round) % 3]!.id, position: (index + round) % 2 }),
        ),
      );
      expect(responses.map((response) => response.status)).toEqual(Array(8).fill(200));

      const after = await columnsOf(app, people.boardId, people.owner);
      expect(after.flatMap((column) => column.cards.map((card) => card.id)).sort()).toEqual([...ids].sort());
      for (const column of after) {
        expect(column.cards.map((card) => card.position)).toEqual(column.cards.map((_, index) => index));
      }
    }
  });
});
