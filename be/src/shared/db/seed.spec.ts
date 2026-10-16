import { readFileSync } from 'node:fs';
import { startTestApp, testConfig, type TestApp } from '../../test/harness.js';
import { demoUsers, seedDemoData } from './seed.js';

describe('demo seed', () => {
  let app: TestApp;

  beforeAll(async () => {
    app = await startTestApp();
  });

  afterAll(async () => {
    await app.stop();
  });

  it('fills an empty database once with a labelled board', async () => {
    expect(await seedDemoData(app.database)).toBe(true);
    expect(await seedDemoData(app.database)).toBe(false);
    const cards: { title: string }[] = await app.database.query('SELECT title FROM cards');
    expect(cards).toHaveLength(4);
    expect(cards.every((card) => card.title.startsWith('Demo:'))).toBe(true);
  });

  it('matches the accounts in the local realm export', () => {
    const realm = JSON.parse(
      readFileSync(new URL('../../../../keycloak/realm-export.json', import.meta.url), 'utf8'),
    );
    for (const user of demoUsers) {
      expect(realm.users).toContainEqual(
        expect.objectContaining({ id: user.id, username: user.username, email: `${user.username}@example.test` }),
      );
    }
  });

  it('is off unless asked', () => {
    expect(testConfig().runSeed).toBe(false);
  });
});
