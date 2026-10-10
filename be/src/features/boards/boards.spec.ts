import { boardWithRoles, createBoard, person } from '../../test/boards.js';
import { startTestApp, type TestApp } from '../../test/harness.js';

describe('boards', () => {
  let app: TestApp;
  let people: Awaited<ReturnType<typeof boardWithRoles>>;

  beforeAll(async () => {
    app = await startTestApp();
    people = await boardWithRoles(app);
  });

  afterAll(async () => {
    await app.stop();
  });

  const path = () => `/api/boards/${people.boardId}`;

  it('creates a trimmed board owned by the caller', async () => {
    const user = await person(app, 'maker');
    const response = await app
      .http()
      .post('/api/boards')
      .set(user.headers)
      .send({ name: '  Roadmap ', description: '   ' });
    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({ name: 'Roadmap', description: null, role: 'owner' });
    const list = await app.http().get('/api/boards').set(user.headers);
    expect(list.body.data.map((board: { name: string }) => board.name)).toEqual(['Roadmap']);
  });

  it.each([
    [{}, 'name'],
    [{ name: '   ' }, 'name'],
    [{ name: 'x'.repeat(256) }, 'name'],
    [{ name: 'ok', description: 'x'.repeat(5001) }, 'description'],
    [{ name: 'ok', ownerId: 'someone' }, 'ownerId'],
  ])('rejects %j', async (body, field) => {
    const response = await app.http().post('/api/boards').set(people.owner.headers).send(body);
    expect(response.status).toBe(422);
    expect(Object.keys(response.body.fields)).toEqual([field]);
  });

  it('shows the board to every role and hides it from outsiders', async () => {
    for (const role of ['owner', 'admin', 'member'] as const) {
      const response = await app.http().get(path()).set(people[role].headers);
      expect(response.body.data.role).toBe(role);
    }
    const hidden = await app.http().get(path()).set(people.outsider.headers);
    expect(hidden.status).toBe(404);
    const list = await app.http().get('/api/boards').set(people.outsider.headers);
    expect(list.body.data).toEqual([]);
    const garbage = await app.http().get('/api/boards/abc').set(people.owner.headers);
    expect(garbage.status).toBe(404);
  });

  it.each([
    ['admin', 403],
    ['member', 403],
    ['outsider', 404],
  ] as const)('refuses changes by the %s', async (who, status) => {
    const change = await app.http().patch(path()).set(people[who].headers).send({ name: 'Taken' });
    const removal = await app.http().delete(path()).set(people[who].headers);
    expect([change.status, removal.status]).toEqual([status, status]);
    const board = await app.http().get(path()).set(people.owner.headers);
    expect(board.body.data.name).toBe('Demo board');
  });

  it('lets the owner change only what is sent, then delete', async () => {
    const id = await createBoard(app, people.owner, 'Temporary');
    await app.http().patch(`/api/boards/${id}`).set(people.owner.headers).send({ description: 'notes' });
    const changed = await app.http().get(`/api/boards/${id}`).set(people.owner.headers);
    expect(changed.body.data).toMatchObject({ name: 'Temporary', description: 'notes' });
    const removed = await app.http().delete(`/api/boards/${id}`).set(people.owner.headers);
    expect(removed.body).toEqual({ message: 'Board deleted.', data: null });
    const members = await app.database.query('SELECT 1 FROM board_members WHERE board_id = $1', [id]);
    expect(members).toEqual([]);
  });

  it('writes nothing without a token', async () => {
    const response = await app.http().post('/api/boards').send({ name: 'Anonymous' });
    expect(response.status).toBe(401);
    const rows = await app.database.query("SELECT 1 FROM boards WHERE name = 'Anonymous'");
    expect(rows).toEqual([]);
  });
});

describe('write limit', () => {
  let app: TestApp;

  beforeAll(async () => {
    app = await startTestApp({ env: { WRITE_RATE_LIMIT: '2' } });
  });

  afterAll(async () => {
    await app.stop();
  });

  it('counts writes per user and leaves reads alone', async () => {
    const busy = await person(app, 'busy');
    const calm = await person(app, 'calm');
    const create = (who: typeof busy) =>
      app.http().post('/api/boards').set(who.headers).send({ name: 'Demo' });
    const statuses = [];
    for (let attempt = 0; attempt < 3; attempt += 1) statuses.push((await create(busy)).status);
    expect(statuses).toEqual([201, 201, 429]);
    expect((await create(calm)).status).toBe(201);
    expect((await app.http().get('/api/boards').set(busy.headers)).status).toBe(200);
  });
});
