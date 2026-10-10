import { startTestApp, type TestApp } from '../../test/harness.js';
import { bearer } from '../../test/identity.js';

describe('users', () => {
  let app: TestApp;

  beforeAll(async () => {
    app = await startTestApp();
  });

  afterAll(async () => {
    await app.stop();
  });

  const stored = () => app.database.query('SELECT id, email, name, email_verified, updated_at FROM users');

  it('returns the profile from the token and records it once', async () => {
    const response = await app
      .http()
      .get('/api/me')
      .set(await bearer('ana'));
    expect(response.body).toEqual({
      message: 'Account found.',
      data: { id: 'user-ana', email: 'ana@example.test', name: 'Demo ana' },
    });
    const first = await stored();
    await app
      .http()
      .get('/api/me')
      .set(await bearer('ana'));
    expect(await stored()).toEqual(first);
  });

  it('updates the record when the claims change', async () => {
    await app
      .http()
      .get('/api/me')
      .set(await bearer('ana', { claims: { name: 'Ana Renamed' } }));
    const rows = await stored();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ name: 'Ana Renamed', email_verified: true });
  });

  it('records nobody for a refused token', async () => {
    const response = await app
      .http()
      .get('/api/me')
      .set(await bearer('eve', { expires: '-1m' }));
    expect(response.status).toBe(401);
    expect(await stored()).toHaveLength(1);
  });
});
