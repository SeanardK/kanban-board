import { Mailer, type Mail } from '../../shared/mail/mailer.service.js';
import { boardWithRoles, person } from '../../test/boards.js';
import { startTestApp, type TestApp } from '../../test/harness.js';
import { bearer } from '../../test/identity.js';

const outbox: Mail[] = [];

describe('members and invitations', () => {
  let app: TestApp;
  let people: Awaited<ReturnType<typeof boardWithRoles>>;

  beforeAll(async () => {
    app = await startTestApp({
      customize: (builder) =>
        builder.overrideProvider(Mailer).useValue({ send: async (mail: Mail) => void outbox.push(mail) }),
    });
    people = await boardWithRoles(app);
  });

  afterAll(async () => {
    await app.stop();
  });

  const path = (suffix: string) => `/api/boards/${people.boardId}/${suffix}`;
  const invite = (who: { headers: Record<string, string> }, email: string, role = 'member') =>
    app.http().post(path('invitations')).set(who.headers).send({ email, role });
  const list = async (who: { headers: Record<string, string> }) =>
    (await app.http().get(path('members')).set(who.headers)).body.data;

  it('invites by email and mails the address', async () => {
    const response = await invite(people.owner, ' New.Person@Example.test ', 'admin');
    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({ email: 'new.person@example.test', role: 'admin' });
    expect(outbox.at(-1)).toMatchObject({ to: 'new.person@example.test' });
    expect(outbox.at(-1)?.text).toContain('Demo board');
  });

  it('answers the same whether or not the address has an account', async () => {
    await person(app, 'registered');
    const known = await invite(people.owner, 'registered@example.test');
    const unknown = await invite(people.owner, 'nobody@example.test');
    expect(Object.keys(known.body.data).sort()).toEqual(Object.keys(unknown.body.data).sort());
  });

  it('turns an invitation into membership when a verified owner of the address appears', async () => {
    await invite(people.owner, 'late@example.test', 'admin');
    const unverified = await bearer('late', { claims: { email_verified: false } });
    await app.http().get('/api/boards').set(unverified);
    expect((await app.http().get('/api/boards').set(unverified)).body.data).toEqual([]);

    const verified = await bearer('late');
    const boards = await app.http().get('/api/boards').set(verified);
    expect(boards.body.data).toEqual([expect.objectContaining({ id: people.boardId, role: 'admin' })]);
    const { invitations } = await list(people.owner);
    expect(invitations.map((item: { email: string }) => item.email)).not.toContain('late@example.test');
  });

  it('refuses a duplicate invitation or an existing member', async () => {
    await invite(people.owner, 'twice@example.test');
    expect((await invite(people.owner, 'twice@example.test')).status).toBe(409);
    expect((await invite(people.owner, people.member.email)).status).toBe(409);
  });

  it.each([
    [{ email: 'nope', role: 'member' }, 'email'],
    [{ email: 'a@example.test', role: 'owner' }, 'role'],
  ])('rejects %j', async (body, field) => {
    const response = await app.http().post(path('invitations')).set(people.owner.headers).send(body);
    expect(response.status).toBe(422);
    expect(Object.keys(response.body.fields)).toEqual([field]);
  });

  it.each([
    ['admin', 403],
    ['member', 403],
    ['outsider', 404],
  ] as const)('does not let the %s invite or change roles', async (who, status) => {
    const mails = outbox.length;
    expect((await invite(people[who], 'x@example.test')).status).toBe(status);
    const change = await app
      .http()
      .patch(path(`members/${people.member.id}`))
      .set(people[who].headers)
      .send({ role: 'admin' });
    expect(change.status).toBe(status);
    expect(outbox).toHaveLength(mails);
  });

  it('shows invitations to the owner only', async () => {
    expect((await list(people.owner)).invitations.length).toBeGreaterThan(0);
    const seen = await list(people.member);
    expect(seen.invitations).toEqual([]);
    expect(seen.members.map((item: { role: string }) => item.role)).toContain('owner');
  });

  it('keeps the owner in place', async () => {
    const change = await app
      .http()
      .patch(path(`members/${people.owner.id}`))
      .set(people.owner.headers)
      .send({ role: 'member' });
    const removal = await app.http().delete(path(`members/${people.owner.id}`)).set(people.owner.headers);
    expect([change.status, removal.status]).toEqual([403, 403]);
  });

  it('changes roles, removes others, and lets people leave', async () => {
    const changed = await app
      .http()
      .patch(path(`members/${people.member.id}`))
      .set(people.owner.headers)
      .send({ role: 'admin' });
    expect(changed.body.data).toMatchObject({ userId: people.member.id, role: 'admin' });

    const byAdmin = await app.http().delete(path(`members/${people.member.id}`)).set(people.admin.headers);
    expect(byAdmin.status).toBe(403);
    const leave = await app.http().delete(path(`members/${people.admin.id}`)).set(people.admin.headers);
    expect(leave.status).toBe(200);
    expect((await app.http().get(path('members')).set(people.admin.headers)).status).toBe(404);
    const removed = await app.http().delete(path(`members/${people.member.id}`)).set(people.owner.headers);
    expect(removed.status).toBe(200);
  });

  it('cancels an invitation', async () => {
    const id = (await invite(people.owner, 'cancel@example.test')).body.data.id;
    const response = await app.http().delete(path(`invitations/${id}`)).set(people.owner.headers);
    expect(response.status).toBe(200);
    const again = await app.http().delete(path(`invitations/${id}`)).set(people.owner.headers);
    expect(again.status).toBe(404);
  });
});

describe('invitation limit', () => {
  let app: TestApp;

  beforeAll(async () => {
    app = await startTestApp();
  });

  afterAll(async () => {
    await app.stop();
  });

  it('allows ten invitations a minute', async () => {
    const owner = await person(app, 'spammer');
    const board = (await app.http().post('/api/boards').set(owner.headers).send({ name: 'x' })).body.data.id;
    const statuses = [];
    for (let index = 0; index < 11; index += 1) {
      const response = await app
        .http()
        .post(`/api/boards/${board}/invitations`)
        .set(owner.headers)
        .send({ email: `p${index}@example.test`, role: 'member' });
      statuses.push(response.status);
    }
    expect(statuses).toEqual([...Array(10).fill(201), 429]);
  });
});
