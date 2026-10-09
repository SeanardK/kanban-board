import { jest } from '@jest/globals';
import { startTestApp, type TestApp } from '../../test/harness.js';

describe('health', () => {
  let app: TestApp;

  beforeAll(async () => {
    app = await startTestApp();
  });

  afterAll(async () => {
    await app.stop();
  });

  it('reports healthy', async () => {
    const response = await app.http().get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ message: 'Service is healthy.', data: { status: 'ok' } });
  });

  it('reports an unavailable database without detail', async () => {
    const query = jest.spyOn(app.database, 'query').mockRejectedValueOnce(new Error('secret detail'));
    const response = await app.http().get('/api/health');
    expect(response.status).toBe(503);
    expect(response.body).toEqual({ message: 'Database is unavailable.', code: 'ERR_UNAVAILABLE' });
    query.mockRestore();
  });
});
