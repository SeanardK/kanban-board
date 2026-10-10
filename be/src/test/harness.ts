import 'reflect-metadata';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test, type TestingModuleBuilder } from '@nestjs/testing';
import supertest from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../app.module.js';
import { configureApp } from '../app.js';
import { Config } from '../shared/config/config.js';
import { databaseOptions } from '../shared/db/options.js';
import { SigningKeys } from '../features/auth/signing-keys.js';
import { issuer, localKeys } from './identity.js';

export const databaseUrl =
  process.env.TEST_DATABASE_URL ?? 'postgresql://kanban:kanban@localhost:5435/kanban_test';

export const testConfig = (overrides: Record<string, string> = {}) =>
  new Config({ DATABASE_URL: databaseUrl, KEYCLOAK_ISSUER: issuer, WRITE_RATE_LIMIT: '1000', ...overrides });

async function resetSchema() {
  const source = new DataSource(databaseOptions(databaseUrl));
  await source.initialize();
  await source.query('DROP SCHEMA public CASCADE');
  await source.query('CREATE SCHEMA public');
  await source.runMigrations();
  await source.destroy();
}

interface Options {
  env?: Record<string, string>;
  customize?: (builder: TestingModuleBuilder) => TestingModuleBuilder;
}

export async function startTestApp({ env, customize }: Options = {}) {
  await resetSchema();
  const config = testConfig(env);
  let builder = Test.createTestingModule({ imports: [AppModule.register(config)] })
    .overrideProvider(SigningKeys)
    .useValue(localKeys);
  if (customize) builder = customize(builder);
  const module = await builder.setLogger({ log() {}, error() {}, warn() {} }).compile();
  const app = module.createNestApplication<NestExpressApplication>({ bodyParser: false, logger: false });
  configureApp(app, config);
  await app.init();
  return {
    app,
    config,
    database: app.get(DataSource),
    http: () => supertest(app.getHttpServer()),
    stop: () => app.close(),
  };
}

export type TestApp = Awaited<ReturnType<typeof startTestApp>>;
