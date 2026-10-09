import { Controller, Get, Module } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { jest } from '@jest/globals';
import { generateKeyPair } from 'jose';
import supertest from 'supertest';
import { AppModule } from '../../app.module.js';
import { configureApp } from '../../app.js';
import { testConfig } from '../../test/harness.js';
import { bearer, localKeys } from '../../test/identity.js';
import { CurrentUser, type Identity } from './identity.js';
import { SigningKeys } from './signing-keys.js';

const handler = jest.fn();

@Controller('probe')
class ProbeController {
  @Get()
  probe(@CurrentUser() identity: Identity) {
    handler();
    return identity;
  }
}

@Module({ controllers: [ProbeController] })
class ProbeModule {}

describe('authentication', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    const config = testConfig();
    const module = await Test.createTestingModule({ imports: [AppModule.register(config), ProbeModule] })
      .overrideProvider(SigningKeys)
      .useValue(localKeys)
      .setLogger({ log() {}, error() {}, warn() {} })
      .compile();
    app = module.createNestApplication<NestExpressApplication>({ bodyParser: false, logger: false });
    configureApp(app, config);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const probe = (headers: Record<string, string> = {}) =>
    supertest(app.getHttpServer()).get('/api/probe').set(headers);

  beforeEach(() => handler.mockClear());

  it('reads the caller from a valid token', async () => {
    const response = await probe(await bearer('ana', { claims: { email: 'Ana@Example.test' } }));
    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      id: 'user-ana',
      email: 'ana@example.test',
      emailVerified: true,
      name: 'Demo ana',
    });
  });

  it.each([
    ['no token', async () => ({})],
    ['a malformed token', async () => ({ Authorization: 'Bearer nonsense' })],
    ['a foreign signature', async () => bearer('ana', { key: (await generateKeyPair('RS256')).privateKey })],
    ['a wrong issuer', () => bearer('ana', { issuer: 'http://evil.test/realms/x' })],
    ['a wrong audience', () => bearer('ana', { audience: 'someone-else' })],
    ['an expired token', () => bearer('ana', { expires: '-1m' })],
    ['no email claim', () => bearer('ana', { claims: { email: undefined } })],
  ])('answers 401 for %s and runs no handler', async (_label, headers) => {
    const response = await probe((await headers()) as Record<string, string>);
    expect(response.status).toBe(401);
    expect(response.body.code).toBe('ERR_UNAUTHORIZED');
    expect(handler).not.toHaveBeenCalled();
  });

  it('answers 403 without an application role', async () => {
    const response = await probe(await bearer('ana', { claims: { realm_access: { roles: ['other'] } } }));
    expect(response.status).toBe(403);
    expect(response.body.code).toBe('ERR_FORBIDDEN');
    expect(handler).not.toHaveBeenCalled();
  });

  it('accepts the administrator role too', async () => {
    const response = await probe(
      await bearer('boss', { claims: { realm_access: { roles: ['portfolio-admin'] } } }),
    );
    expect(response.status).toBe(200);
  });

  it('leaves health public', async () => {
    const response = await supertest(app.getHttpServer()).get('/api/health');
    expect(response.status).toBe(200);
  });
});
