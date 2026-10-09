import { Config } from './shared/config/config.js';
import { startTestApp, type TestApp } from './test/harness.js';

describe('api scaffold', () => {
  let app: TestApp;

  beforeAll(async () => {
    app = await startTestApp();
  });

  afterAll(async () => {
    await app.stop();
  });

  it('answers unknown addresses with the error envelope', async () => {
    const response = await app.http().get('/api/nope');
    expect(response.status).toBe(404);
    expect(response.body).toEqual({ message: 'That address does not exist.', code: 'ERR_NOT_FOUND' });
    expect(response.headers['x-request-id']).toBeTruthy();
    expect(response.headers['x-content-type-options']).toBe('nosniff');
  });

  it('reaches the database without synchronising the schema', async () => {
    await expect(app.database.query('SELECT 1 AS one')).resolves.toEqual([{ one: 1 }]);
    expect(app.database.options.synchronize).toBe(false);
  });

  it('names every missing setting', () => {
    expect(() => new Config({ TRUST_PROXY: 'x' })).toThrow(/DATABASE_URL is required.*TRUST_PROXY/);
  });
});
