import { boardWithRoles } from '../../test/boards.js';
import { startTestApp, type TestApp } from '../../test/harness.js';

describe('columns', () => {
  let app: TestApp;
  let people: Awaited<ReturnType<typeof boardWithRoles>>;

  beforeAll(async () => {
    app = await startTestApp();
    people = await boardWithRoles(app);
  });

  afterAll(async () => {
    await app.stop();
  });

  const path = (suffix = '') => `/api/boards/${people.boardId}/columns${suffix}`;
  const columns = async (): Promise<{ id: number; name: string; position: number }[]> =>
    (await app.http().get(`/api/boards/${people.boardId}`).set(people.owner.headers)).body.data.columns;
  const names = async () => (await columns()).map((column) => column.name);

  it('starts a board with three columns', async () => {
    expect(await names()).toEqual(['To do', 'In progress', 'Done']);
  });

  it('appends, renames, reorders and renumbers', async () => {
    const created = await app.http().post(path()).set(people.admin.headers).send({ name: ' Review ' });
    expect(created.body.data).toMatchObject({ name: 'Review', position: 3 });

    const moved = await app
      .http()
      .patch(path(`/${created.body.data.id}`))
      .set(people.owner.headers)
      .send({ position: 1, name: 'QA' });
    expect(moved.body.data.map((column: { name: string }) => column.name)).toEqual([
      'To do',
      'QA',
      'In progress',
      'Done',
    ]);

    await app.http().delete(path(`/${created.body.data.id}`)).set(people.owner.headers).expect(200);
    expect((await columns()).map((column) => column.position)).toEqual([0, 1, 2]);
  });

  it.each([
    ['member', 403],
    ['outsider', 404],
  ] as const)('does not let the %s manage columns', async (who, status) => {
    const [first] = await columns();
    const attempts = [
      app.http().post(path()).set(people[who].headers).send({ name: 'x' }),
      app.http().patch(path(`/${first!.id}`)).set(people[who].headers).send({ name: 'x' }),
      app.http().delete(path(`/${first!.id}`)).set(people[who].headers),
    ];
    for (const attempt of attempts) expect((await attempt).status).toBe(status);
    expect(await names()).toEqual(['To do', 'In progress', 'Done']);
  });

  it('does not reach a column through another board', async () => {
    const other = await app.http().post('/api/boards').set(people.outsider.headers).send({ name: 'mine' });
    const [victim] = await columns();
    const response = await app
      .http()
      .delete(`/api/boards/${other.body.data.id}/columns/${victim!.id}`)
      .set(people.outsider.headers);
    expect(response.status).toBe(404);
    expect(await names()).toHaveLength(3);
  });

  it.each([{ name: '' }, { position: -1 }, { position: 1.5 }])('rejects %j', async (body) => {
    const [first] = await columns();
    const response = await app.http().patch(path(`/${first!.id}`)).set(people.owner.headers).send(body);
    expect(response.status).toBe(422);
  });
});
